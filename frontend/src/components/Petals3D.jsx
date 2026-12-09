/**
 * 3D cherry blossom petals that drift, sway and tumble behind the page.
 * Loaded lazily so three.js never slows the first paint.
 */
import { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Color, DoubleSide, Object3D, Shape, ShapeGeometry } from 'three';

const CAM_Z = 12;
const FOV = 45;
const TAN = Math.tan((FOV * Math.PI) / 360);
const COLORS = ['#f9b8cb', '#f6a5bd', '#fbc8d6', '#f48fb1', '#fcd3df', '#f7aec4'];

const rand = (a, b) => a + Math.random() * (b - a);

// A sakura petal: rounded base, notch at the tip, slightly cupped
function makePetalGeometry() {
  const s = new Shape();
  s.moveTo(0, -0.5);
  s.bezierCurveTo(0.32, -0.38, 0.42, 0.05, 0.24, 0.42);
  s.lineTo(0, 0.3);
  s.lineTo(-0.24, 0.42);
  s.bezierCurveTo(-0.42, 0.05, -0.32, -0.38, 0, -0.5);
  const g = new ShapeGeometry(s, 12);
  const pos = g.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    pos.setZ(i, x * x * 0.9 - (y + 0.5) * 0.08);
  }
  g.computeVertexNormals();
  return g;
}

function spawn(p, initial, aspect) {
  p.z = rand(-8, 5);
  const halfH = TAN * (CAM_Z - p.z);
  const halfW = halfH * aspect;
  p.x = rand(-halfW * 1.1, halfW * 1.1);
  p.y = initial ? rand(-halfH, halfH) : halfH + rand(0.3, 2);
  p.vy = rand(0.35, 0.8);
  p.scale = rand(0.22, 0.38);
  p.rx = rand(0, Math.PI * 2);
  p.ry = rand(0, Math.PI * 2);
  p.rz = rand(0, Math.PI * 2);
  p.vrx = rand(-1.2, 1.2);
  p.vry = rand(-1.2, 1.2);
  p.vrz = rand(-0.6, 0.6);
  p.swayA = rand(0.2, 0.6);
  p.swayF = rand(0.4, 1.0);
  p.phase = rand(0, Math.PI * 2);
  return p;
}

function PetalField({ count }) {
  const mesh = useRef();
  const geometry = useMemo(makePetalGeometry, []);
  const dummy = useMemo(() => new Object3D(), []);
  const petals = useMemo(() => {
    const aspect = window.innerWidth / window.innerHeight;
    return Array.from({ length: count }, () => spawn({}, true, aspect));
  }, [count]);

  useEffect(() => {
    const c = new Color();
    for (let i = 0; i < count; i++) {
      mesh.current.setColorAt(i, c.set(COLORS[i % COLORS.length]));
    }
    mesh.current.instanceColor.needsUpdate = true;
  }, [count]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    const aspect = state.camera.aspect;
    const wind = 0.15 + Math.sin(t * 0.13) * 0.1;

    for (let i = 0; i < count; i++) {
      const p = petals[i];
      p.y -= p.vy * dt;
      p.x += (Math.sin(t * p.swayF + p.phase) * p.swayA + wind) * dt;
      p.rx += p.vrx * dt;
      p.ry += p.vry * dt;
      p.rz += p.vrz * dt;

      const halfH = TAN * (CAM_Z - p.z);
      const halfW = halfH * aspect;
      if (p.y < -halfH - 1 || p.x > halfW + 1.5) spawn(p, false, aspect);

      dummy.position.set(p.x, p.y, p.z);
      dummy.rotation.set(p.rx, p.ry, p.rz);
      dummy.scale.setScalar(p.scale);
      dummy.updateMatrix();
      mesh.current.setMatrixAt(i, dummy.matrix);
    }
    mesh.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={mesh} args={[geometry, undefined, count]} frustumCulled={false}>
      <meshStandardMaterial
        side={DoubleSide}
        roughness={0.7}
        emissive="#f8b4c8"
        emissiveIntensity={0.35}
      />
    </instancedMesh>
  );
}

export default function Petals3D() {
  const [ready, setReady] = useState(false);
  const count = window.innerWidth < 640 ? 28 : 55;

  return (
    <div
      aria-hidden="true"
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 0,
        pointerEvents: 'none',
        opacity: ready ? 1 : 0,
        transition: 'opacity 1.2s ease',
      }}
    >
      <Canvas
        camera={{ position: [0, 0, CAM_Z], fov: FOV }}
        flat
        dpr={[1, 1.5]}
        gl={{ antialias: true, alpha: true, powerPreference: 'low-power' }}
        onCreated={() => setReady(true)}
      >
        <ambientLight intensity={1.6} color="#ffe4ec" />
        <directionalLight position={[4, 8, 6]} intensity={1.6} color="#fff5f8" />
        <PetalField count={count} />
      </Canvas>
    </div>
  );
}
