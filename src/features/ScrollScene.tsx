import { Canvas, useFrame } from '@react-three/fiber';
import { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';

/**
 * Scroll-driven background inspired by the immersive portfolio.
 * The camera travels along a curve between stations as the visitor scrolls.
 * Colors follow this portfolio's violet/blue palette.
 */

const ACCENT = '#8f8cff';
const ACCENT_SOFT = '#b9b6ff';
const BLUE = '#78b7ff';
const AMBER = '#e3bc83';

const STATION_POINTS: [number, number, number][] = [
  [0, 0.2, 2],
  [4.6, -1.5, -10],
  [-4.4, 1.1, -22],
  [4.2, 1.7, -34],
  [-4.6, -1.1, -46],
  [4.0, -1.9, -58],
  [-4.1, 2.0, -70],
  [0, 0.4, -82],
];

const curve = new THREE.CatmullRomCurve3(
  STATION_POINTS.map((point) => new THREE.Vector3(...point)),
  false,
  'catmullrom',
  0.4,
);

type Progress = { current: number };

function Rig({ progress }: { progress: Progress }) {
  const look = useRef(new THREE.Vector3());
  const target = useMemo(() => new THREE.Vector3(), []);
  const ahead = useMemo(() => new THREE.Vector3(), []);

  useFrame((state, delta) => {
    const p = THREE.MathUtils.clamp(progress.current ?? 0, 0, 1);
    curve.getPoint(p, ahead);
    target.set(ahead.x + 0.35, ahead.y + 0.25, ahead.z + 8.2);
    const damp = Math.min(1, delta * 3.2);
    state.camera.position.lerp(target, damp);
    look.current.lerp(ahead, damp);
    state.camera.lookAt(look.current);
  });

  return null;
}

function Packet({ progress }: { progress: Progress }) {
  const group = useRef<THREE.Group>(null);
  const halo = useRef<THREE.Mesh>(null);
  const trail = useRef<(THREE.Mesh | null)[]>([]);
  const history = useRef<THREE.Vector3[]>(
    Array.from({ length: 16 }, () => new THREE.Vector3(0, 0.2, 2)),
  );
  const point = useMemo(() => new THREE.Vector3(), []);
  const clock = useRef(0);

  useFrame((_, delta) => {
    clock.current += delta;
    const p = THREE.MathUtils.clamp(progress.current ?? 0, 0, 1);
    curve.getPoint(p, point);

    if (group.current) {
      group.current.position.copy(point);
      const pulse = 1 + Math.sin(clock.current * 4) * 0.09;
      group.current.scale.setScalar(pulse);
      group.current.rotation.y += delta * 1.2;
    }
    if (halo.current) {
      halo.current.rotation.x += delta * 0.6;
      halo.current.rotation.z -= delta * 0.4;
    }

    history.current.pop();
    history.current.unshift(point.clone());
    trail.current.forEach((mesh, index) => {
      if (!mesh) return;
      const source = history.current[Math.min(index + 1, history.current.length - 1)];
      mesh.position.lerp(source, 0.6);
      const scale = Math.max(0.02, 0.13 - index * 0.007);
      mesh.scale.setScalar(scale);
      const material = mesh.material as THREE.MeshBasicMaterial;
      material.opacity = Math.max(0.04, 0.5 - index * 0.03);
    });
  });

  return (
    <>
      <group ref={group}>
        <mesh>
          <sphereGeometry args={[0.085, 20, 20]} />
          <meshBasicMaterial color="#efedff" />
        </mesh>
        <mesh ref={halo}>
          <ringGeometry args={[0.16, 0.2, 48]} />
          <meshBasicMaterial
            color={ACCENT}
            transparent
            opacity={0.75}
            side={THREE.DoubleSide}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </mesh>
        <pointLight color={ACCENT} intensity={6} distance={7} />
      </group>
      <group>
        {Array.from({ length: 16 }).map((_, index) => (
          <mesh
            key={index}
            ref={(mesh) => {
              trail.current[index] = mesh;
            }}
          >
            <sphereGeometry args={[1, 8, 8]} />
            <meshBasicMaterial
              color={index < 6 ? ACCENT : BLUE}
              transparent
              opacity={0.2}
              blending={THREE.AdditiveBlending}
              depthWrite={false}
            />
          </mesh>
        ))}
      </group>
    </>
  );
}

function Station({ index }: { index: number }) {
  const outer = useRef<THREE.Mesh>(null);
  const inner = useRef<THREE.Mesh>(null);
  const position = useMemo(() => STATION_POINTS[index], [index]);
  const warm = index % 3 === 2;
  const primary = warm ? AMBER : index % 2 === 0 ? ACCENT : BLUE;
  const secondary = warm ? BLUE : AMBER;

  useFrame((_, delta) => {
    if (outer.current) {
      outer.current.rotation.z += delta * (0.14 + index * 0.012);
    }
    if (inner.current) {
      inner.current.rotation.y -= delta * 0.22;
      inner.current.rotation.x += delta * 0.08;
    }
  });

  return (
    <group position={position}>
      <mesh ref={outer}>
        <torusGeometry args={[1.15, 0.01, 8, 96]} />
        <meshBasicMaterial
          color={primary}
          transparent
          opacity={0.26}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>
      <mesh rotation={[Math.PI / 2.4, 0.3, 0]}>
        <torusGeometry args={[1.5, 0.006, 6, 96]} />
        <meshBasicMaterial
          color={secondary}
          transparent
          opacity={0.11}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>
      <mesh ref={inner}>
        <icosahedronGeometry args={[0.52, 0]} />
        <meshBasicMaterial
          color={ACCENT_SOFT}
          wireframe
          transparent
          opacity={0.13}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>
    </group>
  );
}

function Dust() {
  const ref = useRef<THREE.Points>(null);
  const geometry = useMemo(() => {
    const count = 600;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i += 1) {
      positions[i * 3] = (Math.random() - 0.5) * 34;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 20;
      positions[i * 3 + 2] = -Math.random() * 88 + 6;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    return geo;
  }, []);

  useFrame((state) => {
    if (!ref.current) return;
    ref.current.rotation.y = state.clock.elapsedTime * 0.012;
  });

  return (
    <points ref={ref} geometry={geometry} frustumCulled={false}>
      <pointsMaterial
        color="#8f97d8"
        size={0.045}
        sizeAttenuation
        transparent
        opacity={0.45}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}

function MouseField() {
  const ref = useRef<THREE.Points>(null);
  const pointer = useRef(new THREE.Vector2(0, 0));
  const count = 820;
  const positions = useMemo(() => {
    const array = new Float32Array(count * 3);
    for (let i = 0; i < count; i += 1) {
      array[i * 3] = (Math.random() - 0.5) * 15;
      array[i * 3 + 1] = (Math.random() - 0.5) * 9;
      array[i * 3 + 2] = 1.4 + Math.random() * 4;
    }
    return array;
  }, []);
  const home = useMemo(() => positions.slice(), [positions]);
  const drift = useMemo(
    () => Float32Array.from({ length: count * 2 }, () => Math.random() * Math.PI * 2),
    [],
  );

  useFrame((state, delta) => {
    pointer.current.lerp(state.pointer, Math.min(1, delta * 5));
    const mx = pointer.current.x * 7.5;
    const my = pointer.current.y * 4.6;
    const time = state.clock.elapsedTime;
    const geometry = ref.current?.geometry;
    if (!geometry) return;
    const attr = geometry.getAttribute('position') as THREE.BufferAttribute;
    const array = attr.array as Float32Array;

    for (let i = 0; i < count; i += 1) {
      const i3 = i * 3;
      const baseX = home[i3] + Math.sin(time * 0.32 + drift[i * 2]) * 0.16;
      const baseY = home[i3 + 1] + Math.cos(time * 0.27 + drift[i * 2 + 1]) * 0.16;
      const dx = baseX - mx;
      const dy = baseY - my;
      const distance = Math.sqrt(dx * dx + dy * dy);
      const force = Math.max(0, 1 - distance / 2.4);
      array[i3] += (baseX + dx * force * 0.85 - array[i3]) * 0.09;
      array[i3 + 1] += (baseY + dy * force * 0.85 - array[i3 + 1]) * 0.09;
    }
    attr.needsUpdate = true;
  });

  return (
    <points ref={ref} frustumCulled={false}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial
        color={ACCENT_SOFT}
        size={0.04}
        sizeAttenuation
        transparent
        opacity={0.7}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}

function SceneContent({ progress }: { progress: Progress }) {
  const smooth = useRef(0);

  useFrame((_, delta) => {
    const target = THREE.MathUtils.clamp(progress.current ?? 0, 0, 1);
    smooth.current += (target - smooth.current) * Math.min(1, delta * 2.6);
  });

  return (
    <>
      <Dust />
      <MouseField />
      <Packet progress={smooth} />
      <Rig progress={smooth} />
      {STATION_POINTS.map((_, index) => (
        <Station key={index} index={index} />
      ))}
    </>
  );
}

export default function ScrollScene({ progress }: { progress: Progress }) {
  // The canvas sits behind the page and ignores the pointer, so listen on the document instead.
  const [source, setSource] = useState<HTMLElement | null>(null);
  useEffect(() => setSource(document.documentElement), []);

  if (!source) return null;

  return (
    <Canvas
      dpr={[1, 1.5]}
      performance={{ min: 0.5 }}
      camera={{ position: [0.5, 0.5, 9.1], fov: 55, near: 0.1, far: 110 }}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      eventSource={source}
      eventPrefix="client"
      style={{ pointerEvents: 'none' }}
    >
      <fog attach="fog" args={['#09090b', 12, 62]} />
      <ambientLight intensity={0.5} />
      <SceneContent progress={progress} />
    </Canvas>
  );
}
