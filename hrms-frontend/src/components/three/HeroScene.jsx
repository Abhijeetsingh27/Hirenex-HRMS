import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Stars, Sphere, MeshDistortMaterial, Trail, Float } from '@react-three/drei';
import { Suspense, useRef, useMemo } from 'react';
import * as THREE from 'three';

const Particles = ({ count = 200 }) => {
  const mesh = useRef();
  const [positions, speeds] = useMemo(() => {
    const pos = new Float32Array(count * 3);
    const spd = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      pos[i * 3]     = (Math.random() - 0.5) * 30;
      pos[i * 3 + 1] = (Math.random() - 0.5) * 30;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 15;
      spd[i] = Math.random() * 0.003 + 0.001;
    }
    return [pos, spd];
  }, [count]);

  useFrame(() => {
    const pos = mesh.current.geometry.attributes.position.array;
    for (let i = 0; i < count; i++) {
      pos[i * 3 + 1] += spd[i];
      if (pos[i * 3 + 1] > 15) pos[i * 3 + 1] = -15;
    }
    mesh.current.geometry.attributes.position.needsUpdate = true;
  });

  return (
    <points ref={mesh}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" array={positions} count={count} itemSize={3} />
      </bufferGeometry>
      <pointsMaterial size={0.05} color="#818cf8" transparent opacity={0.8} sizeAttenuation />
    </points>
  );
};

const OrbitingDot = ({ radius, speed, color, size = 0.08 }) => {
  const ref = useRef();
  useFrame(({ clock }) => {
    const t = clock.getElapsedTime() * speed;
    ref.current.position.x = Math.cos(t) * radius + 2;
    ref.current.position.y = Math.sin(t) * radius * 0.4;
    ref.current.position.z = Math.sin(t) * radius * 0.6;
  });
  return (
    <mesh ref={ref}>
      <sphereGeometry args={[size, 16, 16]} />
      <meshStandardMaterial color={color} emissive={color} emissiveIntensity={2} />
    </mesh>
  );
};

const Globe = () => {
  const globeRef = useRef();
  const outerRef  = useRef();

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    globeRef.current.rotation.y = t * 0.25;
    outerRef.current.rotation.y  = -t * 0.1;
    outerRef.current.rotation.z  = t * 0.05;
  });

  return (
    <Float speed={1.5} rotationIntensity={0.2} floatIntensity={0.5}>
      <group position={[2.5, 0, 0]}>
        {/* Core */}
        <Sphere ref={globeRef} args={[1.5, 64, 64]}>
          <MeshDistortMaterial
            color="#4f46e5"
            distort={0.3}
            speed={2}
            roughness={0}
            metalness={1}
            emissive="#3730a3"
            emissiveIntensity={0.5}
          />
        </Sphere>

        {/* Outer wireframe shell */}
        <Sphere ref={outerRef} args={[1.8, 16, 16]}>
          <meshBasicMaterial color="#818cf8" wireframe transparent opacity={0.15} />
        </Sphere>

        {/* Glow ring */}
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[2.1, 0.02, 16, 100]} />
          <meshBasicMaterial color="#a5b4fc" transparent opacity={0.6} />
        </mesh>

        {/* Second ring tilted */}
        <mesh rotation={[Math.PI / 3, Math.PI / 6, 0]}>
          <torusGeometry args={[2.3, 0.015, 16, 100]} />
          <meshBasicMaterial color="#c7d2fe" transparent opacity={0.3} />
        </mesh>

        {/* Orbiting dots */}
        <OrbitingDot radius={2.1} speed={0.8}  color="#f472b6" size={0.07} />
        <OrbitingDot radius={2.4} speed={0.5}  color="#34d399" size={0.05} />
        <OrbitingDot radius={1.9} speed={1.2}  color="#fbbf24" size={0.06} />
      </group>
    </Float>
  );
};

const HeroScene = () => (
  <Canvas
    camera={{ position: [0, 0, 9], fov: 55 }}
    style={{ position: 'absolute', inset: 0 }}
    gl={{ antialias: true, alpha: true }}
  >
    <Suspense fallback={null}>
      <ambientLight intensity={0.3} />
      <pointLight position={[10, 10, 10]} intensity={1.5} color="#818cf8" />
      <pointLight position={[-10, -10, -10]} intensity={0.8} color="#c084fc" />
      <spotLight position={[0, 10, 5]} intensity={1} color="#e0e7ff" />

      <Stars radius={100} depth={60} count={4000} factor={3} fade speed={0.5} />
      <Particles count={200} />
      <Globe />

      <OrbitControls
        enableZoom={false}
        enablePan={false}
        autoRotate
        autoRotateSpeed={0.3}
        maxPolarAngle={Math.PI / 1.6}
        minPolarAngle={Math.PI / 3.5}
      />
    </Suspense>
  </Canvas>
);

export default HeroScene;
