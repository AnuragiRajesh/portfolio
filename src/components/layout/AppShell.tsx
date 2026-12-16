import { useCallback, useEffect, useRef, useState, type ComponentType } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { apps, getAppByPath, type AppId } from '../../data/portfolio';
import { useSound } from '../../context/SoundContext';
import { scrollToApp, sectionIdForApp } from '../../lib/sections';
import { TopBar } from './TopBar';
import { MobileDock } from './MobileDock';
import { MobileMenu } from './MobileMenu';
import { CursorSpotlight } from './CursorSpotlight';
import { ScrollBackground } from './ScrollBackground';
import { Footer } from './Footer';
import { CommandPalette } from '../CommandPalette';
import { MatrixOverlay } from './MatrixOverlay';
import { RecruiterMode } from '../RecruiterMode';
import WorkspacePage from '../../pages/WorkspacePage';
import ProjectLabPage from '../../pages/ProjectLabPage';
import CareerPage from '../../pages/CareerPage';
import ArsenalPage from '../../pages/ArsenalPage';
import ExperimentsPage from '../../pages/ExperimentsPage';
import ConnectPage from '../../pages/ConnectPage';
import { updatePageSeo } from '../../lib/seo';

const KONAMI = [
  'ArrowUp',
  'ArrowUp',
  'ArrowDown',
  'ArrowDown',
  'ArrowLeft',
  'ArrowRight',
  'ArrowLeft',
  'ArrowRight',
  'b',
  'a',
];

const PAGE_BY_ID: Record<AppId, ComponentType> = {
  workspace: WorkspacePage,
  projects: ProjectLabPage,
  career: CareerPage,
  arsenal: ArsenalPage,
  experiments: ExperimentsPage,
  connect: ConnectPage,
};

function isTypingTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target.isContentEditable;
}

function isKnownPath(pathname: string): boolean {
  return apps.some((app) =>
    app.path === '/' ? pathname === '/' : pathname === app.path || pathname.startsWith(`${app.path}/`),
  );
}

export function AppShell() {
  const location = useLocation();
  const navigate = useNavigate();
  const { play } = useSound();
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [recruiterOpen, setRecruiterOpen] = useState(false);
  const [matrixOpen, setMatrixOpen] = useState(false);
  const [beamKey, setBeamKey] = useState(0);
  const [activeId, setActiveId] = useState<AppId>(() => getAppByPath(location.pathname).id);
  const mainRef = useRef<HTMLElement>(null);
  const firstRenderRef = useRef(true);
  const lastAppRef = useRef<AppId | null>(null);
  const konamiRef = useRef<string[]>([]);

  const closePalette = useCallback(() => setPaletteOpen(false), []);
  const closeMenu = useCallback(() => setMenuOpen(false), []);
  const closeRecruiter = useCallback(() => setRecruiterOpen(false), []);
  const closeMatrix = useCallback(() => setMatrixOpen(false), []);

  const openRecruiter = useCallback(() => {
    setPaletteOpen(false);
    setMenuOpen(false);
    setRecruiterOpen(true);
  }, []);

  // On route change: jump to the matching app section, flash the beam, and set the title.
  useEffect(() => {
    if (!isKnownPath(location.pathname)) {
      navigate('/', { replace: true });
      return;
    }

    const app = getAppByPath(location.pathname);
    if (lastAppRef.current === app.id) {
      return;
    }

    const initial = firstRenderRef.current;
    firstRenderRef.current = false;
    lastAppRef.current = app.id;
    setActiveId(app.id);
    setBeamKey((key) => key + 1);
    setMenuOpen(false);
    updatePageSeo(app);

    const jump = () => scrollToApp(app.id, false);
    const frame = requestAnimationFrame(() => {
      jump();
      if (initial && app.id !== 'workspace') {
        window.setTimeout(jump, 260);
      }
    });

    let focusTimer = 0;
    if (!initial) {
      focusTimer = window.setTimeout(() => {
        if (document.querySelector('[role="dialog"][aria-modal="true"]')) return;
        mainRef.current?.focus({ preventScroll: true });
      }, 420);
    }

    return () => {
      cancelAnimationFrame(frame);
      window.clearTimeout(focusTimer);
    };
  }, [location.pathname, navigate]);

  // Scroll spy: keep the active tab in sync while the visitor scrolls the whole page.
  useEffect(() => {
    let frame = 0;
    const track = () => {
      frame = 0;
      const marker = Math.min(window.innerHeight * 0.35, 220);
      let current: AppId = apps[0].id;
      for (const app of apps) {
        const el = document.getElementById(sectionIdForApp(app.id));
        if (el && el.getBoundingClientRect().top <= marker) current = app.id;
      }
      const doc = document.documentElement;
      if (window.scrollY > 0 && window.innerHeight + window.scrollY >= doc.scrollHeight - 4) {
        current = apps[apps.length - 1].id;
      }
      setActiveId((prev) => (prev === current ? prev : current));
    };
    const request = () => {
      if (!frame) frame = requestAnimationFrame(track);
    };
    window.addEventListener('scroll', request, { passive: true });
    window.addEventListener('resize', request);
    request();
    return () => {
      if (frame) cancelAnimationFrame(frame);
      window.removeEventListener('scroll', request);
      window.removeEventListener('resize', request);
    };
  }, []);

  // Global keyboard shortcuts and easter eggs.
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const mod = event.metaKey || event.ctrlKey;
      const key = event.key.toLowerCase();

      if (mod && key === 'k') {
        event.preventDefault();
        setMenuOpen(false);
        setPaletteOpen((open) => !open);
        return;
      }

      if (event.key === 'Escape') {
        setPaletteOpen(false);
        setMenuOpen(false);
        return;
      }

      if (event.key === '/' && !isTypingTarget(event.target) && !mod) {
        const dialogOpen =
          document.querySelector('[role="dialog"][aria-modal="true"]') !== null;
        if (!dialogOpen) {
          event.preventDefault();
          setMenuOpen(false);
          setPaletteOpen(true);
        }
        return;
      }

      if (!isTypingTarget(event.target)) {
        const normalized = event.key.length === 1 ? event.key.toLowerCase() : event.key;
        const next = [...konamiRef.current, normalized].slice(-KONAMI.length);
        konamiRef.current = next;
        if (KONAMI.every((item, index) => item === next[index])) {
          konamiRef.current = [];
          setPaletteOpen(false);
          setMenuOpen(false);
          setRecruiterOpen(true);
          play('success');
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [play]);

  // Events fired by the playground terminal and logo.
  useEffect(() => {
    const onRecruiter = () => openRecruiter();
    const onMatrix = () => setMatrixOpen(true);
    const onPalette = () => setPaletteOpen(true);
    window.addEventListener('ra:recruiter', onRecruiter);
    window.addEventListener('ra:matrix', onMatrix);
    window.addEventListener('ra:palette', onPalette);
    return () => {
      window.removeEventListener('ra:recruiter', onRecruiter);
      window.removeEventListener('ra:matrix', onMatrix);
      window.removeEventListener('ra:palette', onPalette);
    };
  }, [openRecruiter]);

  return (
    <div className="relative min-h-screen">
      <a
        href="#main-content"
        className="skip-link"
        onClick={(event) => {
          event.preventDefault();
          mainRef.current?.focus();
          mainRef.current?.scrollIntoView({ block: 'start' });
        }}
      >
        Skip to main content
      </a>

      <ScrollBackground />
      <div className="os-grid pointer-events-none fixed inset-0 z-0" aria-hidden="true" />
      <CursorSpotlight />

      <TopBar
        activeId={activeId}
        onOpenPalette={() => {
          setMenuOpen(false);
          setPaletteOpen(true);
        }}
        onOpenMenu={() => {
          setPaletteOpen(false);
          setMenuOpen(true);
        }}
      />

      <div
        key={beamKey}
        className="route-beam pointer-events-none fixed inset-x-0 top-16 z-[45] h-px overflow-hidden"
        aria-hidden="true"
      />

      <main
        id="main-content"
        ref={mainRef}
        tabIndex={-1}
        style={{ outline: 'none' }}
        className="relative z-10 overflow-x-clip pt-16"
      >
        {apps.map((app, index) => {
          const Page = PAGE_BY_ID[app.id];
          return (
            <section
              key={app.id}
              id={sectionIdForApp(app.id)}
              data-app-section={app.id}
              aria-label={app.label}
              className={
                index === 0
                  ? 'scroll-mt-16'
                  : 'scroll-mt-16 border-t border-white/[0.055]'
              }
            >
              <Page />
            </section>
          );
        })}
        <Footer />
      </main>

      <MobileDock activeId={activeId} />

      <MobileMenu
        open={menuOpen}
        activeId={activeId}
        onClose={closeMenu}
        onOpenPalette={() => setPaletteOpen(true)}
      />
      <CommandPalette
        open={paletteOpen}
        onClose={closePalette}
        onOpenRecruiter={openRecruiter}
      />
      <RecruiterMode open={recruiterOpen} onClose={closeRecruiter} />
      <MatrixOverlay open={matrixOpen} onClose={closeMatrix} />
    </div>
  );
}
