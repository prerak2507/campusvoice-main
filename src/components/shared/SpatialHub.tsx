"use client";

import { useState, useMemo, useRef, Suspense, useEffect } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls, PerspectiveCamera, Stars, Float, Text, ContactShadows, PresentationControls, Grid } from "@react-three/drei";
import * as THREE from "three";
import { getIssues, getSettings, updateSettings, subscribeToStore } from "@/lib/mock-data";
import { Map, Layers3, MapPin, Box, Navigation, Info, Maximize2, Crosshair, AlertTriangle, Cpu, Globe } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Slider } from "@/components/ui/slider";

interface SpatialHubProps {
  initialLayer?: "heatmap" | "boundary" | "buildings" | "models";
  restrictToLayer?: "heatmap" | "boundary" | "buildings" | "models";
}

// ─── 3D Components ───

const Building = ({ position, args, color, name, intensity }: any) => {
  const meshRef = useRef<THREE.Mesh>(null);
  const [hovered, setHover] = useState(false);

  return (
    <group position={position}>
      <mesh 
        ref={meshRef}
        onPointerOver={() => setHover(true)}
        onPointerOut={() => setHover(false)}
        castShadow
        receiveShadow
      >
        <boxGeometry args={args} />
        <meshStandardMaterial 
          color={hovered ? "#60a5fa" : intensity > 0.7 ? "#f87171" : intensity > 0.3 ? "#fbbf24" : "#1e293b"} 
          metalness={0.9}
          roughness={0.1}
          emissive={hovered ? "#3b82f6" : intensity > 0.7 ? "#ef4444" : intensity > 0.3 ? "#f59e0b" : "#334155"}
          emissiveIntensity={hovered ? 3 : intensity > 0 ? 2 : 0.5}
        />
      </mesh>
      {/* Edge Highlight Wireframe */}
      <mesh position={[0, 0, 0]}>
        <boxGeometry args={[args[0] + 0.05, args[1] + 0.05, args[2] + 0.05]} />
        <meshBasicMaterial 
          color={hovered ? "#60a5fa" : intensity > 0.7 ? "#f87171" : intensity > 0.3 ? "#fbbf24" : "#475569"} 
          wireframe 
          transparent 
          opacity={0.3} 
        />
      </mesh>
      {intensity > 0 && (
        <mesh position={[0, args[1] / 2 + 0.2, 0]}>
          <sphereGeometry args={[0.2, 16, 16]} />
          <meshBasicMaterial color={intensity > 0.7 ? "#ef4444" : "#f59e0b"} />
          <pointLight intensity={2} distance={2} color={intensity > 0.7 ? "#ef4444" : "#f59e0b"} />
        </mesh>
      )}
      {hovered && (
        <Text
          position={[0, args[1] / 2 + 0.8, 0]}
          fontSize={0.5}
          color="#60a5fa"
          anchorX="center"
          anchorY="middle"
          font="https://fonts.gstatic.com/s/orbitron/v30/yMJR8VvY6S6MstYvE6CT8QU.woff"
        >
          {name}
        </Text>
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

const CampusScene = ({ activeLayer, geofenceRadius }: any) => {
  const issues = getIssues();
  
  const buildings = useMemo(() => [
    { name: "Main Academic Block", pos: [0, 2, 0], size: [4, 4, 4], color: "#94a3b8" },
    { name: "Science Block", pos: [-6, 1.5, -4], size: [3, 3, 5], color: "#94a3b8" },
    { name: "Library Building", pos: [6, 1, -2], size: [5, 2, 3], color: "#94a3b8" },
    { name: "Admin Block", pos: [0, 1, 6], size: [3, 2, 2], color: "#94a3b8" },
    { name: "Hostel A - Boys", pos: [-8, 2.5, 5], size: [3, 5, 3], color: "#94a3b8" },
    { name: "Hostel B - Girls", pos: [8, 2.5, 5], size: [3, 5, 3], color: "#94a3b8" },
    { name: "Canteen & Commons", pos: [7, 0.75, 8], size: [2, 1.5, 4], color: "#94a3b8" },
  ], []);

  const getIntensity = (name: string) => {
    const count = issues.filter(i => i.building === name).length;
    return Math.min(1, count / 8);
  };

  return (
    <>
      <ambientLight intensity={0.4} />
      <directionalLight position={[10, 10, 10]} intensity={1.5} castShadow shadow-mapSize={[2048, 2048]} />
      <pointLight position={[-10, 5, -10]} intensity={1} color="#3b82f6" />
      <spotLight position={[0, 20, 0]} angle={0.3} penumbra={1} intensity={2} castShadow color="#ffffff" />
      
      <Stars radius={100} depth={50} count={5000} factor={4} saturation={0} fade speed={1} />
      
      <Grid position={[0, -0.01, 0]} args={[100, 100]} cellSize={1} cellThickness={0.5} sectionSize={5} sectionThickness={1} sectionColor="#334155" fadeDistance={50} />

      {buildings.map((b, i) => (
        <Building 
          key={i} 
          position={b.pos} 
          args={b.size} 
          name={b.name} 
          color={b.color} 
          intensity={activeLayer === "heatmap" ? getIntensity(b.name) : 0} 
        />
      ))}

      {activeLayer === "boundary" && <Geofence radius={geofenceRadius / 50} />}
      
      <ContactShadows position={[0, 0, 0]} opacity={0.4} scale={40} blur={2} far={4.5} />
    </>
  );
};

// ─── Main Component ───

export const SpatialHub = ({ initialLayer = "heatmap", restrictToLayer }: SpatialHubProps) => {
  const [, setTick] = useState(0);
  const settings = getSettings();
  const [activeLayer, setActiveLayer] = useState(restrictToLayer || initialLayer);
  const [isSidebarOpen, setIsSidebarOpen] = useState(!restrictToLayer);

  useEffect(() => {
    return subscribeToStore(() => setTick(t => t + 1));
  }, []);

  const handleRadiusChange = (val: number[]) => {
    updateSettings({ geofenceRadius: val[0] });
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

      <Card className="flex-1 border-border/50 shadow-2xl overflow-hidden relative bg-slate-950 flex flex-row group">
        {/* Dynamic Sidebar */}
        <div className={`shrink-0 border-r border-border/50 bg-black/40 backdrop-blur-3xl transition-all duration-700 overflow-hidden relative z-20 ${isSidebarOpen ? 'w-80' : 'w-0'}`}>
          <div className="p-6 space-y-8 min-w-[320px]">
            <div className="space-y-2">
              <h2 className="text-[10px] font-black text-primary uppercase tracking-[0.2em]">Operational Context</h2>
              <h3 className="text-xl font-bold capitalize">{activeLayer} Engine</h3>
            </div>

            {activeLayer === "boundary" && (
              <div className="space-y-6">
                <div className="p-4 rounded-2xl bg-primary/5 border border-primary/20 space-y-4">
                  <div className="flex justify-between items-center text-xs font-bold uppercase tracking-wider">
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
                  <p className="text-[10px] text-muted-foreground leading-relaxed italic border-t border-primary/10 pt-3">
                    Institutional security protocols enforce strict validation for all geo-nodes within this perimeter.
                  </p>
                </div>
                
                <div className="grid grid-cols-2 gap-3">
                  <div className="p-3 rounded-xl bg-muted/20 border border-border/50 space-y-1">
                    <p className="text-[9px] font-bold text-muted-foreground uppercase">Precision</p>
                    <p className="text-sm font-bold">1.2m RMS</p>
                  </div>
                  <div className="p-3 rounded-xl bg-muted/20 border border-border/50 space-y-1">
                    <p className="text-[9px] font-bold text-muted-foreground uppercase">Status</p>
                    <p className="text-sm font-bold text-emerald-500">ACTIVE</p>
                  </div>
                </div>
              </div>
            )}

            {activeLayer === "heatmap" && (
              <div className="space-y-4">
                <div className="space-y-3">
                  {[
                    { label: "Critical Density", color: "bg-red-500", desc: "Immediate resolution required" },
                    { label: "Elevated Activity", color: "bg-amber-500", desc: "Monitoring prioritized" },
                    { label: "Optimal Baseline", color: "bg-emerald-500", desc: "No critical anomalies" }
                  ].map((lvl, i) => (
                    <div key={i} className="flex gap-4 p-3 rounded-xl bg-white/5 border border-white/5 transition-hover hover:bg-white/10">
                      <div className={`w-3 h-3 rounded-full mt-1 shrink-0 ${lvl.color} shadow-[0_0_10px_rgba(0,0,0,0.5)]`} />
                      <div>
                        <p className="text-xs font-bold uppercase tracking-tight">{lvl.label}</p>
                        <p className="text-[10px] text-muted-foreground">{lvl.desc}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="pt-8 border-t border-white/5 opacity-40">
              <p className="text-[9px] font-mono leading-tight">
                PROTO: VOX_TWIN_v4.2<br/>
                CORE: EIGHT_CORE_NODE<br/>
                SYNC: REALTIME_WSS_UP
              </p>
            </div>
          </div>
        </div>

        {/* 3D Canvas */}
        <div className="flex-1 relative cursor-grab active:cursor-grabbing">
          <Button 
            variant="ghost" 
            size="icon" 
            className="absolute top-6 left-6 z-30 h-10 w-10 bg-black/50 border border-white/10 hover:bg-black/80 rounded-full transition-all"
            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
          >
            <Info className={`w-5 h-5 text-primary transition-transform duration-700 ${isSidebarOpen ? 'rotate-180' : ''}`} />
          </Button>

          <Suspense fallback={
            <div className="absolute inset-0 flex items-center justify-center text-primary font-mono text-sm uppercase tracking-[0.5em] animate-pulse bg-slate-950">
              Initializing Spatial Ledger...
            </div>
          }>
            <Canvas 
              shadows 
              gl={{ antialias: true, alpha: true }}
              style={{ background: '#020617' }}
            >
              <PerspectiveCamera makeDefault position={[20, 20, 20]} fov={35} />
              <color attach="background" args={['#020617']} />
              <fog attach="fog" args={['#020617', 20, 60]} />
              
              <PresentationControls global rotation={[0.13, 0.1, 0]} polar={[-0.4, 0.2]} azimuth={[-1, 0.75]} config={{ mass: 2, tension: 400 }}>
                <Float speed={1.5} rotationIntensity={0.2} floatIntensity={0.5}>
                  <CampusScene activeLayer={activeLayer} geofenceRadius={settings.geofenceRadius} />
                </Float>
              </PresentationControls>
              <OrbitControls makeDefault enablePan={true} enableZoom={true} maxPolarAngle={Math.PI / 2.1} minDistance={10} maxDistance={60} />
            </Canvas>
          </Suspense>

          {/* HUD Overlay */}
          <div className="absolute bottom-6 left-6 z-30 flex flex-col gap-3">
             <div className="bg-black/60 backdrop-blur-xl border border-white/10 rounded-2xl p-4 flex gap-6">
                <div className="space-y-1">
                  <p className="text-[9px] font-black text-muted-foreground uppercase tracking-widest">Render Agent</p>
                  <p className="text-xs font-mono flex items-center gap-2"><Cpu className="w-3 h-3 text-primary" /> WebGL Next.Gen</p>
                </div>
                <div className="w-[1px] bg-white/10" />
                <div className="space-y-1">
                  <p className="text-[9px] font-black text-muted-foreground uppercase tracking-widest">Environment</p>
                  <p className="text-xs font-mono flex items-center gap-2"><Navigation className="w-3 h-3 text-indigo-400" /> Digital Twin</p>
                </div>
             </div>
          </div>

          {/* Coordinate HUD */}
          <div className="absolute top-6 right-6 z-30 bg-black/40 backdrop-blur-md border border-white/5 px-4 py-2 rounded-full text-[10px] font-mono text-primary/70 pointer-events-none">
            LAT: 12.9716°N • LON: 77.5946°E • ALT: 920m
          </div>
        </div>
      </Card>
    </div>
  );
};

