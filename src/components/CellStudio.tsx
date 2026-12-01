import { useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import type { Group, Mesh } from "three";

type StructureId = "membrane" | "cytoplasm" | "nucleus" | "mitochondrion" | "golgi" | "er" | "ribosome" | "lysosome";

const STRUCTURES: { id: StructureId; name: string; role: string; detail: string; colour: string }[] = [
  { id: "membrane", name: "Cell membrane", role: "Selective boundary", detail: "A selectively permeable phospholipid bilayer with embedded proteins. It separates the cell from its surroundings and helps regulate exchange and signalling.", colour: "#6bd8cf" },
  { id: "cytoplasm", name: "Cytoplasm", role: "Internal cellular environment", detail: "The cytosol and suspended structures form a crowded, dynamic environment where many cellular reactions and transport events occur.", colour: "#77a8d8" },
  { id: "nucleus", name: "Nucleus", role: "Genome compartment", detail: "A double-membrane compartment that contains most of the genetic material in a typical eukaryotic cell. Nuclear pores regulate molecular traffic.", colour: "#b5a0ed" },
  { id: "mitochondrion", name: "Mitochondrion", role: "Energy transformation", detail: "A double-membrane organelle. Its inner membrane forms cristae and supports oxidative phosphorylation in many eukaryotic cells.", colour: "#f0a879" },
  { id: "golgi", name: "Golgi apparatus", role: "Processing and sorting", detail: "A stack of flattened membrane compartments involved in modifying, sorting and packaging proteins and lipids.", colour: "#e7c47c" },
  { id: "er", name: "Endoplasmic reticulum", role: "Synthesis and membrane network", detail: "The rough ER is associated with ribosomes and secretory protein synthesis; smooth ER contributes to lipid synthesis and other functions.", colour: "#81c6a3" },
  { id: "ribosome", name: "Ribosomes", role: "Protein synthesis", detail: "Ribosomes translate messenger RNA into polypeptide chains. They may be free in the cytosol or associated with rough ER.", colour: "#e58fa8" },
  { id: "lysosome", name: "Lysosome", role: "Intracellular digestion", detail: "An acidic, enzyme-containing compartment that contributes to the breakdown and recycling of cellular material.", colour: "#91b9e8" },
];

function Mitochondrion({ position, phase, selected, onSelect, xray }: { position: [number, number, number]; phase: number; selected: boolean; onSelect: () => void; xray: boolean }) {
  const ref = useRef<Group>(null!);
  useFrame(({ clock }) => {
    if (ref.current) {
      ref.current.rotation.z = Math.sin(clock.elapsedTime * 0.45 + phase) * 0.16;
      ref.current.position.y = position[1] + Math.sin(clock.elapsedTime * 0.7 + phase) * 0.035;
    }
  });
  return <group ref={ref} position={position} rotation={[0.18, 0.1, phase]}>
    <mesh onClick={(event) => { event.stopPropagation(); onSelect(); }} scale={[0.39, 0.19, 0.16]}>
      <sphereGeometry args={[1, 32, 24]} />
      <meshStandardMaterial color={selected ? "#fff0bd" : "#d98768"} emissive={selected ? "#9b5738" : "#562d35"} emissiveIntensity={selected ? 0.7 : 0.2} roughness={0.34} transparent={xray} opacity={xray ? 0.65 : 1} />
    </mesh>
    {[-0.18, -0.07, 0.05, 0.17].map((x) => <mesh key={x} position={[x, 0, 0.12]} rotation={[0, 0, Math.sin(x * 10) * 0.55]} scale={[0.035, 0.12, 0.018]}>
      <capsuleGeometry args={[0.04, 0.12, 4, 8]} />
      <meshStandardMaterial color="#ffcf9c" emissive="#a65c45" emissiveIntensity={0.3} />
    </mesh>)}
  </group>;
}

function CellWorld({ selected, setSelected, playing, speed, xray, showLabels }: { selected: StructureId; setSelected: (id: StructureId) => void; playing: boolean; speed: number; xray: boolean; showLabels: boolean }) {
  const cell = useRef<Group>(null!);
  const nucleus = useRef<Mesh>(null!);
  const membrane = useRef<Mesh>(null!);
  const drag = useRef<{ x: number; y: number } | null>(null);
  const orbit = useRef({ x: 0, y: 0 });
  const particles = useMemo(() => Array.from({ length: 48 }, (_, i) => ({
    angle: i * 2.399, radius: 0.38 + (i % 7) * 0.095, y: ((i % 9) - 4) * 0.105, size: 0.012 + (i % 3) * 0.005,
  })), []);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime * speed;
    if (cell.current) {\n      cell.current.rotation.x = orbit.current.x;\n      cell.current.rotation.y = orbit.current.y + (playing ? Math.sin(t * 0.16) * 0.18 + t * 0.035 : 0);\n    }
    if (membrane.current) {
      const pulse = playing ? 1 + Math.sin(t * 1.25) * 0.009 : 1;
      membrane.current.scale.setScalar(pulse);
    }
    if (nucleus.current && playing) nucleus.current.rotation.y = t * 0.09;
  });
  const select = (id: StructureId) => setSelected(id);
  const faded = (id: StructureId) => xray && selected !== id;
  return <group ref={cell} onPointerDown={(event) => { drag.current = { x: event.clientX, y: event.clientY }; }} onPointerMove={(event) => { if (drag.current) { const dx = event.clientX - drag.current.x; const dy = event.clientY - drag.current.y; orbit.current.y += dx * 0.006; orbit.current.x = Math.max(-0.9, Math.min(0.9, orbit.current.x + dy * 0.004)); drag.current = { x: event.clientX, y: event.clientY }; } }} onPointerUp={() => { drag.current = null; }} onPointerLeave={() => { drag.current = null; }}>
    <mesh ref={membrane} onClick={(e) => { e.stopPropagation(); select("membrane"); }}>
      <sphereGeometry args={[1.65, 64, 48]} />
      <meshPhysicalMaterial color={selected === "membrane" ? "#a4fff0" : "#4aaea9"} transparent opacity={xray ? 0.12 : 0.23} roughness={0.24} metalness={0.04} transmission={0.25} thickness={0.25} side={2} />
    </mesh>
    <mesh scale={[1.61, 1.61, 1.61]} onClick={(e) => { e.stopPropagation(); select("membrane"); }}>
      <sphereGeometry args={[1, 64, 48]} />
      <meshBasicMaterial color="#75e6d7" wireframe transparent opacity={selected === "membrane" ? 0.35 : 0.14} />
    </mesh>
    <mesh onClick={(e) => { e.stopPropagation(); select("cytoplasm"); }} scale={[1.51, 1.51, 1.51]}>
      <sphereGeometry args={[1, 48, 36]} />
      <meshStandardMaterial color="#3d7694" transparent opacity={faded("cytoplasm") ? 0.1 : xray ? 0.14 : 0.19} roughness={0.8} side={2} />
    </mesh>
    <group position={[-0.18, 0.13, 0.18]}>
      <mesh ref={nucleus} onClick={(e) => { e.stopPropagation(); select("nucleus"); }} scale={[0.68, 0.62, 0.58]}>
        <sphereGeometry args={[1, 48, 36]} />
        <meshPhysicalMaterial color={selected === "nucleus" ? "#d8c9ff" : "#8d78c5"} emissive="#392d70" emissiveIntensity={0.28} roughness={0.3} transparent={xray} opacity={xray ? 0.38 : 0.94} />
      </mesh>
      <mesh position={[0.15, -0.06, 0.47]} scale={0.18}>
        <sphereGeometry args={[1, 32, 24]} />
        <meshStandardMaterial color="#e6b4d6" emissive="#7c3f70" emissiveIntensity={0.4} />
      </mesh>
      {Array.from({ length: 10 }, (_, i) => <mesh key={i} position={[Math.cos(i * 0.63) * 0.56, Math.sin(i * 0.63) * 0.5, 0]} scale={0.025}>
        <sphereGeometry args={[1, 12, 12]} /><meshBasicMaterial color="#d9cbff" />
      </mesh>)}
    </group>
    <Mitochondrion position={[-0.92, 0.53, 0.12]} phase={0.4} selected={selected === "mitochondrion"} onSelect={() => select("mitochondrion")} xray={xray} />
    <Mitochondrion position={[0.91, -0.57, 0.15]} phase={2.2} selected={selected === "mitochondrion"} onSelect={() => select("mitochondrion")} xray={xray} />
    <Mitochondrion position={[-0.56, -0.95, -0.32]} phase={4.1} selected={selected === "mitochondrion"} onSelect={() => select("mitochondrion")} xray={xray} />
    <group position={[0.7, 0.47, -0.15]} onClick={(e) => { e.stopPropagation(); select("golgi"); }}>
      {[0, 1, 2, 3, 4].map((i) => <mesh key={i} position={[0, (i - 2) * 0.095, 0]} rotation={[0.1, 0.1, (i - 2) * 0.07]}>
        <torusGeometry args={[0.26 - Math.abs(i - 2) * 0.018, 0.035, 8, 36, Math.PI * 1.6]} />
        <meshStandardMaterial color={selected === "golgi" ? "#fff0b8" : "#d7b16c"} emissive="#77542b" emissiveIntensity={0.24} />
      </mesh>)}
    </group>
    <group position={[-0.98, -0.05, -0.28]} onClick={(e) => { e.stopPropagation(); select("er"); }}>
      {[0, 1, 2, 3].map((i) => <mesh key={i} position={[i * 0.07, Math.sin(i * 1.1) * 0.13, 0]} rotation={[0, 0, -0.38 + i * 0.2]}>
        <torusGeometry args={[0.2 + i * 0.035, 0.025, 7, 32, Math.PI * 1.45]} />
        <meshStandardMaterial color={selected === "er" ? "#d5ffdc" : "#6ebd9a"} emissive="#285c4a" emissiveIntensity={0.3} />
      </mesh>)}
    </group>
    {particles.map((p, i) => <mesh key={i} position={[Math.cos(p.angle) * p.radius, p.y, Math.sin(p.angle) * p.radius]} scale={p.size} onClick={(e) => { e.stopPropagation(); select("ribosome"); }}>
      <sphereGeometry args={[1, 10, 10]} /><meshStandardMaterial color={selected === "ribosome" ? "#fff0f5" : "#d88da7"} emissive="#713d58" emissiveIntensity={0.3} />
    </mesh>)}
    {Array.from({ length: 5 }, (_, i) => <mesh key={i} position={[0.1 + Math.cos(i * 1.25) * 1.1, Math.sin(i * 1.25) * 0.8, 0.25]} scale={0.09 + (i % 2) * 0.025} onClick={(e) => { e.stopPropagation(); select("lysosome"); }}>
      <sphereGeometry args={[1, 24, 20]} /><meshStandardMaterial color={selected === "lysosome" ? "#d9efff" : "#7098ca"} emissive="#294f82" emissiveIntensity={0.4} />
    </mesh>)}
    {showLabels && <group position={[0, 1.9, 0]}><mesh><sphereGeometry args={[0.018, 8, 8]} /><meshBasicMaterial color="#b6e8e5" /></mesh></group>}
  </group>;
}

export function CellStudio() {
  const [selected, setSelected] = useState<StructureId>("nucleus");
  const [playing, setPlaying] = useState(true);
  const [speed, setSpeed] = useState(1);
  const [xray, setXray] = useState(false);
  const [showLabels, setShowLabels] = useState(true);
  const [showBuilder, setShowBuilder] = useState(false);
  const structure = STRUCTURES.find((item) => item.id === selected)!;
  return <div className="cell-studio">
    <section className="cell-hero">
      <div><span className="eyebrow accent-eyebrow">LIFE STUDIO / CELL STUDIO / 01</span><h2>Enter the living cell.</h2><p>Explore a model eukaryotic cell, inspect its structures and observe a continuously animated cellular environment. Select any structure to examine its role.</p></div>
      <div className="cell-hero-status"><span className="cell-live-dot" /> INTERACTIVE 3D WORLD <small>MODEL · EDUCATIONAL / NOT TO SCALE</small></div>
    </section>
    <div className="cell-workspace">
      <section className="cell-viewport-panel">
        <div className="cell-viewport-top"><div><span className="eyebrow">3D BIOLOGICAL WORLD</span><strong>Generic eukaryotic cell</strong></div><span className="subtle-badge">SCALE · CELLULAR</span></div>
        <div className="cell-viewport">
          <Canvas camera={{ position: [0, 0.2, 5.1], fov: 37 }} dpr={[1, 1.6]} gl={{ antialias: true, alpha: true }}>
            <ambientLight intensity={1.15} />
            <directionalLight position={[3, 4, 5]} intensity={2.2} />
            <pointLight position={[-3, 1, 2]} intensity={1.5} color="#6ad9d0" />
            <pointLight position={[1, -2, -2]} intensity={1.1} color="#b18ae8" />
            <CellWorld selected={selected} setSelected={setSelected} playing={playing} speed={speed} xray={xray} showLabels={showLabels} />
          </Canvas>
          <div className="cell-viewport-caption"><span>DRAG TO ORBIT</span><span>CLICK A STRUCTURE TO INSPECT</span></div>
        </div>
        <div className="cell-toolbar">
          <button className={playing ? "is-on" : ""} onClick={() => setPlaying((v) => !v)}>{playing ? "Ⅱ Pause" : "▶ Play"} animation</button>
          <button className={xray ? "is-on" : ""} onClick={() => setXray((v) => !v)}>◉ X-ray view</button>
          <button className={showLabels ? "is-on" : ""} onClick={() => setShowLabels((v) => !v)}>⌖ Labels</button>
          <label className="cell-speed">TIME <input type="range" min="0.25" max="2.5" step="0.25" value={speed} onChange={(e) => setSpeed(Number(e.target.value))} /><output>{speed.toFixed(2)}×</output></label>
        </div>
      </section>
      <aside className="cell-inspector">
        <div className="cell-inspector-head"><span className="eyebrow">UNIVERSAL INSPECTOR</span><span className="cell-inspector-index">01 / 08</span></div>
        <div className="cell-structure-mark" style={{ color: structure.colour }}>✳</div>
        <span className="eyebrow">SELECTED STRUCTURE</span>
        <h3>{structure.name}</h3><span className="cell-role">{structure.role}</span>
        <p>{structure.detail}</p>
        <div className="cell-inspector-divider" />
        <span className="eyebrow">CELL COMPONENTS</span>
        <div className="cell-structure-list">{STRUCTURES.map((item) => <button key={item.id} className={selected === item.id ? "is-selected" : ""} onClick={() => setSelected(item.id)}><i style={{ background: item.colour }} /><span>{item.name}</span><b>{selected === item.id ? "●" : "↗"}</b></button>)}</div>
        <button className="cell-builder-button" onClick={() => setShowBuilder((v) => !v)}>{showBuilder ? "Close cell builder" : "＋ Open cell builder"}</button>
      </aside>
    </div>
    {showBuilder && <section className="cell-builder">
      <div><span className="eyebrow">CONSTRUCTION MODE / FIRST PASS</span><h3>Build a cell from an empty world.</h3><p>The planned construction sequence begins with a boundary, then adds the internal environment, genome compartment, organelles and their connections.</p></div>
      <div className="cell-build-steps">{["Empty world", "Membrane", "Cytoplasm", "Nucleus", "DNA", "Organelles", "Connections", "Biological rules"].map((step, i) => <div key={step} className={i === 0 ? "is-current" : ""}><small>{String(i + 1).padStart(2, "0")}</small><span>{step}</span></div>)}</div>
      <p className="panel-footnote">Builder workflow is a staged interface prototype. Persistent editable construction, biological constraints and save/load are still to be implemented.</p>
    </section>}
    <div className="cell-lower-grid">
      <section className="cell-info-card"><span className="eyebrow">BIOLOGICAL SCALE</span><h3>From cell to molecule.</h3><p>The same biological objects will be reused as the platform expands down to molecules and up to tissues, organs and whole organisms.</p><div className="cell-scale-path"><span>ORGANISM</span><i>↓</i><span>TISSUE</span><i>↓</i><b>CELL</b><i>↓</i><span>ORGANELLE</span><i>↓</i><span>MOLECULE</span></div></section>
      <section className="cell-info-card"><span className="eyebrow">MODEL INTEGRITY</span><h3>What this model represents.</h3><p>A generic, stylised eukaryotic cell with illustrative organelle placement. It is not a specific human cell type, microscopy reconstruction or validated spatial model.</p><div className="cell-model-tags"><span>PROCEDURAL 3D</span><span>INTERACTIVE INSPECTOR</span><span>ILLUSTRATIVE MODEL</span></div></section>
    </div>
  </div>;
}
