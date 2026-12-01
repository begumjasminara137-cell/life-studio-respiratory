import { useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import type { Mesh } from "three";

interface LungModelProps {
  breathingRate: number;
  isBreathing: boolean;
}

function LungModel({ breathingRate, isBreathing }: LungModelProps) {
  const leftLung = useRef<Mesh>(null!);
  const rightLung = useRef<Mesh>(null!);

  useFrame(({ clock }) => {
    if (!isBreathing) return;
    const wave = Math.sin(clock.elapsedTime * Math.max(0.5, breathingRate * 0.45));
    const expansion = 1 + wave * 0.035;
    if (leftLung.current) leftLung.current.scale.y = 1.12 * expansion;
    if (rightLung.current) rightLung.current.scale.y = 1.12 * expansion;
  });

  return (
    <group position={[0, -0.05, 0]}>
      <mesh position={[0, 1.12, 0]} castShadow>
        <cylinderGeometry args={[0.13, 0.15, 1.05, 24]} />
        <meshStandardMaterial color="#d8c6b9" roughness={0.48} />
      </mesh>
      <mesh position={[-0.34, 0.48, 0]} rotation={[0, 0, -0.62]}>
        <cylinderGeometry args={[0.075, 0.11, 0.86, 18]} />
        <meshStandardMaterial color="#e0b2a7" roughness={0.5} />
      </mesh>
      <mesh position={[0.34, 0.48, 0]} rotation={[0, 0, 0.62]}>
        <cylinderGeometry args={[0.075, 0.11, 0.86, 18]} />
        <meshStandardMaterial color="#e0b2a7" roughness={0.5} />
      </mesh>

      <mesh ref={leftLung} position={[-0.72, -0.12, 0]} scale={[0.69, 1.12, 0.43]} castShadow>
        <sphereGeometry args={[1, 40, 32]} />
        <meshStandardMaterial color="#a74461" roughness={0.58} metalness={0.04} />
      </mesh>
      <mesh ref={rightLung} position={[0.72, -0.12, 0]} scale={[0.69, 1.12, 0.43]} castShadow>
        <sphereGeometry args={[1, 40, 32]} />
        <meshStandardMaterial color="#bd526a" roughness={0.58} metalness={0.04} />
      </mesh>

      {Array.from({ length: 5 }).map((_, index) => (
        <mesh
          key={index}
          position={[-0.92 + index * 0.09, -0.7 - (index % 2) * 0.12, 0.36]}
          scale={0.075}
        >
          <sphereGeometry args={[1, 16, 16]} />
          <meshStandardMaterial color="#f1b4a4" roughness={0.5} />
        </mesh>
      ))}
      {Array.from({ length: 5 }).map((_, index) => (
        <mesh
          key={index}
          position={[0.58 + index * 0.09, -0.7 - (index % 2) * 0.12, 0.36]}
          scale={0.075}
        >
          <sphereGeometry args={[1, 16, 16]} />
          <meshStandardMaterial color="#f1b4a4" roughness={0.5} />
        </mesh>
      ))}
      <mesh position={[0, -1.28, 0]} rotation={[0, 0, Math.PI / 2]} scale={[0.1, 1.22, 0.1]}>
        <torusGeometry args={[1, 0.13, 16, 64, Math.PI]} />
        <meshStandardMaterial color="#d8b6a2" roughness={0.65} />
      </mesh>
    </group>
  );
}

interface RespiratorySceneProps {
  breathingRate: number;
  isBreathing: boolean;
}

export function RespiratoryScene({ breathingRate, isBreathing }: RespiratorySceneProps) {
  return (
    <div className="respiratory-scene" role="img" aria-label="Animated schematic 3D model of the trachea and lungs">
      <Canvas
        camera={{ position: [0, 0.15, 5.2], fov: 38 }}
        dpr={[1, 1.5]}
        gl={{ antialias: true, alpha: true }}
      >
        <ambientLight intensity={1.5} />
        <directionalLight position={[3, 4, 5]} intensity={2.1} castShadow />
        <pointLight position={[-3, 0, 3]} intensity={0.8} color="#71b9c9" />
        <LungModel breathingRate={breathingRate} isBreathing={isBreathing} />
      </Canvas>
      <div className="scene-caption">
        <span className="scene-legend"><i className="legend-dot legend-dot--lung" /> LUNG PAIR</span>
        <span className="scene-legend"><i className="legend-dot legend-dot--airway" /> CENTRAL AIRWAY</span>
        <span className="scene-note">Schematic model · not an anatomical atlas</span>
      </div>
    </div>
  );
}