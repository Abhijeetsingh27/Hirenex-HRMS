import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Sphere, MeshDistortMaterial, Ring } from '@react-three/drei';

const RotatingGlobe = () => {
  const globeRef = useRef();
  const ringRef  = useRef();

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    globeRef.current.rotation.y = t * 0.3;
    globeRef.current.rotation.x = Math.sin(t * 0.2) * 0.1;
    ringRef.current.rotation.z  = t * 0.15;
  });

  return (
    <group position={[3.5, 0, 0]}>
      {/* Core globe */}
      <Sphere ref={globeRef} args={[1.6, 64, 64]}>
        <MeshDistortMaterial
          color="#6366f1"
          attach="material"
          distort={0.25}
          speed={2}
          roughness={0.1}
          metalness={0.8}
          emissive="#4338ca"
          emissiveIntensity={0.3}
        />
      </Sphere>

      {/* Orbit ring */}
      <Ring ref={ringRef} args={[2.1, 2.3, 64]} rotation={[Math.PI / 3, 0, 0]}>
        <meshBasicMaterial color="#818cf8" transparent opacity={0.5} side={2} />
      </Ring>

      {/* Outer glow ring */}
      <Ring args={[2.5, 2.55, 64]} rotation={[Math.PI / 5, Math.PI / 6, 0]}>
        <meshBasicMaterial color="#c7d2fe" transparent opacity={0.25} side={2} />
      </Ring>
    </group>
  );
};

export default RotatingGlobe;
