import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { CaptureCard } from './components/CaptureCard';
import { EtherMap } from './components/EtherMap';
import { HankoSealLogo } from './components/HankoSealLogo';
import { MenuDrawer } from './components/MenuDrawer';
import { ReceiptModal } from './components/ReceiptModal';
import { SnowCanvas } from './components/SnowCanvas';
import { TimelineView } from './components/TimelineView';
import {
  DROP_HASH_PREFIX,
  ERA_LABEL,
  SEED_CAPSULES,
  SIM_QUEUE,
  SIM_SITES,
  STORAGE_KEY,
  THEME_KEY,
  decodeDropCode,
  downloadFile,
  generateId,
  type EtherCapsule,
  type LocationMode,
  type LogMode,
  type StreamProvider,
  type StreamTrack,
  type ThemeMode,
  type ViewMode,
} from './data/schema';
import { syncNowPlaying } from './services/streamSync';

function loadInitialCapsules(): EtherCapsule[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as unknown;
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed as EtherCapsule[];
      }
    }
  } catch {
    // Fall back to seed capsules
  }
  const seeded = SEED_CAPSULES.map((c) => ({ ...c }));
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(seeded));
  } catch {
    // Ignore storage quota errors
  }
  return seeded;
}

function loadInitialTheme(): ThemeMode {
  try {
    const saved = localStorage.getItem(THEME_KEY);
    if (saved === 'e' || saved === 'sumi' || saved === '00') return saved;
    if (saved === 'light') return 'e';
    if (saved === 'dark') return 'sumi';
  } catch {
    // Default to 00
  }
  return '00';
}

export function App() {
  const [theme, setTheme] = useState<ThemeMode>(loadInitialTheme);
  const [mode, setMode] = useState<LocationMode>('sim');
  const [activeSiteId, setActiveSiteId] = useState<string>('pch');
  const [currentLat, setCurrentLat] = useState<number>(SIM_SITES.pch.lat);
  const [currentLng, setCurrentLng] = useState<number>(SIM_SITES.pch.lng);

  const [logMode, setLogMode] = useState<LogMode>('auto');
  const [streamProvider, setStreamProvider] = useState<StreamProvider>('AUTO');
  const [viewMode, setViewMode] = useState<ViewMode>('timeline');
  const [simIndex, setSimIndex] = useState<number>(0);
  const [nowPlaying, setNowPlaying] = useState<StreamTrack>(SIM_QUEUE[0]);

  const [capsules, setCapsules] = useState<EtherCapsule[]>(loadInitialCapsules);
  const [activeReceipt, setActiveReceipt] = useState<EtherCapsule | null>(null);
  const [menuOpen, setMenuOpen] = useState<boolean>(false);

  const [toastMsg, setToastMsg] = useState<string>('SEALED');
  const [toastVisible, setToastVisible] = useState<boolean>(false);
  const toastTimerRef = useRef<number | null>(null);
  const gpsWatchIdRef = useRef<number | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
    setToastVisible(true);
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastVisible(false);
    }, 1800);
  }, []);

  // Apply theme class (e = root, sumi = .dark, 00 = .solstice) and persist
  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('dark', theme === 'sumi');
    root.classList.toggle('solstice', theme === '00');
    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch {
      // Ignore
    }
  }, [theme]);

  // Persist capsules
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(capsules));
    } catch {
      // Ignore
    }
  }, [capsules]);

  // Handle #drop=<base64> auto-import & open on initial load and hashchange
  useEffect(() => {
    const consumeHashDrop = () => {
      const hash = window.location.hash;
      if (!hash.startsWith(DROP_HASH_PREFIX)) return;
      try {
        const imported = decodeDropCode(hash, 'live');
        setCapsules((prev) => {
          const exists = prev.some((c) => c.id === imported.id);
          return exists ? prev : [imported, ...prev];
        });
        setActiveReceipt(imported);
        showToast('DROP OPENED');
        window.history.replaceState(
          null,
          '',
          window.location.pathname + window.location.search
        );
      } catch {
        showToast('INVALID LINK');
      }
    };

    consumeHashDrop();
    window.addEventListener('hashchange', consumeHashDrop);
    return () => window.removeEventListener('hashchange', consumeHashDrop);
  }, [showToast]);

  // Sync Now Playing when provider or queue index changes
  useEffect(() => {
    let cancelled = false;
    syncNowPlaying(streamProvider, simIndex).then((track) => {
      if (!cancelled) setNowPlaying(track);
    });
    return () => {
      cancelled = true;
    };
  }, [streamProvider, simIndex]);

  const stopGps = useCallback(() => {
    if (gpsWatchIdRef.current !== null && navigator.geolocation) {
      navigator.geolocation.clearWatch(gpsWatchIdRef.current);
      gpsWatchIdRef.current = null;
    }
  }, []);

  const startGps = useCallback(() => {
    if (!navigator.geolocation) {
      showToast('GPS UNAVAILABLE');
      return;
    }
    stopGps();
    setMode('live');
    gpsWatchIdRef.current = navigator.geolocation.watchPosition(
      (pos) => {
        setCurrentLat(pos.coords.latitude);
        setCurrentLng(pos.coords.longitude);
      },
      () => {
        showToast('GPS DENIED · USING SIM');
        stopGps();
        setMode('sim');
      },
      { enableHighAccuracy: true, maximumAge: 10000, timeout: 10000 }
    );
  }, [showToast, stopGps]);

  useEffect(() => stopGps, [stopGps]);

  // Escape closes open sheet/modal
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      if (activeReceipt) {
        setActiveReceipt(null);
      } else if (menuOpen) {
        setMenuOpen(false);
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [activeReceipt, menuOpen]);

  const activeCapsules = useMemo(() => {
    const sorted = [...capsules].sort(
      (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
    );
    if (mode === 'sim') {
      return sorted.filter((c) => c.siteId === activeSiteId);
    }
    return sorted;
  }, [capsules, mode, activeSiteId]);

  const locationName =
    mode === 'live'
      ? 'Current Coordinates'
      : SIM_SITES[activeSiteId]?.name || 'Custom Test Pin';

  const handleToggleTopMode = () => {
    if (mode === 'sim') {
      startGps();
      return;
    }
    stopGps();
    setMode('sim');
    const site = SIM_SITES[activeSiteId];
    if (site) {
      setCurrentLat(site.lat);
      setCurrentLng(site.lng);
    }
  };

  const handleSelectSimSite = (siteId: string) => {
    stopGps();
    setMode('sim');
    setActiveSiteId(siteId);
    const site = SIM_SITES[siteId];
    if (site) {
      setCurrentLat(site.lat);
      setCurrentLng(site.lng);
    }
  };

  const handleMoveTestPin = useCallback(
    (lat: number, lng: number) => {
      setActiveSiteId('custom');
      setCurrentLat(lat);
      setCurrentLng(lng);
      showToast('PIN MOVED');
    },
    [showToast]
  );

  const handleSealAuto = (journal: string) => {
    const source =
      streamProvider === 'AUTO' ? nowPlaying.provider : streamProvider;
    const cap: EtherCapsule = {
      schema: 'ether.v1',
      id: generateId(),
      siteId: mode === 'sim' ? activeSiteId : 'live',
      lat: Number(currentLat.toFixed(6)),
      lng: Number(currentLng.toFixed(6)),
      timestamp: new Date().toISOString(),
      track: nowPlaying.track,
      artist: nowPlaying.artist,
      album: nowPlaying.album,
      year: nowPlaying.year,
      catalog: nowPlaying.catalog,
      source,
      journal,
    };
    setCapsules((prev) => [cap, ...prev]);
    showToast('SEALED');
  };

  const handleSealManual = (data: {
    track: string;
    artist: string;
    album: string;
    year: string;
    journal: string;
  }) => {
    if (!data.track || !data.artist) {
      showToast('TRACK & ARTIST REQUIRED');
      return false;
    }
    const cap: EtherCapsule = {
      schema: 'ether.v1',
      id: generateId(),
      siteId: mode === 'sim' ? activeSiteId : 'live',
      lat: Number(currentLat.toFixed(6)),
      lng: Number(currentLng.toFixed(6)),
      timestamp: new Date().toISOString(),
      track: data.track,
      artist: data.artist,
      album: data.album,
      year: data.year,
      catalog: '',
      source: navigator.onLine ? 'MANUAL' : 'OFFLINE',
      journal: data.journal,
    };
    setCapsules((prev) => [cap, ...prev]);
    showToast('SEALED');
    return true;
  };

  const handleImportCode = (raw: string): string | null => {
    try {
      const cap = decodeDropCode(raw, mode === 'sim' ? activeSiteId : 'live');
      setCapsules((prev) => [cap, ...prev]);
      showToast('IMPORTED');
      return null;
    } catch {
      return 'Invalid ether drop code.';
    }
  };

  const handleExportAllJson = () => {
    downloadFile(
      'ether-archive.json',
      JSON.stringify(capsules, null, 2),
      'application/json'
    );
    showToast('EXPORTED .JSON');
  };

  const handleResetArchive = () => {
    setCapsules(SEED_CAPSULES.map((c) => ({ ...c })));
    showToast('RESET COMPLETE');
  };

  return (
    <>
      {/* WHISPER-SUBTLE FALLING SNOW (ACTIVE ONLY IN THEME 00) */}
      <SnowCanvas active={theme === '00'} />

      {/* PROCEDURAL ARCHIVAL PAPER GRAIN */}
      <div className="paper-grain" aria-hidden="true" />

      {/* MAIN APP CONTAINER */}
      <div className="w-full max-w-md min-h-[100dvh] flex flex-col px-6 pb-16">
        {/* ZONE 1: COMPACT TOP BAR */}
        <header className="sticky top-0 z-20 bg-paper/90 backdrop-blur-sm py-5 border-b border-hairline flex items-center justify-between">
          <div className="flex items-center gap-2.5 min-w-0">
            <HankoSealLogo />
            <span className="font-serif text-2xl font-semibold tracking-[0.14em] text-ink lowercase leading-none">
              ether
            </span>
            <span className="font-mono text-[9.5px] font-medium tracking-[0.14em] text-vermilion border border-vermilion/40 px-1.5 py-0.5 leading-none">
              {ERA_LABEL}
            </span>
          </div>

          <div className="flex items-center gap-4 shrink-0">
            <button
              type="button"
              onClick={handleToggleTopMode}
              className="flex items-center gap-2 font-mono text-[10px] font-medium tracking-[0.12em] text-graphite hover:text-vermilion transition-colors"
              aria-label="Toggle GPS or Simulator mode"
            >
              <span
                className={`w-1.5 h-1.5 rounded-full bg-vermilion ${
                  mode === 'live' ? 'pulse-dot' : ''
                }`}
              />
              <span>{mode === 'sim' ? 'SIM' : 'LIVE GPS'}</span>
            </button>

            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              className="w-8 h-8 rounded-full border border-hairline hover:border-vermilion/50 flex items-center justify-center text-ink hover:text-vermilion transition-colors"
              aria-label="Open menu"
            >
              <svg
                width="14"
                height="14"
                viewBox="0 0 18 18"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.35"
              >
                <line x1="2" y1="5" x2="16" y2="5" />
                <line x1="2" y1="9" x2="16" y2="9" />
                <line x1="2" y1="13" x2="16" y2="13" />
              </svg>
            </button>
          </div>
        </header>

        {/* Quiet Location Context Line */}
        <div className="pt-7 pb-3 flex items-baseline justify-between gap-3">
          <span className="text-xs font-medium text-ink/90 truncate">
            {locationName}
          </span>
          <span className="font-mono text-[10px] text-muted tabular-nums shrink-0">
            {currentLat.toFixed(4)}, {currentLng.toFixed(4)}
          </span>
        </div>

        {/* ZONE 2: CENTRAL "NOW PLAYING" CAPTURE CARD */}
        <CaptureCard
          logMode={logMode}
          streamProvider={streamProvider}
          nowPlaying={nowPlaying}
          onSyncNext={() => setSimIndex((i) => (i + 1) % SIM_QUEUE.length)}
          onToggleLogMode={() =>
            setLogMode((m) => (m === 'auto' ? 'manual' : 'auto'))
          }
          onSealAuto={handleSealAuto}
          onSealManual={handleSealManual}
        />

        {/* ZONE 3: MINIMALIST "ETHER" TIMELINE & INTERACTIVE MAPLIBRE MAP */}
        <section className="mt-12 flex-1 flex flex-col">
          <div className="pb-3 border-b border-hairline flex items-baseline justify-between gap-3">
            <div className="flex items-center gap-4">
              <button
                type="button"
                onClick={() => setViewMode('timeline')}
                className={`font-mono text-[10px] font-medium uppercase tracking-[0.22em] transition-colors ${
                  viewMode === 'timeline'
                    ? 'text-vermilion'
                    : 'text-muted hover:text-ink'
                }`}
              >
                TIMELINE
              </button>
              <span className="text-hairline select-none">/</span>
              <button
                type="button"
                onClick={() => setViewMode('map')}
                className={`font-mono text-[10px] font-medium uppercase tracking-[0.22em] transition-colors ${
                  viewMode === 'map'
                    ? 'text-vermilion'
                    : 'text-muted hover:text-ink'
                }`}
              >
                MAP
              </button>
            </div>
            <span className="font-mono text-[10px] text-muted tabular-nums">
              {activeCapsules.length}{' '}
              {activeCapsules.length === 1 ? 'LAYER' : 'LAYERS'}
            </span>
          </div>

          {viewMode === 'timeline' && (
            <TimelineView
              capsules={activeCapsules}
              mode={mode}
              currentLat={currentLat}
              currentLng={currentLng}
              onSelectCapsule={setActiveReceipt}
            />
          )}

          <div className={viewMode === 'map' ? 'block' : 'hidden'}>
            <EtherMap
              capsules={capsules}
              currentLat={currentLat}
              currentLng={currentLng}
              mode={mode}
              theme={theme}
              visible={viewMode === 'map'}
              onMoveTestPin={handleMoveTestPin}
              onSelectCapsule={setActiveReceipt}
            />
          </div>
        </section>
      </div>

      {/* DRAWER: SECONDARY TOOLS MENU */}
      <MenuDrawer
        open={menuOpen}
        theme={theme}
        mode={mode}
        activeSiteId={activeSiteId}
        streamProvider={streamProvider}
        allCapsules={capsules}
        onClose={() => setMenuOpen(false)}
        onChangeTheme={setTheme}
        onSelectSimSite={handleSelectSimSite}
        onSelectSimMode={() => {
          stopGps();
          setMode('sim');
          const site = SIM_SITES[activeSiteId];
          if (site) {
            setCurrentLat(site.lat);
            setCurrentLng(site.lng);
          }
        }}
        onSelectLiveMode={startGps}
        onChangeProvider={setStreamProvider}
        onImportCode={handleImportCode}
        onExportAllJson={handleExportAllJson}
        onResetArchive={handleResetArchive}
        onShowToast={showToast}
      />

      {/* MODAL: RECEIPT DETAIL & ONE-TAP EXPORT */}
      <ReceiptModal
        capsule={activeReceipt}
        onClose={() => setActiveReceipt(null)}
        onShowToast={showToast}
      />

      {/* CIRCULAR HANKO-SEAL TOAST NOTIFICATION */}
      <div
        style={{ backgroundColor: 'var(--c-paper)' }}
        className={`fixed left-1/2 -translate-x-1/2 z-[65] pointer-events-none transition-opacity duration-300 hanko-seal px-4 py-1.5 font-mono text-[10px] font-medium uppercase tracking-[0.2em] ${
          activeReceipt || menuOpen ? 'top-6' : 'bottom-6'
        } ${toastVisible ? 'opacity-100' : 'opacity-0'}`}
      >
        {toastMsg}
      </div>
    </>
  );
}

export default App;
