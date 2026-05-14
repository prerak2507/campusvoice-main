"use client";

import { useState, useMemo, useRef, Suspense, useEffect, useCallback } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { OrbitControls, PerspectiveCamera, Stars, Float, Grid, Html } from "@react-three/drei";
import * as THREE from "three";
import { getIssues, getSettings, updateSettings, subscribeToStore } from "@/lib/mock-data";
import { Map, Layers3, MapPin, Box, Navigation, Info, Maximize2, Cpu, Globe, AlertTriangle, Flame, Eye, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Slider } from "@/components/ui/slider";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { toast } from "sonner";

interface SpatialHubProps {
  initialLayer?: "heatmap" | "boundary" | "buildings" | "models";
  restrictToLayer?: "heatmap" | "boundary" | "buildings" | "models";
}

interface HoverInfo {
  name: string;
  issues: number;
  intensity: number;
}

// ─── 3D Components ───

const Building = ({ position, args, name, intensity, onHover, onUnhover, onClick }: any) => {
  const meshRef = useRef<THREE.Mesh>(null);
  const [hovered, setHover] = useState(false);

  const handleOver = useCallback((e: any) => {
    e.stopPropagation();
    setHover(true);
    onHover?.();
  }, [onHover]);

  const handleOut = useCallback(() => {
    setHover(false);
    onUnhover?.();
  }, [onUnhover]);

  const handleClick = useCallback((e: any) => {
    e.stopPropagation();
    onClick?.();
  }, [onClick]);

  return (
    <group position={position}>
      <mesh 
        ref={meshRef}
        onPointerOver={handleOver}
        onPointerOut={handleOut}
        onClick={handleClick}
      >
        <boxGeometry args={args} />
        <meshStandardMaterial 
          color={hovered ? "#60a5fa" : intensity > 0.7 ? "#f87171" : intensity > 0.3 ? "#fbbf24" : "#1e293b"} 
          metalness={0.8}
          roughness={0.2}
          emissive={hovered ? "#3b82f6" : intensity > 0.7 ? "#ef4444" : intensity > 0.3 ? "#f59e0b" : "#334155"}
          emissiveIntensity={hovered ? 2.5 : intensity > 0 ? 1.5 : 0.3}
        />
      </mesh>
      {/* Edge Highlight Wireframe */}
      <mesh>
        <boxGeometry args={[args[0] + 0.05, args[1] + 0.05, args[2] + 0.05]} />
        <meshBasicMaterial 
          color={hovered ? "#60a5fa" : intensity > 0.7 ? "#f87171" : intensity > 0.3 ? "#fbbf24" : "#475569"} 
          wireframe 
          transparent 
          opacity={hovered ? 0.8 : 0.3} 
        />
      </mesh>
      {intensity > 0 && (
        <mesh position={[0, args[1] / 2 + 0.2, 0]}>
          <sphereGeometry args={[0.15, 12, 12]} />
          <meshBasicMaterial color={intensity > 0.7 ? "#ef4444" : "#f59e0b"} />
        </mesh>
      )}
      {/* HTML label on hover — rendered as DOM overlay, not WebGL */}
      {hovered && (
        <Html
          position={[0, args[1] / 2 + 0.6, 0]}
          center
          style={{ pointerEvents: 'none' }}
        >
          <div className="whitespace-nowrap px-3 py-1.5 rounded-lg text-xs font-bold shadow-xl border border-white/20" 
               style={{ background: 'rgba(2,6,23,0.9)', color: '#f8fafc', backdropFilter: 'blur(12px)' }}>
            {name}
          </div>
        </Html>
      )}
    </group>
  );
};

const Geofence = ({ radius }: { radius: number }) => {
  const ringRef = useRef<THREE.Mesh>(null);
  
  useFrame((state) => {
    if (ringRef.current) {
      ringRef.current.rotation.z = state.clock.getElapsedTime() * 0.2;
    }
  });

  return (
    <group rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.05, 0]}>
      <mesh ref={ringRef}>
        <ringGeometry args={[radius - 0.2, radius, 64]} />
        <meshBasicMaterial color="#6366f1" transparent opacity={0.6} side={THREE.DoubleSide} />
      </mesh>
      <mesh>
        <circleGeometry args={[radius, 64]} />
        <meshBasicMaterial color="#6366f1" transparent opacity={0.05} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
};

const DOMAIN_STRUCTURES = {
  city: [
    { name: "Ward 10 (Kalavad Rd)", pos: [0, 2, 0], size: [4, 4, 4] },
    { name: "Ward 7 (Yagnik Rd)", pos: [-6, 1.5, -4], size: [3, 3, 5] },
    { name: "Aji Dam Area", pos: [6, 1, -2], size: [5, 2, 3] },
    { name: "RMC HQ", pos: [0, 1, 6], size: [3, 2, 2] },
    { name: "Civil Hospital", pos: [-8, 2.5, 5], size: [3, 5, 3] },
    { name: "Bus Port (Central)", pos: [8, 2.5, 5], size: [3, 5, 3] },
    { name: "Race Course Park", pos: [7, 0.75, 8], size: [2, 1.5, 4] },
  ],
  industry: [
    { name: "Metoda GIDC Sector 3", pos: [0, 2, 0], size: [4, 4, 4] },
    { name: "Shapar Cluster B", pos: [-6, 1.5, -4], size: [3, 3, 5] },
    { name: "Aji Industrial Phase II", pos: [6, 1, -2], size: [5, 2, 3] },
    { name: "Logistics Hub", pos: [0, 1, 6], size: [3, 2, 2] },
    { name: "Foundry Cluster A", pos: [-8, 2.5, 5], size: [3, 5, 3] },
    { name: "Precision Gear Bay", pos: [8, 2.5, 5], size: [3, 5, 3] },
    { name: "Material Storage", pos: [7, 0.75, 8], size: [2, 1.5, 4] },
  ],
  campus: [
    { name: "Main Academic Block", pos: [0, 2, 0], size: [4, 4, 4] },
    { name: "Science Block", pos: [-6, 1.5, -4], size: [3, 3, 5] },
    { name: "Library Building", pos: [6, 1, -2], size: [5, 2, 3] },
    { name: "Admin Block", pos: [0, 1, 6], size: [3, 2, 2] },
    { name: "Hostel A - Boys", pos: [-8, 2.5, 5], size: [3, 5, 3] },
    { name: "Hostel B - Girls", pos: [8, 2.5, 5], size: [3, 5, 3] },
    { name: "Canteen & Commons", pos: [7, 0.75, 8], size: [2, 1.5, 4] },
  ],
};

const CampusScene = ({ activeLayer, geofenceRadius, onBuildingHover, onBuildingUnhover, onBuildingClick, getIntensity, getIssueCount, domain }: any) => {
  const buildings = useMemo(() => DOMAIN_STRUCTURES[domain as keyof typeof DOMAIN_STRUCTURES] || DOMAIN_STRUCTURES.campus, [domain]);

  return (
    <>
      <ambientLight intensity={0.5} />
      <directionalLight position={[10, 10, 10]} intensity={1.5} />
      <pointLight position={[-10, 5, -10]} intensity={1} color="#3b82f6" />
      
      <Stars radius={100} depth={50} count={2000} factor={4} saturation={0} fade speed={1} />
      
      <Grid position={[0, -0.01, 0]} args={[100, 100]} cellSize={1} cellThickness={0.5} sectionSize={5} sectionThickness={1} sectionColor="#334155" fadeDistance={50} />

      {buildings.map((b, i) => {
        const intensity = activeLayer === "heatmap" ? getIntensity(b.name) : 0;
        const issueCount = getIssueCount(b.name);
        return (
          <Building 
            key={i} 
            position={b.pos} 
            args={b.size} 
            name={b.name} 
            intensity={intensity}
            onHover={() => onBuildingHover?.({ name: b.name, issues: issueCount, intensity })}
            onUnhover={() => onBuildingUnhover?.()}
            onClick={() => onBuildingClick?.(b.name)}
          />
        );
      })}

      {activeLayer === "boundary" && <Geofence radius={geofenceRadius / 50} />}
    </>
  );
};

// ─── Main Component ───

export const SpatialHub = ({ initialLayer = "heatmap", restrictToLayer }: SpatialHubProps) => {
  const [, setTick] = useState(0);
  const settings = getSettings();
  const [activeLayer, setActiveLayer] = useState(restrictToLayer || initialLayer);
  const [isSidebarOpen, setIsSidebarOpen] = useState(!restrictToLayer);
  const [hoveredBuilding, setHoveredBuilding] = useState<HoverInfo | null>(null);
  const issues = getIssues();
  const { user } = useAuth();
  
  // Robust domain inference: User tenant > URL > Settings
  const inferredDomain = useMemo(() => {
    if (user?.tenant) return user.tenant;
    if (typeof window !== 'undefined') {
      if (window.location.pathname.includes('/city')) return "city";
      if (window.location.pathname.includes('/industry')) return "industry";
    }
    const name = settings.campusName.toLowerCase();
    if (name.includes("municipal") || name.includes("voice")) return "city";
    if (name.includes("industry") || name.includes("gidc")) return "industry";
    return "campus";
  }, [user, settings.campusName]);

  const domain = inferredDomain;

  const getIntensity = useCallback((name: string) => {
    const count = issues.filter(i => i.building === name).length;
    return Math.min(1, count / 8);
  }, [issues]);

  const getIssueCount = useCallback((name: string) => {
    return issues.filter(i => i.building === name).length;
  }, [issues]);
  const [isScanning, setIsScanning] = useState(false);
  const [scanProgress, setScanProgress] = useState(0);
  const [scanResult, setScanResult] = useState<{ buildings: number; points: number; anomalies: number } | null>(null);

  useEffect(() => {
    return subscribeToStore(() => setTick(t => t + 1));
  }, []);

  const handleRadiusChange = (val: number[]) => {
    updateSettings({ geofenceRadius: val[0] });
  };

  const getSeverityLabel = (intensity: number) => {
    if (intensity > 0.7) return { label: "Critical", color: "text-red-400", bg: "bg-red-500" };
    if (intensity > 0.3) return { label: "Elevated", color: "text-amber-400", bg: "bg-amber-500" };
    return { label: "Normal", color: "text-emerald-400", bg: "bg-emerald-500" };
  };

  const runScan = () => {
    setIsScanning(true);
    setScanProgress(0);
    const interval = setInterval(() => {
      setScanProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          setIsScanning(false);
          toast.success("Structural Scan Complete", {
            description: "Institutional integrity verified across all 3D nodes.",
            className: "rounded-2xl font-black"
          });
          setScanResult({
            buildings: 7,
            points: 12000 + Math.floor(Math.random() * 5000),
            anomalies: Math.floor(Math.random() * 3)
          });
          return 100;
        }
        return prev + 5;
      });
    }, 150);
  };

  return (
    <div className="space-y-6 animate-fade-in h-[calc(100vh-8rem)] min-h-[600px] flex flex-col">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 shrink-0">
        <div>
          <h1 className="text-3xl font-black tracking-tight text-foreground flex items-center gap-3">
            <Globe className="w-8 h-8 text-primary animate-pulse" />
            Institutional Digital Twin
          </h1>
          <p className="text-muted-foreground mt-1 text-sm font-medium italic font-mono">Real-time 3D Spatial Intelligence & Geofence Protocol.</p>
        </div>
        
        {!restrictToLayer && (
          <div className="bg-muted/30 p-1 rounded-xl border border-border/50">
            <Tabs value={activeLayer} onValueChange={(v: any) => setActiveLayer(v)} className="w-full">
              <TabsList className="bg-transparent h-auto p-0 flex">
                {[
                  { id: "heatmap", icon: Map, label: "Pulse" },
                  { id: "boundary", icon: MapPin, label: "Geofence" },
                  { id: "buildings", icon: Layers3, label: "Structural" },
                  { id: "models", icon: Box, label: "Asset" }
                ].map(tab => (
                  <TabsTrigger key={tab.id} value={tab.id} className="data-[state=active]:bg-primary data-[state=active]:text-white rounded-lg px-4 py-2 text-xs font-bold uppercase tracking-wider gap-2 transition-all">
                    <tab.icon className="w-3.5 h-3.5" /> {tab.label}
                  </TabsTrigger>
                ))}
              </TabsList>
            </Tabs>
          </div>
        )}
      </div>

      <div className="flex-1 border border-white/10 shadow-2xl overflow-hidden relative flex flex-row group rounded-2xl" style={{ background: '#020617', color: '#f8fafc' }}>
        {/* Dynamic Sidebar */}
        <div className={`shrink-0 border-r border-white/10 backdrop-blur-3xl transition-all duration-700 overflow-hidden relative z-20 ${isSidebarOpen ? 'w-80' : 'w-0'}`} style={{ background: 'rgba(2,6,23,0.9)' }}>
          <div className="p-6 space-y-8 min-w-[320px]">
            <div className="space-y-2">
              <h2 className="text-[10px] font-black text-primary uppercase tracking-[0.2em] animate-pulse">Operational Context</h2>
              <h3 className="text-xl font-bold capitalize text-white">{activeLayer} Engine</h3>
            </div>

            {activeLayer === "boundary" && (
              <div className="space-y-6 animate-in slide-in-from-left-4 duration-500">
                <div className="p-4 rounded-2xl bg-primary/10 border border-primary/20 space-y-4 shadow-[0_0_20px_rgba(59,130,246,0.1)]">
                  <div className="flex justify-between items-center text-xs font-bold uppercase tracking-wider text-white">
                    <span className="flex items-center gap-2"><Maximize2 className="w-4 h-4 text-primary" /> Geofence Radius</span>
                    <span className="text-primary font-mono">{settings.geofenceRadius}m</span>
                  </div>
                  <Slider 
                    value={[settings.geofenceRadius]} 
                    max={1200} 
                    min={100} 
                    step={10} 
                    onValueChange={handleRadiusChange}
                    className="py-4"
                  />
                  <p className="text-[10px] text-muted-foreground/60 leading-relaxed italic border-t border-primary/10 pt-3">
                    Institutional security protocols enforce strict validation for all geo-nodes within this perimeter.
                  </p>
                </div>
                
                <div className="grid grid-cols-2 gap-3">
                  <div className="p-3 rounded-xl bg-white/5 border border-white/5 space-y-1">
                    <p className="text-[9px] font-bold text-muted-foreground uppercase opacity-50">Precision</p>
                    <p className="text-sm font-bold text-white">1.2m RMS</p>
                  </div>
                  <div className="p-3 rounded-xl bg-white/5 border border-white/5 space-y-1">
                    <p className="text-[9px] font-bold text-muted-foreground uppercase opacity-50">Status</p>
                    <p className="text-sm font-bold text-emerald-400">ACTIVE</p>
                  </div>
                </div>
              </div>
            )}

            {activeLayer === "heatmap" && (
              <div className="space-y-6 animate-in slide-in-from-left-4 duration-500">
                <div className="p-4 rounded-2xl bg-red-500/10 border border-red-500/20 space-y-4">
                  <div className="flex justify-between items-center">
                    <p className="text-[10px] font-black uppercase text-red-400 tracking-widest">Active Hotspots</p>
                    <Badge variant="outline" className="text-[9px] border-red-500/30 text-red-500 font-black">CRITICAL</Badge>
                  </div>
                  <div className="flex items-end gap-3">
                    <p className="text-3xl font-black text-white">{issues.filter(i => getIntensity(i.building || "") > 0.7).length}</p>
                    <p className="text-[10px] font-bold text-muted-foreground mb-1.5 uppercase">Nodes Detected</p>
                  </div>
                  <div className="pt-2 border-t border-red-500/10">
                    <p className="text-[9px] font-bold text-red-400/80 italic line-clamp-2">Institutional mitigation protocols recommended for high-density academic and residential zones.</p>
                  </div>
                </div>

                <div className="space-y-3">
                  <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Density Thresholds</p>
                  {[
                    { label: "Critical Density", color: "bg-red-500", desc: "Immediate resolution required", shadow: "shadow-red-500/20" },
                    { label: "Elevated Activity", color: "bg-amber-500", desc: "Monitoring prioritized", shadow: "shadow-amber-500/20" },
                    { label: "Optimal Baseline", color: "bg-emerald-500", desc: "No critical anomalies", shadow: "shadow-emerald-500/20" }
                  ].map((lvl, i) => (
                    <div key={i} className="flex gap-4 p-3 rounded-xl bg-white/5 border border-white/10 transition-all hover:bg-white/10 group/item">
                      <div className={`w-3 h-3 rounded-full mt-1 shrink-0 ${lvl.color} shadow-[0_0_15px_rgba(0,0,0,0.5)] ${lvl.shadow} group-hover/item:scale-110 transition-transform`} />
                      <div>
                        <p className="text-xs font-bold uppercase tracking-tight text-white">{lvl.label}</p>
                        <p className="text-[10px] text-muted-foreground/80">{lvl.desc}</p>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="p-4 rounded-xl bg-white/5 border border-white/5 flex items-center justify-between">
                  <span className="text-[10px] font-bold text-muted-foreground uppercase opacity-50">Last Refreshed</span>
                  <span className="text-[10px] font-black text-primary uppercase">Just Now</span>
                </div>
              </div>
            )}

            {activeLayer === "buildings" && (
              <div className="space-y-6 animate-in slide-in-from-left-4 duration-500">
                <div className="grid grid-cols-1 gap-3">
                  {[
                    { name: "Main Academic", type: "Academic", status: "Secure" },
                    { name: "Science Block", type: "Research", status: "Maintenance" },
                    { name: "Library", type: "Utility", status: "Open" },
                    { name: "Hostels", type: "Residential", status: "Curfew" }
                  ].map((b, i) => (
                    <div key={i} className="p-4 rounded-2xl bg-white/5 border border-white/10 flex justify-between items-center group/b transition-all hover:bg-white/10">
                      <div>
                        <p className="text-sm font-bold text-white">{b.name}</p>
                        <p className="text-[10px] text-muted-foreground uppercase font-black tracking-widest">{b.type}</p>
                      </div>
                      <Badge variant="outline" className={`text-[9px] font-black uppercase ${b.status === 'Maintenance' ? 'text-amber-400 border-amber-400/30' : 'text-emerald-400 border-emerald-400/30'}`}>
                        {b.status}
                      </Badge>
                    </div>
                  ))}
                </div>
                {isScanning ? (
                  <div className="p-4 rounded-2xl bg-primary/10 border border-primary/20 space-y-3 animate-pulse">
                    <div className="flex justify-between items-center text-[10px] font-black uppercase text-primary">
                      <span>Analyzing Mesh Integrity...</span>
                      <span>{scanProgress}%</span>
                    </div>
                    <Progress value={scanProgress} className="h-2 bg-primary/20" />
                  </div>
                ) : scanResult ? (
                  <div className="space-y-4 animate-in zoom-in-95 duration-500">
                    <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 space-y-4">
                      <div className="flex items-center gap-3">
                        <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                        <p className="text-sm font-black text-white uppercase tracking-widest">Analysis Ledger</p>
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-1">
                          <p className="text-[9px] font-bold text-muted-foreground uppercase tracking-widest">Data Points</p>
                          <p className="text-xl font-black text-white">{scanResult.points.toLocaleString()}</p>
                        </div>
                        <div className="space-y-1">
                          <p className="text-[9px] font-bold text-muted-foreground uppercase tracking-widest">Anomalies</p>
                          <p className={`text-xl font-black ${scanResult.anomalies > 0 ? 'text-amber-500' : 'text-emerald-500'}`}>{scanResult.anomalies}</p>
                        </div>
                      </div>
                      <div className="pt-3 border-t border-white/10">
                         <p className="text-[10px] font-bold text-muted-foreground">Vertex validation complete. Structural mesh synchronized with Supabase host bridge.</p>
                      </div>
                    </div>

                    <div className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-3">
                       <p className="text-[10px] font-black uppercase tracking-widest text-primary mb-2">Layer Heatmap Analysis</p>
                       <div className="space-y-2">
                         {["Main Academic", "Hostels", "Library"].map(name => (
                           <div key={name} className="flex justify-between items-center">
                             <span className="text-xs text-white">{name}</span>
                             <div className="flex items-center gap-3">
                               <div className="w-24 h-1.5 bg-white/10 rounded-full overflow-hidden">
                                 <div 
                                    className={`h-full ${getIntensity(name) > 0.7 ? 'bg-red-500' : getIntensity(name) > 0.3 ? 'bg-amber-500' : 'bg-emerald-500'}`} 
                                    style={{ width: `${getIntensity(name) * 100}%` }}
                                  />
                               </div>
                               <span className="text-[9px] font-bold text-muted-foreground w-6 text-right">{(getIntensity(name) * 100).toFixed(0)}%</span>
                             </div>
                           </div>
                         ))}
                       </div>
                    </div>

                    <Button 
                      onClick={() => { setScanResult(null); runScan(); }}
                      variant="ghost"
                      className="w-full text-[10px] font-black uppercase tracking-widest text-muted-foreground hover:text-white"
                    >
                      Re-Initialize Scan
                    </Button>
                  </div>
                ) : (
                  <Button 
                    onClick={runScan}
                    className="w-full h-14 rounded-2xl bg-primary/20 text-primary border border-primary/30 font-black text-[10px] uppercase tracking-[0.2em] hover:bg-primary hover:text-white transition-all shadow-lg hover:shadow-primary/20"
                  >
                    Run Structural Scan
                  </Button>
                )}
              </div>
            )}

            {activeLayer === "models" && (
              <div className="space-y-6 animate-in slide-in-from-left-4 duration-500">
                <div className="p-4 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 space-y-3">
                  <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-indigo-400">Mesh Optimization</h4>
                  <div className="flex justify-between items-end">
                    <p className="text-2xl font-black text-white">94.2%</p>
                    <p className="text-[10px] font-bold text-emerald-400 mb-1">↑ 2.1%</p>
                  </div>
                  <Progress value={94} className="h-1.5 bg-indigo-500/20" />
                </div>

                <div className="space-y-3">
                  <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Digital Infrastructure Nodes</p>
                  {[
                    { node: "AX-720 Camera", status: "ONLINE", icon: Eye },
                    { node: "Lidar Scanner", status: "IDLE", icon: Cpu },
                    { node: "WiFi Mesh V2", status: "SYNCING", icon: Globe }
                  ].map((node, i) => (
                    <div key={i} className="flex items-center gap-4 p-3 rounded-xl bg-white/5 border border-white/5">
                      <div className="p-2 rounded-lg bg-white/10 text-white">
                        <node.icon className="w-3.5 h-3.5" />
                      </div>
                      <div className="flex-1">
                        <p className="text-xs font-bold text-white">{node.node}</p>
                        <p className={`text-[9px] font-black tracking-widest ${node.status === 'ONLINE' ? 'text-emerald-400' : 'text-amber-400'}`}>{node.status}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="pt-8 border-t border-white/5 opacity-30">
              <p className="text-[9px] font-mono leading-tight text-muted-foreground">
                PROTO: VOX_TWIN_v4.2<br/>
                CORE: EIGHT_CORE_NODE<br/>
                SYNC: REALTIME_WSS_UP
              </p>
            </div>
          </div>
        </div>

        {/* 3D Canvas */}
        <div className="flex-1 relative cursor-grab active:cursor-grabbing" style={{ background: '#020617' }}>
          <Button 
            variant="ghost" 
            size="icon" 
            className="absolute top-6 left-6 z-30 h-10 w-10 bg-black/60 border border-white/10 hover:bg-black/90 rounded-full transition-all text-white shadow-xl"
            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
          >
            <Info className={`w-5 h-5 text-primary transition-transform duration-700 ${isSidebarOpen ? 'rotate-180' : ''}`} />
          </Button>

          <Suspense fallback={
            <div className="absolute inset-0 flex items-center justify-center text-primary font-mono text-sm uppercase tracking-[0.5em] animate-pulse z-50" style={{ background: '#020617' }}>
              Initializing Spatial Ledger...
            </div>
          }>
            <Canvas 
              gl={{ antialias: true, alpha: false, powerPreference: 'default' }}
              style={{ background: '#020617' }}
              onCreated={({ gl }) => {
                gl.setClearColor('#020617');
                const canvas = gl.domElement;
                canvas.addEventListener('webglcontextlost', (e) => {
                  e.preventDefault();
                });
              }}
            >
              <PerspectiveCamera makeDefault position={[20, 20, 20]} fov={35} />
              <color attach="background" args={['#020617']} />
              <fog attach="fog" args={['#020617', 20, 60]} />
              
              <Float speed={1.5} rotationIntensity={0.2} floatIntensity={0.5}>
                <CampusScene 
                  activeLayer={activeLayer} 
                  geofenceRadius={settings.geofenceRadius}
                  getIntensity={getIntensity}
                  getIssueCount={getIssueCount}
                  domain={inferredDomain}
                  onBuildingHover={(info: HoverInfo) => setHoveredBuilding(info)}
                  onBuildingUnhover={() => setHoveredBuilding(null)}
                  onBuildingClick={(name: string) => {
                    setActiveLayer("heatmap");
                    // Optionally scroll to heatmap info if needed
                  }}
                />
              </Float>
              <OrbitControls enablePan={true} enableZoom={true} maxPolarAngle={Math.PI / 2.1} minDistance={10} maxDistance={60} autoRotate autoRotateSpeed={0.3} />
            </Canvas>
          </Suspense>

          {/* Building Heatmap Info Panel — appears on hover */}
          {hoveredBuilding && activeLayer === "heatmap" && (
            <div 
              className="absolute top-6 left-1/2 -translate-x-1/2 z-40 pointer-events-none animate-in fade-in zoom-in-95 duration-200"
            >
              <div className="px-5 py-3 rounded-2xl border border-white/15 shadow-2xl flex items-center gap-4" 
                   style={{ background: 'rgba(2,6,23,0.92)', backdropFilter: 'blur(16px)' }}>
                <div className="flex items-center gap-3">
                  <div className={`w-3 h-3 rounded-full ${getSeverityLabel(hoveredBuilding.intensity).bg} shadow-lg`} />
                  <div>
                    <p className="text-sm font-bold text-white tracking-tight">{hoveredBuilding.name}</p>
                    <p className={`text-[10px] font-semibold uppercase tracking-widest ${getSeverityLabel(hoveredBuilding.intensity).color}`}>
                      {getSeverityLabel(hoveredBuilding.intensity).label}
                    </p>
                  </div>
                </div>
                <div className="w-px h-8 bg-white/10" />
                <div className="text-center">
                  <p className="text-lg font-black text-white leading-none">{hoveredBuilding.issues}</p>
                  <p className="text-[9px] text-muted-foreground uppercase tracking-widest mt-0.5">Active Issues</p>
                </div>
                <div className="w-px h-8 bg-white/10" />
                <div className="text-center">
                  <div className="h-2 w-16 bg-white/10 rounded-full overflow-hidden">
                    <div 
                      className={`h-full rounded-full transition-all ${hoveredBuilding.intensity > 0.7 ? 'bg-red-500' : hoveredBuilding.intensity > 0.3 ? 'bg-amber-500' : 'bg-emerald-500'}`}
                      style={{ width: `${Math.max(5, hoveredBuilding.intensity * 100)}%` }}
                    />
                  </div>
                  <p className="text-[9px] text-muted-foreground uppercase tracking-widest mt-1">Load {Math.round(hoveredBuilding.intensity * 100)}%</p>
                </div>
              </div>
            </div>
          )}

          {/* Building name when not in heatmap mode */}
          {hoveredBuilding && activeLayer !== "heatmap" && (
            <div className="absolute top-6 left-1/2 -translate-x-1/2 z-40 pointer-events-none animate-in fade-in zoom-in-95 duration-200">
              <div className="px-4 py-2 rounded-xl border border-white/15 shadow-xl" 
                   style={{ background: 'rgba(2,6,23,0.92)', backdropFilter: 'blur(16px)' }}>
                <p className="text-sm font-bold text-white tracking-tight">{hoveredBuilding.name}</p>
              </div>
            </div>
          )}

          {/* HUD Overlay */}
          <div className="absolute bottom-6 left-6 z-30 flex flex-col gap-3">
             <div className="bg-black/60 backdrop-blur-xl border border-white/10 rounded-2xl p-4 flex gap-6">
                <div className="space-y-1">
                  <p className="text-[9px] font-black uppercase tracking-widest" style={{ color: 'rgba(255,255,255,0.4)' }}>Render Agent</p>
                  <p className="text-xs font-mono flex items-center gap-2 text-white"><Cpu className="w-3 h-3 text-primary" /> WebGL Next.Gen</p>
                </div>
                <div className="w-[1px] bg-white/10" />
                <div className="space-y-1">
                  <p className="text-[9px] font-black uppercase tracking-widest" style={{ color: 'rgba(255,255,255,0.4)' }}>Environment</p>
                  <p className="text-xs font-mono flex items-center gap-2 text-white"><Navigation className="w-3 h-3 text-indigo-400" /> Digital Twin</p>
                </div>
             </div>
          </div>

          {/* Coordinate HUD */}
          <div className="absolute top-6 right-6 z-30 bg-black/40 backdrop-blur-md border border-white/5 px-4 py-2 rounded-full text-[10px] font-mono pointer-events-none" style={{ color: 'rgba(96,165,250,0.7)' }}>
            LAT: 12.9716°N • LON: 77.5946°E • ALT: 920m
          </div>
        </div>
      </div>
    </div>
  );
};
