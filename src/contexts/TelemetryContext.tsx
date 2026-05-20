"use client";

import React, { createContext, useContext, useState, useEffect, useRef, useCallback } from "react";
import { getIssues, addIssue, updateIssueStatus, addAuditLog, addNotification, subscribeToStore } from "@/lib/mock-data";
import { toast } from "sonner";

export interface TelemetryReading {
  time: string;
  lab_temperature: number;
  library_occupancy: number;
  water_tank_level: number;
  processing_latency: number;
  isResolutionTemp?: boolean;
  isResolutionWifi?: boolean;
  isResolutionWater?: boolean;
  resolvedTempIssue?: any;
  resolvedWifiIssue?: any;
  resolvedWaterIssue?: any;
}

interface TelemetryContextProps {
  lab_temperature: number;
  library_occupancy: number;
  water_tank_level: number;
  processing_latency: number;
  history: TelemetryReading[];
  triggerSpike: () => void;
  triggerWaterDrain: () => void;
  triggerWifiCongestion: () => void;
  resetSim: () => void;
  setLabTemp: React.Dispatch<React.SetStateAction<number>>;
  setLibOccupancy: React.Dispatch<React.SetStateAction<number>>;
  setWaterLevel: React.Dispatch<React.SetStateAction<number>>;
  markResolutionTemp: () => void;
  markResolutionWifi: () => void;
  markResolutionWater: () => void;
}

const TelemetryContext = createContext<TelemetryContextProps | undefined>(undefined);

export function TelemetryProvider({ children }: { children: React.ReactNode }) {
  const [labTemp, setLabTemp] = useState(24.5);
  const [libOccupancy, setLibOccupancy] = useState(82);
  const [waterLevel, setWaterLevel] = useState(72.5);
  const [latency, setLatency] = useState(12.0);
  const [history, setHistory] = useState<TelemetryReading[]>([]);
  const isDemonstrationActive = useRef(false);

  // Keep track of the last selected incident types so each task generated is different from the previous one
  const lastTempModeType = useRef<string | null>(null);
  const lastWifiModeType = useRef<string | null>(null);
  const lastWaterModeType = useRef<string | null>(null);

  // Track resolved issue IDs to avoid duplicate plotting and duplicate follow-up spawns
  const knownResolvedIssues = useRef<Set<string>>(new Set(
    getIssues()
      .filter(i => i.status === "resolved")
      .map(i => i.id)
  ));
  const spawnedFollowUpIssues = useRef<Set<string>>(new Set(
    getIssues()
      .filter(i => i.status === "resolved")
      .map(i => i.id)
  ));

  // Pending manual resolution triggers for exact sparkline plot mapping
  const pendingResolutionTemp = useRef(false);
  const pendingResolutionWifi = useRef(false);
  const pendingResolutionWater = useRef(false);

  const markResolutionTemp = useCallback(() => { pendingResolutionTemp.current = true; }, []);
  const markResolutionWifi = useCallback(() => { pendingResolutionWifi.current = true; }, []);
  const markResolutionWater = useCallback(() => { pendingResolutionWater.current = true; }, []);

  // Procedural AI Incident Generator for guaranteed uniqueness
  const generateUniqueFailureMode = useCallback((category: "temp" | "wifi" | "water") => {
    const caseId = Math.floor(1000 + Math.random() * 9000);
    const confidence = (94 + Math.random() * 5.8).toFixed(1);
    const eta = (1.2 + Math.random() * 3.2).toFixed(1);

    const technicians = ["Sunil Kumar", "Ramesh Patel", "Anita Rao", "Vikram Singh", "Priya Sharma"];
    const technician = technicians[Math.floor(Math.random() * technicians.length)];

    if (category === "temp") {
      const locations = [
        { area: "Lab 204", building: "Main Academic Block", floor: "2nd", node: "CS-AP-AC-204" },
        { area: "Server Room 302", building: "Main Academic Block", floor: "3rd", node: "SRV-AC-302" },
        { area: "Embedded Lab 108", building: "Main Academic Block", floor: "1st", node: "EMB-AC-108" },
        { area: "Research Wing 401", building: "Main Academic Block", floor: "4th", node: "RES-AC-401" }
      ];
      const location = locations[Math.floor(Math.random() * locations.length)];

      const systems = [
        { name: "Compressor Sub-Assembly B", short: "Compressor" },
        { name: "Evaporator Condenser Coil Segment", short: "Condenser" },
        { name: "Thermostatic Expansion Valve", short: "Expansion Valve" },
        { name: "Auxiliary Start Capacitor Unit", short: "Capacitor Unit" },
        { name: "Liquid Receiver Solenoid Gate", short: "Solenoid Valve" },
        { name: "HVAC Coolant Line Segment C", short: "Coolant Line" },
        { name: "Main Fan Motor Bearings", short: "Fan Motor" },
        { name: "RTD Temperature Sensor Node", short: "Temp Sensor" }
      ];
      const faults = [
        { desc: "coolant micro-cavitation and thermal drift", cause: "decaying refrigerant pressures", action: "conduct pressure equalization and coolant sweep" },
        { desc: "bearing friction overload and coil choking", cause: "particulate build-up on heat transfer fins", action: "execute high-velocity sonic cleaning of fins" },
        { desc: "impedance imbalance and capacitive degradation", cause: "dielectric fluid breakdown inside sub-circuits", action: "replace capacitor segment and run diagnostics" },
        { desc: "solenoid actuator locking and feed stutter", cause: "voltage flutter across control bus gates", action: "calibrate voltage levels and cycle solenoid gates" },
        { desc: "sensor calibration drift and probe shielding decay", cause: "oxidation on RTD thermocouple contacts", action: "clean contacts and perform zero-point sensory calibration" },
        { desc: "ventilation airflow restriction", cause: "dust accumulation clogging input filter mesh", action: "replace filter mesh and verify static pressure levels" }
      ];

      let system = systems[Math.floor(Math.random() * systems.length)];
      let fault = faults[Math.floor(Math.random() * faults.length)];

      while (system.short === lastTempModeType.current) {
        system = systems[Math.floor(Math.random() * systems.length)];
      }

      return {
        type: `${system.short} - ${fault.desc.split(" and ")[0]}`,
        title: `[System-Generated (IoT)] AC Thermal Breach - ${location.area} (${system.name})`,
        description: `Automated Edge AI predictive alert (Case #${caseId}). Node ${location.node} classified a thermal breach (${labTemp.toFixed(1)}°C vs 28.0°C limit) with ${confidence}% classification confidence. Predicted root cause: ${fault.cause}. Estimated failure window: <${eta} hours. Dispatched technician ${technician} with directive: ${fault.action}`,
        category: "Electrical",
        subcategory: "AC Repair",
        building: location.building,
        floor: location.floor,
        area: location.area,
        severity: "critical" as const,
        assignedStaffName: technician,
        caseId
      };
    } else if (category === "wifi") {
      const locations = [
        { area: "Central Library (Zone A)", building: "Administrative & Library Block", floor: "1st", node: "LIB-WF-NODE-03" },
        { area: "Central Library (Reading Room)", building: "Administrative & Library Block", floor: "2nd", node: "LIB-WF-NODE-04" },
        { area: "Main Auditorium Hall", building: "Administrative & Library Block", floor: "Ground", node: "AUD-WF-NODE-01" },
        { area: "Student Activity Center", building: "Amenities Block", floor: "1st", node: "SAC-WF-NODE-02" }
      ];
      const location = locations[Math.floor(Math.random() * locations.length)];

      const systems = [
        { name: "Wireless Access Point Node", short: "Wireless AP" },
        { name: "Spatial Network Core Switch", short: "Core Switch" },
        { name: "Auxiliary Access Transceiver B", short: "Transceiver" },
        { name: "DHCP IP Pool Allocator segment 2", short: "DHCP Allocator" },
        { name: "Channel Band Router B", short: "Band Router" },
        { name: "RF Signal Modulator Segment", short: "Signal Modulator" }
      ];
      const faults = [
        { desc: "client association limit breach and packet collision", cause: "dense physical clustering of active devices", action: "dynamically throttle streaming protocols and allocate secondary 5GHz band" },
        { desc: "RF channel overlap and signal phase jitter", cause: "interference from unauthorized private hotspots in residential block", action: "execute automated RF channel hop and lock down signal sector" },
        { desc: "IP address lease exhaustion and packet drops", cause: "high transient density of student mobile devices", action: "expand DHCP sub-net pool and purge idle client leases" },
        { desc: "physical crowd density limit overload", cause: "exceeded maximum local footfall capacity safety metrics", action: "transmit warning to gateway reception terminal and sync entry turnstiles" }
      ];

      let system = systems[Math.floor(Math.random() * systems.length)];
      let fault = faults[Math.floor(Math.random() * faults.length)];

      while (system.short === lastWifiModeType.current) {
        system = systems[Math.floor(Math.random() * systems.length)];
      }

      return {
        type: `${system.short} - ${fault.desc.split(" and ")[0]}`,
        title: `[System-Generated (IoT)] Wi-Fi Congestion Alert - ${location.area} (${system.name})`,
        description: `Automated Edge AI network predictive alert (Case #${caseId}). Sensor ${location.node} recorded spatial footfall of ${libOccupancy} clients (exceeding capacity limit of 180) with ${confidence}% confidence. Predicted root cause: ${fault.cause}. Dispatched technician ${technician} with directive: ${fault.action}`,
        category: "Infrastructure",
        subcategory: "Wi-Fi Support",
        building: location.building,
        floor: location.floor,
        area: location.area,
        severity: "high" as const,
        assignedStaffName: technician,
        caseId
      };
    } else {
      const locations = [
        { area: "Main Overhead Tank", building: "Amenities Block", floor: "Roof", node: "RSV-LVL-TNK-01" },
        { area: "Hostel Block A Reservoir", building: "Hostel Block A", floor: "Roof", node: "HSTL-A-TNK-02" },
        { area: "Hostel Block B Reservoir", building: "Hostel Block B", floor: "Roof", node: "HSTL-B-TNK-03" },
        { area: "Dining Hall Supply Cistern", building: "Amenities Block", floor: "Ground", node: "DIN-CSTN-04" }
      ];
      const location = locations[Math.floor(Math.random() * locations.length)];

      const systems = [
        { name: "Hydrostatic Reservoir Feed Line A", short: "Feed Line" },
        { name: "Auxiliary Intake Solenoid Valve A", short: "Intake Valve" },
        { name: "Overhead Tank Level Float Sensor Node", short: "Float Sensor" },
        { name: "Sub-surface Pressure Pump B", short: "Pressure Pump" },
        { name: "Main Drainage Flow Regulator C", short: "Flow Regulator" },
        { name: "Backflow Prevention Assembly", short: "Backflow Assembly" }
      ];
      const faults = [
        { desc: "inlet valve locking and pressure depletion", cause: "sediment accumulation choking mechanical filter gates", action: "initiate high-pressure flush sequence and inspect filter gates" },
        { desc: "drainage rate mismatch and backpressure drop", cause: "mechanical wear in auxiliary feed valve gaskets", action: "execute mechanical override sweep and verify line gasket integrity" },
        { desc: "float transmitter telemetry stutter", cause: "moisture leakage in terminal junction box of float sensor", action: "conduct diagnostic sonar sweep and dry electrical contacts" },
        { desc: "supply pipeline flow choke", cause: "mineral calcification restricting feed line diameter", action: "trigger chemical line descaling sequence and verify throughput" }
      ];

      let system = systems[Math.floor(Math.random() * systems.length)];
      let fault = faults[Math.floor(Math.random() * faults.length)];

      while (system.short === lastWaterModeType.current) {
        system = systems[Math.floor(Math.random() * systems.length)];
      }

      return {
        type: `${system.short} - ${fault.desc.split(" and ")[0]}`,
        title: `[System-Generated (IoT)] Tank Deficit Alert - ${location.area} (${system.name})`,
        description: `Automated Edge AI plumbing predictive alert (Case #${caseId}). Hydrostatic sensor recorded water levels at ${waterLevel.toFixed(1)}% (below critical threshold of 40.0%) with ${confidence}% confidence. Predicted root cause: ${fault.cause}. Dispatched technician ${technician} with directive: ${fault.action}`,
        category: "Infrastructure",
        subcategory: "Water Supply",
        building: location.building,
        floor: location.floor,
        area: location.area,
        severity: "critical" as const,
        assignedStaffName: technician,
        caseId
      };
    }
  }, [labTemp, libOccupancy, waterLevel]);

  // Helper to construct a timeline point
  const getTimelinePoint = (temp: number, occupancy: number, water: number, lat: number): TelemetryReading => {
    return {
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
      lab_temperature: Number(temp.toFixed(1)),
      library_occupancy: Math.round(occupancy),
      water_tank_level: Number(water.toFixed(1)),
      processing_latency: Number(lat.toFixed(1)),
    };
  };

  // Seed initial history
  useEffect(() => {
    const initialHistory: TelemetryReading[] = [];
    let tempSeed = 23.0;
    let occupancySeed = 75;
    let waterSeed = 75.0;
    let latencySeed = 11.9;

    for (let i = 0; i < 15; i++) {
      tempSeed += (Math.random() - 0.5) * 0.6;
      occupancySeed += Math.round((Math.random() - 0.5) * 8);
      waterSeed += (Math.random() - 0.5) * 1.5;
      latencySeed += (Math.random() - 0.5) * 0.15;

      // Ensure boundaries
      tempSeed = Math.max(22, Math.min(27.5, tempSeed));
      occupancySeed = Math.max(50, Math.min(110, occupancySeed));
      waterSeed = Math.max(65, Math.min(85, waterSeed));
      latencySeed = Math.max(11.5, Math.min(12.5, latencySeed));

      initialHistory.push({
        time: new Date(Date.now() - (15 - i) * 5000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
        lab_temperature: Number(tempSeed.toFixed(1)),
        library_occupancy: occupancySeed,
        water_tank_level: Number(waterSeed.toFixed(1)),
        processing_latency: Number(latencySeed.toFixed(1)),
      });
    }
    setHistory(initialHistory);
  }, []);

  // Central watcher function
  const runWatcher = useCallback((currentTemp: number, currentOccupancy: number, currentWater: number) => {
    const currentIssues = getIssues();

    // 1. Temperature Sensor Watcher (Threshold >= 28.0°C)
    if (currentTemp >= 28) {
      const duplicate = currentIssues.find(i => 
        (i.reporterName === "AMD Kria™ K26 Edge Node" || (i.title && i.title.includes("System-Generated (IoT)"))) && 
        (i.category === "Electrical" || (i.title && (i.title.toLowerCase().includes("ac") || i.title.toLowerCase().includes("thermal")))) &&
        !["resolved", "closed", "rejected"].includes(i.status)
      );

      if (!duplicate) {
        const mode = generateUniqueFailureMode("temp");
        lastTempModeType.current = mode.type;

        try {
          const newIssue = addIssue({
            title: mode.title,
            description: mode.description,
            domain: "campus",
            category: mode.category,
            subcategory: mode.subcategory,
            building: mode.building,
            floor: mode.floor,
            area: mode.area,
            severity: mode.severity,
            reporterId: "00000000-0000-0000-0000-000000000007", // System Developer
            reporterName: "AMD Kria™ K26 Edge Node",
            imageUrl: "https://images.unsplash.com/photo-1581092160562-40aa08e78837?w=800",
            isAnonymous: false
          });

          updateIssueStatus(
            newIssue.id, 
            "assigned", 
            "00000000-0000-0000-0000-000000000004", // Sunil Kumar
            mode.assignedStaffName
          );

          addAuditLog(
            "00000000-0000-0000-0000-000000000007",
            "System Core",
            "developer",
            "predictive_healing",
            "Issue",
            newIssue.id,
            `IoT threshold breach on node. Temperature: ${currentTemp.toFixed(1)}°C. Self-healing maintenance pipeline dispatched. Case #${mode.caseId}.`
          );

          addNotification({
            id: `notif-iot-temp-${Date.now()}`,
            title: "Predictive IoT Dispatch: AC Unit",
            message: `AC threshold breached (${currentTemp.toFixed(1)}°C). Dispatched ${mode.assignedStaffName} to address ${mode.type} (Case #${mode.caseId}).`,
            type: "alert",
            targetRole: "admin",
            timestamp: new Date().toISOString(),
            read: false
          });

          toast.success("Self-Healing Action Triggered", {
            description: `IoT watcher detected temperature breach at ${currentTemp.toFixed(1)}°C. Ticket auto-dispatched & assigned to ${mode.assignedStaffName}!`,
            duration: 8000,
          });
        } catch (err: any) {
          console.error("Predictive Maintenance Dispatch Error (Temp):", err);
        }
      }
    }

    // 2. Wi-Fi & Spatial Congestion Watcher (Threshold >= 180 occupants)
    if (currentOccupancy >= 180) {
      const duplicate = currentIssues.find(i => 
        (i.reporterName === "AMD Kria™ K26 Edge Node" || (i.title && i.title.includes("System-Generated (IoT)"))) && 
        (i.category === "Infrastructure" && (i.subcategory === "Wi-Fi Support" || (i.title && i.title.toLowerCase().includes("wi-fi")))) &&
        !["resolved", "closed", "rejected"].includes(i.status)
      );

      if (!duplicate) {
        const mode = generateUniqueFailureMode("wifi");
        lastWifiModeType.current = mode.type;

        try {
          const newIssue = addIssue({
            title: mode.title,
            description: mode.description,
            domain: "campus",
            category: mode.category,
            subcategory: mode.subcategory,
            building: mode.building,
            floor: mode.floor,
            area: mode.area,
            severity: mode.severity,
            reporterId: "00000000-0000-0000-0000-000000000007",
            reporterName: "AMD Kria™ K26 Edge Node",
            imageUrl: "https://images.unsplash.com/photo-1541339907198-e08756dedf3f?w=800",
            isAnonymous: false
          });

          updateIssueStatus(
            newIssue.id, 
            "assigned", 
            "00000000-0000-0000-0000-000000000004", // Sunil Kumar
            mode.assignedStaffName
          );

          addAuditLog(
            "00000000-0000-0000-0000-000000000007",
            "System Core",
            "developer",
            "predictive_healing",
            "Issue",
            newIssue.id,
            `IoT threshold breach on library node. Occupants: ${currentOccupancy}. Self-balancing rules initialized. Case #${mode.caseId}.`
          );

          addNotification({
            id: `notif-iot-wifi-${Date.now()}`,
            title: "Predictive IoT Dispatch: Library Wi-Fi",
            message: `Spatial crowding alert (${currentOccupancy} clients). Automated congestion rules active (Case #${mode.caseId}).`,
            type: "alert",
            targetRole: "admin",
            timestamp: new Date().toISOString(),
            read: false
          });

          toast.success("Self-Healing Action Triggered", {
            description: `IoT watcher detected Library crowding at ${currentOccupancy} people. Initiated network auto-balance protocols!`,
            duration: 8000,
          });
        } catch (err: any) {
          console.error("Predictive Maintenance Dispatch Error (Wi-Fi):", err);
        }
      }
    }

    // 3. Water Tank Sensor Watcher (Threshold <= 40%)
    if (currentWater <= 40) {
      const duplicate = currentIssues.find(i => 
        (i.reporterName === "AMD Kria™ K26 Edge Node" || (i.title && i.title.includes("System-Generated (IoT)"))) && 
        (i.category === "Infrastructure" && (i.subcategory === "Water Supply" || (i.title && i.title.toLowerCase().includes("tank")))) &&
        !["resolved", "closed", "rejected"].includes(i.status)
      );

      if (!duplicate) {
        const mode = generateUniqueFailureMode("water");
        lastWaterModeType.current = mode.type;

        try {
          const newIssue = addIssue({
            title: mode.title,
            description: mode.description,
            domain: "campus",
            category: mode.category,
            subcategory: mode.subcategory,
            building: mode.building,
            floor: mode.floor,
            area: mode.area,
            severity: mode.severity,
            reporterId: "00000000-0000-0000-0000-000000000007",
            reporterName: "AMD Kria™ K26 Edge Node",
            imageUrl: "https://images.unsplash.com/photo-1581094288338-2314dddb7ecc?w=800",
            isAnonymous: false
          });

          updateIssueStatus(
            newIssue.id, 
            "assigned", 
            "00000000-0000-0000-0000-000000000004", // Sunil Kumar
            mode.assignedStaffName
          );

          addAuditLog(
            "00000000-0000-0000-0000-000000000007",
            "System Core",
            "developer",
            "predictive_healing",
            "Issue",
            newIssue.id,
            `IoT threshold breach on Overhead Reservoir. Water Level: ${currentWater.toFixed(1)}%. Self-healing plumbing flow dispatched. Case #${mode.caseId}.`
          );

          addNotification({
            id: `notif-iot-water-${Date.now()}`,
            title: "Predictive IoT Dispatch: Water Supply",
            message: `Water tank depletion breach (${currentWater.toFixed(1)}%). ${mode.assignedStaffName} dispatched to inspect valve line. (Case #${mode.caseId}).`,
            type: "alert",
            targetRole: "admin",
            timestamp: new Date().toISOString(),
            read: false
          });

          toast.success("Self-Healing Action Triggered", {
            description: `IoT watcher detected Reservoir levels dropped to ${currentWater.toFixed(1)}%. Dispatched emergency refill & line check!`,
            duration: 8000,
          });
        } catch (err: any) {
          console.error("Predictive Maintenance Dispatch Error (Water):", err);
        }
      }
    }
  }, [generateUniqueFailureMode]);

  // Trigger predictive watcher asynchronously when temperature, occupancy, or water levels change to avoid setState-in-render errors
  useEffect(() => {
    runWatcher(labTemp, libOccupancy, waterLevel);
  }, [labTemp, libOccupancy, waterLevel, runWatcher]);

  // Automatically reset demonstration active flag if temperature cools down
  useEffect(() => {
    if (labTemp < 28) {
      isDemonstrationActive.current = false;
    }
  }, [labTemp]);

  // Main Background Simulation Interval (every 5 seconds)
  useEffect(() => {
    const interval = setInterval(() => {
      // If we are in Demonstration override mode, let the state drift slowly down once triggered
      setLabTemp(prev => {
        let next = prev;
        if (isDemonstrationActive.current) {
          // If manually spiked, hover near the spiked temperature
          next = prev + (Math.random() - 0.5) * 0.4;
          if (next < 28) next += 0.2; // Stay hot for a while!
        } else {
          // Standard random walk fluctuating between 22 and 27.8 normally, with very rare organic spikes
          next = prev + (Math.random() - 0.46) * 0.8;
        }
        next = Math.max(22, Math.min(30, next));
        return next;
      });

      setLibOccupancy(prev => {
        let next = prev + Math.round((Math.random() - 0.5) * 12);
        return Math.max(50, Math.min(200, next));
      });

      setWaterLevel(prev => {
        let next = prev + (Math.random() - 0.51) * 2.2;
        return Math.max(40, Math.min(100, next));
      });

      setLatency(prev => {
        return 12.0 + (Math.random() - 0.5) * 0.6;
      });
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  // Update telemetry timeline history whenever readings update
  useEffect(() => {
    setHistory(prev => {
      // Automatic recovery resolution transition detection
      const lastPoint = prev[prev.length - 1];
      let isResTemp = pendingResolutionTemp.current;
      let isResWifi = pendingResolutionWifi.current;
      let isResWater = pendingResolutionWater.current;

      if (isResTemp) pendingResolutionTemp.current = false;
      if (isResWifi) pendingResolutionWifi.current = false;
      if (isResWater) pendingResolutionWater.current = false;

      // Find the issue that was resolved
      let resolvedTempObj = null;
      let resolvedWifiObj = null;
      let resolvedWaterObj = null;

      const iotIssues = getIssues().filter(i => 
        i.reporterName === "AMD Kria™ K26 Edge Node" || 
        (i.title && typeof i.title === "string" && i.title.includes("System-Generated (IoT)")) || 
        (i.title && typeof i.title === "string" && i.title.includes("[System-Generated (IoT)]"))
      );

      // Auto-detect resolved issues by checking our known resolved set
      iotIssues.forEach(i => {
        if (i.status === "resolved" && !knownResolvedIssues.current.has(i.id)) {
          knownResolvedIssues.current.add(i.id);
          
          const titleLower = (i.title || "").toLowerCase();
          if (i.category === "Electrical" || titleLower.includes("ac") || titleLower.includes("overheating") || titleLower.includes("thermal") || i.area.includes("Lab") || i.area.includes("Room")) {
            isResTemp = true;
            resolvedTempObj = i;
          } else if (i.category === "Infrastructure" && (i.subcategory === "Wi-Fi Support" || titleLower.includes("wi-fi") || titleLower.includes("congestion") || i.area.includes("Library") || i.area.includes("Auditorium"))) {
            isResWifi = true;
            resolvedWifiObj = i;
          } else if (i.category === "Infrastructure" && (i.subcategory === "Water Supply" || titleLower.includes("tank") || titleLower.includes("water") || titleLower.includes("deficit") || i.area.includes("Tank") || i.area.includes("Reservoir"))) {
            isResWater = true;
            resolvedWaterObj = i;
          }
        }
      });

      if (lastPoint) {
        if (lastPoint.lab_temperature >= 28 && labTemp < 28) {
          isResTemp = true;
        }
        if (lastPoint.library_occupancy >= 180 && libOccupancy < 180) {
          isResWifi = true;
        }
        if (lastPoint.water_tank_level <= 40 && waterLevel > 40) {
          isResWater = true;
        }
      }

      const nextPoint: TelemetryReading = {
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
        lab_temperature: Number(labTemp.toFixed(1)),
        library_occupancy: Math.round(libOccupancy),
        water_tank_level: Number(waterLevel.toFixed(1)),
        processing_latency: Number(latency.toFixed(1)),
        isResolutionTemp: isResTemp,
        isResolutionWifi: isResWifi,
        isResolutionWater: isResWater,
        resolvedTempIssue: resolvedTempObj,
        resolvedWifiIssue: resolvedWifiObj,
        resolvedWaterIssue: resolvedWaterObj
      };

      const updated = [...prev, nextPoint];
      if (updated.length > 20) {
        return updated.slice(updated.length - 20); // Keep last 20 ticks
      }
      return updated;
    });
  }, [labTemp, libOccupancy, waterLevel, latency]);

  // Demonstration Overrides
  const triggerSpike = useCallback(() => {
    const currentIssues = getIssues();
    const activeDuplicate = currentIssues.find(i => 
      (i.reporterName === "AMD Kria™ K26 Edge Node" || (i.title && i.title.includes("System-Generated (IoT)"))) && 
      (i.category === "Electrical" || (i.title && (i.title.toLowerCase().includes("ac") || i.title.toLowerCase().includes("thermal")))) &&
      !["resolved", "closed", "rejected"].includes(i.status)
    );
    if (activeDuplicate) {
      updateIssueStatus(activeDuplicate.id, "resolved", "00000000-0000-0000-0000-000000000007", "System Core");
    }

    isDemonstrationActive.current = true;
    const spikedTemp = 28.2 + Math.random() * 1.5;
    setLabTemp(spikedTemp);
  }, []);

  const triggerWaterDrain = useCallback(() => {
    const currentIssues = getIssues();
    const activeDuplicate = currentIssues.find(i => 
      (i.reporterName === "AMD Kria™ K26 Edge Node" || (i.title && i.title.includes("System-Generated (IoT)"))) && 
      (i.category === "Infrastructure" && (i.subcategory === "Water Supply" || (i.title && i.title.toLowerCase().includes("tank")))) &&
      !["resolved", "closed", "rejected"].includes(i.status)
    );
    if (activeDuplicate) {
      updateIssueStatus(activeDuplicate.id, "resolved", "00000000-0000-0000-0000-000000000007", "System Core");
    }

    const drainedLevel = 34.0 + Math.random() * 5.0;
    setWaterLevel(drainedLevel);
    toast.warning("Water Level Alert", {
      description: `Reservoir level dipped to ${drainedLevel.toFixed(1)}% (below 40% threshold). Refill warning active.`,
      duration: 5000,
    });
  }, []);

  const triggerWifiCongestion = useCallback(() => {
    const currentIssues = getIssues();
    const activeDuplicate = currentIssues.find(i => 
      (i.reporterName === "AMD Kria™ K26 Edge Node" || (i.title && i.title.includes("System-Generated (IoT)"))) && 
      (i.category === "Infrastructure" && (i.subcategory === "Wi-Fi Support" || (i.title && i.title.toLowerCase().includes("wi-fi")))) &&
      !["resolved", "closed", "rejected"].includes(i.status)
    );
    if (activeDuplicate) {
      updateIssueStatus(activeDuplicate.id, "resolved", "00000000-0000-0000-0000-000000000007", "System Core");
    }

    const crowdCount = 182 + Math.floor(Math.random() * 16);
    setLibOccupancy(crowdCount);
    toast.warning("Wi-Fi Overcrowding Alert", {
      description: `Wi-Fi footfall exceeded threshold with ${crowdCount} clients. Traffic degradation possible.`,
      duration: 5000,
    });
  }, []);

  const resetSim = () => {
    isDemonstrationActive.current = false;
    setLabTemp(24.5);
    setLibOccupancy(82);
    setWaterLevel(75.0);
    setLatency(12.0);
    toast.info("Simulation Reset", {
      description: "IoT Telemetry values restored to nominal baselines.",
      duration: 4000,
    });
  };

  // Centralized Threat Spawning Pipeline
  useEffect(() => {
    const handleStoreUpdate = () => {
      const currentIssues = getIssues();
      const iotIssues = currentIssues.filter(i => 
        i.reporterName === "AMD Kria™ K26 Edge Node" || 
        (i.title && typeof i.title === "string" && i.title.includes("System-Generated (IoT)")) || 
        (i.title && typeof i.title === "string" && i.title.includes("[System-Generated (IoT)]"))
      );

      // Find if any IoT issue was recently resolved and we haven't spawned a follow-up for it yet
      const recentlyResolved = iotIssues.find(i => 
        i.status === "resolved" && !spawnedFollowUpIssues.current.has(i.id)
      );

      if (recentlyResolved) {
        spawnedFollowUpIssues.current.add(recentlyResolved.id);

        // Identify which category was resolved
        let resolvedCategory: "temp" | "wifi" | "water" | null = null;
        const titleLower = (recentlyResolved.title || "").toLowerCase();
        if (recentlyResolved.category === "Electrical" || titleLower.includes("ac") || titleLower.includes("overheating") || titleLower.includes("thermal") || recentlyResolved.area.includes("Lab") || recentlyResolved.area.includes("Room")) {
          resolvedCategory = "temp";
        } else if (recentlyResolved.category === "Infrastructure" && (recentlyResolved.subcategory === "Wi-Fi Support" || titleLower.includes("wi-fi") || titleLower.includes("congestion") || recentlyResolved.area.includes("Library") || recentlyResolved.area.includes("Auditorium"))) {
          resolvedCategory = "wifi";
        } else if (recentlyResolved.category === "Infrastructure" && (recentlyResolved.subcategory === "Water Supply" || titleLower.includes("tank") || titleLower.includes("water") || titleLower.includes("deficit") || recentlyResolved.area.includes("Tank") || recentlyResolved.area.includes("Reservoir"))) {
          resolvedCategory = "water";
        }

        // Spawn a different threat after a delay!
        setTimeout(() => {
          const possibleCategories: ("temp" | "wifi" | "water")[] = ["temp", "wifi", "water"];
          const filtered = possibleCategories.filter(cat => cat !== resolvedCategory);
          const nextCat = filtered[Math.floor(Math.random() * filtered.length)];

          if (nextCat === "temp") {
            triggerSpike();
          } else if (nextCat === "wifi") {
            triggerWifiCongestion();
          } else if (nextCat === "water") {
            triggerWaterDrain();
          }
        }, 2500);
      }
    };

    return subscribeToStore(handleStoreUpdate);
  }, [triggerSpike, triggerWifiCongestion, triggerWaterDrain]);

  return (
    <TelemetryContext.Provider value={{
      lab_temperature: labTemp,
      library_occupancy: libOccupancy,
      water_tank_level: waterLevel,
      processing_latency: latency,
      history,
      triggerSpike,
      triggerWaterDrain,
      triggerWifiCongestion,
      resetSim,
      setLabTemp,
      setLibOccupancy,
      setWaterLevel,
      markResolutionTemp,
      markResolutionWifi,
      markResolutionWater
    }}>
      {children}
    </TelemetryContext.Provider>
  );
}

export function useTelemetry() {
  const context = useContext(TelemetryContext);
  if (context === undefined) {
    throw new Error("useTelemetry must be used within a TelemetryProvider");
  }
  return context;
}
