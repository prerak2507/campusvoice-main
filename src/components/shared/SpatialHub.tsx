"use client";

import { useState, useMemo, useRef, Suspense, useEffect, useCallback } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { OrbitControls, PerspectiveCamera, Stars, Float, Grid, Html } from "@react-three/drei";
import * as THREE from "three";
import { getIssues, getSettings, updateSettings, subscribeToStore } from "@/lib/mock-data";
import { Map, Layers3, MapPin, Box, Navigation, Info, Maximize2, Cpu, Globe, AlertTriangle, Flame, Eye, CheckCircle2, Activity } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Slider } from "@/components/ui/slider";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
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

// ─── 3D Details Components ───

const Tree = ({ position, scale = 1 }: { position: [number, number, number], scale?: number }) => (
  <group position={position} scale={scale}>
    {/* Trunk */}
    <mesh position={[0, 0.4, 0]} castShadow receiveShadow>
      <cylinderGeometry args={[0.08, 0.12, 0.8, 5]} />
      <meshStandardMaterial color="#5c4033" roughness={0.9} />
    </mesh>
    {/* Leaves (Clustered for realism) */}
    <mesh position={[0, 1.2, 0]} castShadow receiveShadow>
      <sphereGeometry args={[0.6, 7, 7]} />
      <meshStandardMaterial color="#2d5a27" roughness={0.8} />
    </mesh>
    <mesh position={[0.25, 1.0, 0.2]} castShadow receiveShadow>
      <sphereGeometry args={[0.4, 7, 7]} />
      <meshStandardMaterial color="#3a7031" roughness={0.8} />
    </mesh>
    <mesh position={[-0.25, 1.1, -0.2]} castShadow receiveShadow>
      <sphereGeometry args={[0.5, 7, 7]} />
      <meshStandardMaterial color="#244d1e" roughness={0.8} />
    </mesh>
  </group>
);

// ─── 3D Components ───

const Building = ({ position, args, parts, name, intensity, activeLayer, onHover, onUnhover, onClick }: any) => {
  const groupRef = useRef<THREE.Group>(null);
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

  const buildingParts = parts || [{ pos: [0, 0, 0], size: args }];
  const highestY = parts 
    ? Math.max(...parts.map((p: any) => p.pos[1] + p.size[1] / 2))
    : args[1] / 2;

  const isGround = name.includes("Ground") || name.includes("Park");

  return (
    <group 
      position={position}
      ref={groupRef}
      onPointerOver={handleOver}
      onPointerOut={handleOut}
      onClick={handleClick}
    >
      {buildingParts.map((part: any, i: number) => {
        const floorHeight = 1;
        const numFloors = isGround ? 1 : Math.max(1, Math.round(part.size[1] / floorHeight));
        const actualFloorHeight = part.size[1] / numFloors;

        return (
          <group key={i} position={part.pos}>
            {/* Floor Slabs / Terrain */}
            {Array.from({ length: numFloors }).map((_, f) => (
              <mesh 
                key={f} 
                castShadow 
                receiveShadow
                position={[0, -part.size[1]/2 + actualFloorHeight/2 + f * actualFloorHeight, 0]}
              >
                <boxGeometry args={[part.size[0], isGround ? actualFloorHeight : actualFloorHeight - 0.15, part.size[2]]} />
                <meshStandardMaterial 
                  color={isGround ? "#d6d3d1" : hovered ? "#cbd5e1" : "#e2e8f0"} 
                  metalness={isGround ? 0 : 0.1}
                  roughness={isGround ? 1 : 0.9}
                />
                
                {/* Solar Panels on the roof */}
                {!isGround && f === numFloors - 1 && part.size[1] > 1 && (
                  <group position={[0, actualFloorHeight / 2 + 0.02, 0]}>
                    <mesh rotation={[-Math.PI/2, 0, 0]} castShadow receiveShadow>
                      <planeGeometry args={[part.size[0] - 0.4, part.size[2] - 0.4]} />
                      <meshStandardMaterial color="#0f172a" metalness={0.9} roughness={0.2} />
                    </mesh>
                    <mesh rotation={[-Math.PI/2, 0, 0]}>
                       <planeGeometry args={[part.size[0] - 0.4, part.size[2] - 0.4, Math.max(1, Math.floor(part.size[0])), Math.max(1, Math.floor(part.size[2]))]} />
                       <meshBasicMaterial color="#3b82f6" wireframe opacity={0.2} transparent />
                    </mesh>
                  </group>
                )}
              </mesh>
            ))}
            {/* Inner Core (Windows) */}
            {!isGround && (
              <mesh castShadow receiveShadow>
                <boxGeometry args={[part.size[0] - 0.2, part.size[1], part.size[2] - 0.2]} />
                <meshStandardMaterial color={hovered ? "#475569" : "#1e293b"} metalness={0.8} roughness={0.2} />
              </mesh>
            )}
          </group>
        );
      })}

      {intensity > 0 && activeLayer === "heatmap" && (
        <mesh position={[0, highestY + 0.6, 0]}>
          <sphereGeometry args={[0.5, 16, 16]} />
          <meshStandardMaterial 
             color={intensity > 0.7 ? "#ef4444" : "#f59e0b"} 
             emissive={intensity > 0.7 ? "#ef4444" : "#f59e0b"} 
             emissiveIntensity={2} 
          />
          <pointLight color={intensity > 0.7 ? "#ef4444" : "#f59e0b"} intensity={2} distance={15} />
        </mesh>
      )}
      {/* HTML label on hover */}
      {hovered && (
        <Html
          position={[0, highestY + 1.5, 0]}
          center
          style={{ pointerEvents: 'none', zIndex: 50 }}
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
  
  useFrame((state, delta) => {
    if (ringRef.current) {
      ringRef.current.rotation.z += delta * 0.2;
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
  campus: [
    { 
      name: "Main Academic Block", 
      pos: [-10, 0, -3], 
      parts: [
        { pos: [-3, 1.5, 0], size: [2, 3, 10] },
        { pos: [3, 1.5, 0], size: [2, 3, 10] },
        { pos: [0, 1.5, 0], size: [2, 3, 10] },
        { pos: [0, 1.5, -4.5], size: [8, 3, 1] },
        { pos: [0, 1.5, 4.5], size: [8, 3, 1] },
      ]
    },
    { 
      name: "Science Block", 
      pos: [2, 0, -4], 
      parts: [
        { pos: [-2.5, 1.5, 0], size: [2, 3, 8] },
        { pos: [2.5, 1.5, 0], size: [2, 3, 8] },
        { pos: [0, 1.5, -3.5], size: [7, 3, 1] },
        { pos: [0, 1.5, 3.5], size: [7, 3, 1] },
      ]
    },
    { 
      name: "Library Building", 
      pos: [11, 0, -9], 
      parts: [
        { pos: [0, 2, 0], size: [6, 4, 5] },
        { pos: [-2.5, 2.5, 0], size: [1, 5, 4] },
      ]
    },
    { 
      name: "Admin & Auditorium", 
      pos: [-3, 0, 8], 
      parts: [
        { pos: [0, 2, 0], size: [14, 4, 6] },
        { pos: [-5, 1.5, 4], size: [4, 3, 4] },
      ]
    },
    { 
      name: "Sports Ground", 
      pos: [11, 0, 8], 
      parts: [
        { pos: [0, 0.2, 0], size: [12, 0.4, 10] },
      ]
    },
    { 
      name: "Hostel Block", 
      pos: [14, 0, -1], 
      parts: [
        { pos: [0, 2.5, 0], size: [4, 5, 8] },
        { pos: [-2, 1.5, 0], size: [2, 3, 4] },
      ]
    },
  ],
};

const CampusScene = ({ activeLayer, geofenceRadius, onBuildingHover, onBuildingUnhover, onBuildingClick, getIntensity, getIssueCount, domain, customBuildings = [] }: any) => {
  const baseBuildings = useMemo(() => DOMAIN_STRUCTURES[domain as keyof typeof DOMAIN_STRUCTURES] || DOMAIN_STRUCTURES.campus, [domain]);
  const buildings = useMemo(() => [...baseBuildings, ...customBuildings], [baseBuildings, customBuildings]);

  const trees = useMemo(() => [
    [-11.5, -3], [-11.5, -1], [-8.5, -3], [-8.5, -1], [1, -4], [3, -4], 
    [-8, 1.2], [-5, 1.2], [-2, 1.2], [2, 1.2], [5, 1.2], [8, 1.2],
    [-8, 2.8], [-5, 2.8], [-2, 2.8], [2, 2.8], [5, 2.8], [8, 2.8],
    [12, -4], [14, -5], [11, -6], [-14, 6], [-13, 8], [-14, 9],
    [5, 8], [6, 10], [4, 11], [-1, -8], [0, -9], [-2, -10],
    [-7, -7], [-5, -6], [-4, -8], [7, 6], [8, 7]
  ].map((pos) => ({ pos, scale: 0.8 + Math.random() * 0.4 })), []);

  const cityContext = useMemo(() => {
    const blocks = [];
    for (let i = 0; i < 80; i++) {
      const x = (Math.random() - 0.5) * 120;
      const z = (Math.random() - 0.5) * 120;
      // Keep clear of the main campus center
      if (Math.abs(x) < 25 && Math.abs(z) < 20) continue;
      const w = 3 + Math.random() * 5;
      const d = 3 + Math.random() * 5;
      const h = 2 + Math.random() * 8;
      blocks.push({ pos: [x, h / 2, z] as [number, number, number], size: [w, h, d] as [number, number, number] });
    }
    return blocks;
  }, []);

  return (
    <>
      <ambientLight intensity={1.5} />
      <directionalLight position={[20, 40, 20]} intensity={2.5} castShadow shadow-mapSize={[2048, 2048]} />
      <directionalLight position={[-20, 20, -20]} intensity={0.5} />
      
      {/* Realistic Ground Plane */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 0]} receiveShadow>
        <planeGeometry args={[200, 200]} />
        <meshStandardMaterial color="#4d7c0f" roughness={1} metalness={0} />
      </mesh>
      
      {/* Roads / Pathways */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-2, 0, 0]} receiveShadow>
        <planeGeometry args={[4, 100]} />
        <meshStandardMaterial color="#94a3b8" roughness={0.8} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 2]} receiveShadow>
        <planeGeometry args={[100, 4]} />
        <meshStandardMaterial color="#94a3b8" roughness={0.8} />
      </mesh>

      {/* City Context Surroundings */}
      {cityContext.map((block, i) => (
        <mesh key={`city-${i}`} position={block.pos} castShadow receiveShadow>
          <boxGeometry args={block.size} />
          <meshStandardMaterial color="#94a3b8" roughness={0.9} metalness={0} />
        </mesh>
      ))}

      {/* Trees scattered around */}
      {trees.map((tree, i) => (
        <Tree key={`tree-${i}`} position={[tree.pos[0], 0, tree.pos[1]]} scale={tree.scale} />
      ))}

      {/* Campus Boundary Walls */}
      {[
        { pos: [0, 0.5, -18], args: [44.5, 1, 0.5] }, // Top
        { pos: [0, 0.5, 18], args: [44.5, 1, 0.5] },  // Bottom
        { pos: [-22, 0.5, 0], args: [0.5, 1, 36.5] }, // Left
        { pos: [22, 0.5, 0], args: [0.5, 1, 36.5] }   // Right
      ].map((wall, i) => (
        <mesh key={`wall-${i}`} position={wall.pos as [number, number, number]} castShadow receiveShadow>
          <boxGeometry args={wall.args as [number, number, number]} />
          <meshStandardMaterial color="#cbd5e1" roughness={0.8} />
        </mesh>
      ))}

      {buildings.map((b, i) => {
        const intensity = activeLayer === "heatmap" ? getIntensity(b.name) : 0;
        const issueCount = getIssueCount(b.name);
        return (
          <Building 
            key={i} 
            position={b.pos} 
            args={(b as any).size} 
            parts={(b as any).parts}
            name={b.name} 
            intensity={intensity}
            onHover={() => onBuildingHover?.({ name: b.name, issues: issueCount, intensity })}
            onUnhover={() => onBuildingUnhover?.()}
            onClick={() => onBuildingClick?.(b.name)}
            activeLayer={activeLayer}
          />
        );
      })}

      {activeLayer === "boundary" && <Geofence radius={geofenceRadius / 20} />}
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
  
  // Force campus domain only to maintain a clean campus environment.
  const inferredDomain = "campus";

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
  const [customBuildings, setCustomBuildings] = useState<any[]>([]);
  const [isAddBuildingModalOpen, setIsAddBuildingModalOpen] = useState(false);
  const [newBuilding, setNewBuilding] = useState({ name: "New Block", x: 0, z: 0 });
  const [isCctvModalOpen, setIsCctvModalOpen] = useState(false);

  useEffect(() => {
    return subscribeToStore(() => setTick(t => t + 1));
  }, []);

  const [localRadius, setLocalRadius] = useState(settings.geofenceRadius);
  const handleRadiusChange = (val: number[]) => {
    setLocalRadius(val[0]);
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
                    value={[localRadius]} 
                    max={1200} 
                    min={100} 
                    step={10} 
                    onValueChange={handleRadiusChange}
                    className="py-4"
                  />
                  <Button 
                    className="w-full mt-2 h-12 bg-primary hover:bg-primary/90 text-white font-black text-[10px] uppercase tracking-widest rounded-xl transition-all shadow-lg shadow-primary/20"
                    onClick={() => {
                      updateSettings({ geofenceRadius: localRadius });
                      toast.success("Geofence Synced", { description: "Radius changes successfully deployed to Admin command center." });
                    }}
                  >
                    Save & Deploy Geofence
                  </Button>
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
                         <p className="text-[10px] font-bold text-muted-foreground">Vertex validation complete. Structural mesh synchronized with Firebase host bridge.</p>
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
                
                <Button 
                  variant="outline"
                  onClick={() => setIsAddBuildingModalOpen(true)}
                  className="w-full h-12 rounded-xl bg-transparent border border-white/20 text-white hover:bg-white/10 font-bold text-[10px] uppercase tracking-widest mt-4"
                >
                  + Add New Building
                </Button>

                <Dialog open={isAddBuildingModalOpen} onOpenChange={setIsAddBuildingModalOpen}>
                  <DialogContent className="bg-slate-900 border-white/10 text-white rounded-[24px]" aria-describedby="add-node-desc">
                    <DialogHeader>
                      <DialogTitle>Provision Structural Node</DialogTitle>
                      <DialogDescription id="add-node-desc" className="sr-only">Form to provision a new building node on the map.</DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4">
                      <Input value={newBuilding.name} onChange={e => setNewBuilding({...newBuilding, name: e.target.value})} className="bg-slate-800 border-slate-700 text-white" placeholder="Building Name" />
                      <div className="grid grid-cols-2 gap-4">
                         <div>
                            <label className="text-xs text-slate-400">X Position (-20 to 20)</label>
                            <Input type="number" value={newBuilding.x} onChange={e => setNewBuilding({...newBuilding, x: Number(e.target.value)})} className="bg-slate-800 border-slate-700 text-white" />
                         </div>
                         <div>
                            <label className="text-xs text-slate-400">Z Position (-20 to 20)</label>
                            <Input type="number" value={newBuilding.z} onChange={e => setNewBuilding({...newBuilding, z: Number(e.target.value)})} className="bg-slate-800 border-slate-700 text-white" />
                         </div>
                      </div>
                      <Button onClick={() => {
                        setCustomBuildings([...customBuildings, {
                          name: newBuilding.name,
                          pos: [newBuilding.x, 0, newBuilding.z],
                          parts: [{ pos: [0, 1.5, 0], size: [4, 3, 4] }]
                        }]);
                        toast.success("Structural Node Provisioned", { description: `${newBuilding.name} added to the live 3D mesh map.` });
                        setIsAddBuildingModalOpen(false);
                      }} className="w-full bg-primary hover:bg-primary/90 text-white font-bold tracking-widest uppercase text-xs">Deploy Node</Button>
                    </div>
                  </DialogContent>
                </Dialog>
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
                
                <Button 
                  onClick={() => setIsCctvModalOpen(true)}
                  className="w-full h-12 rounded-xl bg-emerald-500/20 border border-emerald-500/30 text-emerald-400 hover:bg-emerald-500 hover:text-white font-bold text-[10px] uppercase tracking-widest"
                >
                  <Eye className="w-4 h-4 mr-2" /> Connect Live Asset Feed
                </Button>

                <Dialog open={isCctvModalOpen} onOpenChange={setIsCctvModalOpen}>
                  <DialogContent className="max-w-4xl bg-black border-emerald-500/30 text-emerald-500 rounded-[24px] p-0 overflow-hidden" aria-describedby="cctv-desc">
                    <DialogTitle className="sr-only">Live CCTV Asset Feed</DialogTitle>
                    <DialogDescription id="cctv-desc" className="sr-only">Live video feeds from connected asset nodes.</DialogDescription>
                    <div className="p-4 bg-emerald-950/40 border-b border-emerald-500/20 flex justify-between items-center">
                      <div className="flex items-center gap-2 font-mono text-sm font-bold tracking-widest uppercase">
                        <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse" /> LIVE CCTV FEED (SECURE)
                      </div>
                      <span className="font-mono text-xs opacity-50">NODE: MAIN_CAMPUS_GATEWAY</span>
                    </div>
                    <div className="grid grid-cols-2 gap-px bg-emerald-900/20">
                       {[1,2,3,4].map(i => (
                          <div key={i} className="aspect-video bg-black relative flex items-center justify-center overflow-hidden group">
                             <div className="absolute top-2 left-2 text-[10px] font-mono bg-black/60 px-2 py-1 rounded">CAM 0{i} // {i===1 ? 'MAIN GATE' : i===2 ? 'LIBRARY HUB' : i===3 ? 'HOSTEL PATHWAY' : 'SPORTS GROUND'}</div>
                             <div className="absolute top-2 right-2 text-[10px] font-mono text-red-500 animate-pulse bg-black/60 px-2 py-1 rounded border border-red-500/20 flex items-center gap-1.5"><div className="w-1.5 h-1.5 rounded-full bg-red-500" /> REC</div>
                             <div className="absolute bottom-2 left-2 text-[10px] font-mono text-emerald-500/60">{new Date().toISOString().split('T')[0]} {new Date().toLocaleTimeString()}</div>
                             
                             <div className="absolute inset-0 bg-emerald-500/5 mix-blend-overlay pointer-events-none" />
                             
                             <Activity className="w-8 h-8 text-emerald-500/10 group-hover:text-emerald-500/30 transition-colors" />
                          </div>
                       ))}
                    </div>
                  </DialogContent>
                </Dialog>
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
            <div className="absolute inset-0 flex items-center justify-center text-primary font-mono text-sm uppercase tracking-[0.5em] animate-pulse z-50" style={{ background: '#f8fafc' }}>
              Initializing Satellite Ledger...
            </div>
          }>
            <Canvas 
              shadows={{ type: THREE.PCFShadowMap }}
              gl={{ antialias: true, alpha: false, powerPreference: 'default' }}
              style={{ background: '#87ceeb' }}
              onCreated={({ gl }) => {
                gl.setClearColor('#87ceeb');
                const canvas = gl.domElement;
                canvas.addEventListener('webglcontextlost', (e) => {
                  e.preventDefault();
                });
              }}
            >
              <PerspectiveCamera makeDefault position={[30, 35, 30]} fov={40} />
              <color attach="background" args={['#87ceeb']} />
              <fog attach="fog" args={['#87ceeb', 30, 90]} />
              
              <group>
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
              </group>
              <OrbitControls enablePan={true} enableZoom={true} maxPolarAngle={Math.PI / 2.2} minDistance={10} maxDistance={80} autoRotate autoRotateSpeed={0.2} />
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
