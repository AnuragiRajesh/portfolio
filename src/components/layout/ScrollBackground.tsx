import {
  Component,
  Suspense,
  lazy,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { useLocation } from 'react-router-dom';
import { clamp, prefersReducedMotion } from '../../lib/utils';
import Flow2D from '../../features/Flow2D';

const ScrollScene = lazy(() => import('../../features/ScrollScene'));

function supportsWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas');
    return Boolean(canvas.getContext('webgl2') || canvas.getContext('webgl'));
  } catch {
    return false;
  }
}

function computeMode(): 'scene' | 'flow' {
  if (prefersReducedMotion() || window.innerWidth < 900 || !supportsWebGL()) {
    return 'flow';
  }
  return 'scene';
}

class SceneErrorBoundary extends Component<
  { fallback: ReactNode; children: ReactNode },
  { failed: boolean }
> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

/**
 * Fixed background behind the whole app.
 * Scroll progress moves the camera along the 3D curve, or the dot on the 2D line.
 */
export function ScrollBackground() {
  const { pathname } = useLocation();
  const progress = useRef(0);
  const [mode, setMode] = useState<'scene' | 'flow'>(() => computeMode());

  // Track scroll progress for the current page.
  useEffect(() => {
    const update = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      progress.current = max > 0 ? clamp(window.scrollY / max, 0, 1) : 0;
    };
    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    const observer = new ResizeObserver(update);
    observer.observe(document.body);
    const timers = [window.setTimeout(update, 200), window.setTimeout(update, 650)];
    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
      observer.disconnect();
      timers.forEach(window.clearTimeout);
    };
  }, [pathname]);

  // Switch between the 3D scene and the light 2D line.
  useEffect(() => {
    const update = () => setMode(computeMode());
    update();
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    motionQuery.addEventListener('change', update);
    window.addEventListener('resize', update);
    return () => {
      motionQuery.removeEventListener('change', update);
      window.removeEventListener('resize', update);
    };
  }, []);

  const fallback = <Flow2D progress={progress} />;

  return (
    <div
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
      aria-hidden="true"
    >
      {mode === 'scene' ? (
        <SceneErrorBoundary fallback={fallback}>
          <Suspense fallback={null}>
            <ScrollScene progress={progress} />
          </Suspense>
        </SceneErrorBoundary>
      ) : (
        fallback
      )}
    </div>
  );
}
