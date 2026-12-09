/**
 * Falling petals: 3D when the browser supports it,
 * the original CSS petals otherwise (or with reduced motion on).
 */
import { Component, lazy, Suspense, useState } from 'react';

const Petals3D = lazy(() => import('./Petals3D'));

// l = left position (%), s = size (px), t = fall time (s), d = start offset (s)
const CSS_PETALS = [
  { l: 4, s: 12, t: 17, d: -3 },  { l: 11, s: 16, t: 21, d: -12 },
  { l: 19, s: 11, t: 15, d: -7 }, { l: 27, s: 14, t: 19, d: -16 },
  { l: 35, s: 18, t: 23, d: -5 }, { l: 43, s: 12, t: 16, d: -10 },
  { l: 51, s: 15, t: 20, d: -2 }, { l: 59, s: 11, t: 18, d: -14 },
  { l: 67, s: 17, t: 22, d: -8 }, { l: 74, s: 13, t: 16, d: -18 },
  { l: 82, s: 16, t: 20, d: -4 }, { l: 89, s: 12, t: 17, d: -11 },
  { l: 95, s: 15, t: 21, d: -6 }, { l: 31, s: 10, t: 14, d: -9 },
];

function CssPetals() {
  return (
    <div className="petals" aria-hidden="true">
      {CSS_PETALS.map((p, i) => (
        <span
          key={i}
          className="petal"
          style={{ '--l': p.l, '--s': `${p.s}px`, '--t': `${p.t}s`, '--d': `${p.d}s` }}
        />
      ))}
    </div>
  );
}

function canUse3D() {
  try {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
    const c = document.createElement('canvas');
    return !!(c.getContext('webgl2') || c.getContext('webgl'));
  } catch {
    return false;
  }
}

// If WebGL fails while running, fall back to the CSS petals
class Fallback extends Component {
  constructor(props) {
    super(props);
    this.state = { failed: false };
  }
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? <CssPetals /> : this.props.children;
  }
}

export function Petals() {
  const [use3D] = useState(canUse3D);
  if (!use3D) return <CssPetals />;
  return (
    <Fallback>
      <Suspense fallback={null}>
        <Petals3D />
      </Suspense>
    </Fallback>
  );
}

export default Petals;
