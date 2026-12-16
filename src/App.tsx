import { useCallback, useMemo, useState } from 'react';
import { HashRouter } from 'react-router-dom';
import { AnimatePresence, MotionConfig } from 'motion/react';
import { SoundProvider } from './context/SoundContext';
import { ToastProvider } from './context/ToastContext';
import { BootScreen } from './components/BootScreen';
import { AppShell } from './components/layout/AppShell';
import { prefersReducedMotion } from './lib/utils';

const BOOT_KEY = 'ra-os-booted';

function Experience() {
  const shouldBoot = useMemo(() => {
    if (prefersReducedMotion()) return false;
    try {
      return window.sessionStorage.getItem(BOOT_KEY) !== '1';
    } catch {
      return true;
    }
  }, []);
  const [booting, setBooting] = useState(shouldBoot);

  const finishBoot = useCallback(() => {
    try {
      window.sessionStorage.setItem(BOOT_KEY, '1');
    } catch {
      // Ignore storage errors.
    }
    setBooting(false);
  }, []);

  return (
    <AnimatePresence mode="wait">
      {booting ? (
        <BootScreen key="boot" onDone={finishBoot} />
      ) : (
        <div key="shell">
          <AppShell />
        </div>
      )}
    </AnimatePresence>
  );
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <HashRouter>
        <SoundProvider>
          <ToastProvider>
            <Experience />
          </ToastProvider>
        </SoundProvider>
      </HashRouter>
    </MotionConfig>
  );
}
