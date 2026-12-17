import { useEffect, useState } from 'react';
import {
  ERA_BANNER,
  SIM_SITES,
  copyToClipboard,
  formatEraInviteText,
  type EtherCapsule,
  type LocationMode,
  type StreamProvider,
  type ThemeMode,
} from '../data/schema';
import { loadOAuthTokens, saveOAuthTokens } from '../services/streamSync';
import { HankoSealLogo } from './HankoSealLogo';

interface MenuDrawerProps {
  open: boolean;
  theme: ThemeMode;
  mode: LocationMode;
  activeSiteId: string;
  streamProvider: StreamProvider;
  allCapsules: EtherCapsule[];
  onClose: () => void;
  onChangeTheme: (theme: ThemeMode) => void;
  onSelectSimSite: (siteId: string) => void;
  onSelectSimMode: () => void;
  onSelectLiveMode: () => void;
  onChangeProvider: (provider: StreamProvider) => void;
  onImportCode: (raw: string) => string | null;
  onExportAllJson: () => void;
  onResetArchive: () => void;
  onShowToast: (msg: string) => void;
}

const THEME_OPTIONS: Array<{ id: ThemeMode; label: string }> = [
  { id: 'e', label: 'e' },
  { id: 'sumi', label: 'sumi' },
  { id: '00', label: '00' },
];

export function MenuDrawer({
  open,
  theme,
  mode,
  activeSiteId,
  streamProvider,
  allCapsules,
  onClose,
  onChangeTheme,
  onSelectSimSite,
  onSelectSimMode,
  onSelectLiveMode,
  onChangeProvider,
  onImportCode,
  onExportAllJson,
  onResetArchive,
  onShowToast,
}: MenuDrawerProps) {
  const [spotifyToken, setSpotifyToken] = useState('');
  const [appleToken, setAppleToken] = useState('');
  const [importText, setImportText] = useState('');
  const [importError, setImportError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    const saved = loadOAuthTokens();
    setSpotifyToken(saved.spotify);
    setAppleToken(saved.apple);
    setImportError(null);
  }, [open]);

  if (!open) return null;

  const handleCopyInvite = async () => {
    await copyToClipboard(formatEraInviteText());
    onShowToast('INVITE COPIED');
  };

  const handleSaveOAuth = () => {
    const ok = saveOAuthTokens({ spotify: spotifyToken, apple: appleToken });
    onShowToast(ok ? 'TOKENS SAVED' : 'SAVE FAILED');
  };

  const handleImport = () => {
    if (!importText.trim()) return;
    const err = onImportCode(importText);
    if (err) {
      setImportError(err);
    } else {
      setImportError(null);
      setImportText('');
      onClose();
    }
  };

  const activeBtnClass =
    'flex-1 py-2 font-mono text-[10px] font-medium uppercase tracking-[0.12em] bg-vermilion text-paperLight transition-colors';
  const inactiveBtnClass =
    'flex-1 py-2 font-mono text-[10px] font-medium uppercase tracking-[0.12em] text-ink hover:text-vermilion transition-colors';

  return (
    <div className="fixed inset-0 z-40">
      <div
        onClick={onClose}
        className="absolute inset-0 bg-ink/40 backdrop-blur-[2px] transition-opacity"
      />
      <div className="absolute bottom-0 left-0 right-0 max-w-md mx-auto bg-paper border-t border-x border-hairline max-h-[85dvh] flex flex-col">
        <div className="px-6 py-4 border-b border-hairline flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <HankoSealLogo />
            <span className="font-serif text-lg font-semibold tracking-[0.12em] text-ink">
              Menu
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted hover:text-vermilion transition-colors"
          >
            Close
          </button>
        </div>

        <div className="overflow-y-auto px-6 py-6 space-y-8">
          {/* ERA 00 Banner */}
          <div className="p-4 border border-hairline bg-paperLight/70 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-[10px] font-medium uppercase tracking-[0.18em] text-vermilion">
                {ERA_BANNER}
              </span>
              <span className="w-1.5 h-1.5 rounded-full bg-vermilion" />
            </div>
            <button
              type="button"
              onClick={handleCopyInvite}
              className="font-mono text-[10px] font-medium tracking-[0.1em] text-ink hover:text-vermilion transition-colors"
            >
              Copy Era Invite Link →
            </button>
          </div>

          {/* 0. Theme System (e / sumi / 00) */}
          <div className="space-y-3">
            <div className="font-mono text-[10px] font-medium uppercase tracking-[0.16em] text-muted">
              APPEARANCE
            </div>
            <div className="flex border border-hairline divide-x divide-hairline">
              {THEME_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onChangeTheme(opt.id)}
                  className={
                    theme === opt.id
                      ? 'flex-1 py-2 font-mono text-[10px] font-medium tracking-[0.14em] bg-vermilion text-paperLight transition-colors'
                      : 'flex-1 py-2 font-mono text-[10px] font-medium tracking-[0.14em] text-ink hover:text-vermilion transition-colors'
                  }
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* 1. Location Mode Toggle */}
          <div className="space-y-3">
            <div className="font-mono text-[10px] font-medium uppercase tracking-[0.16em] text-muted">
              LOCATION MODE
            </div>
            <div className="flex border border-hairline divide-x divide-hairline">
              <button
                type="button"
                onClick={onSelectSimMode}
                className={mode === 'sim' ? activeBtnClass : inactiveBtnClass}
              >
                Test Pin
              </button>
              <button
                type="button"
                onClick={() => {
                  onSelectLiveMode();
                  onClose();
                }}
                className={mode === 'live' ? activeBtnClass : inactiveBtnClass}
              >
                Live GPS
              </button>
            </div>
            <div className="divide-y divide-hairline border-t border-b border-hairline">
              {Object.values(SIM_SITES).map((site) => {
                const active = mode === 'sim' && activeSiteId === site.id;
                const count = allCapsules.filter((c) => c.siteId === site.id).length;
                return (
                  <button
                    key={site.id}
                    type="button"
                    onClick={() => {
                      onSelectSimSite(site.id);
                      onClose();
                    }}
                    className={`w-full py-3 flex items-center justify-between text-left transition-colors ${
                      active
                        ? 'text-vermilion font-medium'
                        : 'text-graphite hover:text-vermilion'
                    }`}
                  >
                    <span className="text-xs">{site.name}</span>
                    <span className="font-mono text-[10px] text-muted tabular-nums">
                      {active ? '● ' : ''}
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 2. Streaming Source & OAuth API Config */}
          <div className="space-y-3">
            <div className="font-mono text-[10px] font-medium uppercase tracking-[0.16em] text-muted">
              STREAMING OAUTH API
            </div>
            <div className="flex border border-hairline divide-x divide-hairline">
              {(['AUTO', 'SPOTIFY', 'APPLE'] as StreamProvider[]).map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => onChangeProvider(p)}
                  className={streamProvider === p ? activeBtnClass : inactiveBtnClass}
                >
                  {p === 'AUTO' ? 'Auto' : p === 'SPOTIFY' ? 'Spotify' : 'Apple'}
                </button>
              ))}
            </div>
            <div className="pt-2 space-y-3">
              <input
                type="password"
                value={spotifyToken}
                onChange={(e) => setSpotifyToken(e.target.value)}
                placeholder="Spotify OAuth token (optional)"
                className="w-full bg-transparent border-b border-hairline focus:border-vermilion py-1.5 font-mono text-xs text-ink placeholder-muted"
              />
              <input
                type="password"
                value={appleToken}
                onChange={(e) => setAppleToken(e.target.value)}
                placeholder="Apple Music token (optional)"
                className="w-full bg-transparent border-b border-hairline focus:border-vermilion py-1.5 font-mono text-xs text-ink placeholder-muted"
              />
              <button
                type="button"
                onClick={handleSaveOAuth}
                className="font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-graphite hover:text-vermilion transition-colors"
              >
                Save tokens locally
              </button>
            </div>
          </div>

          {/* 3. Import ether Drop Code */}
          <div className="space-y-3">
            <div className="font-mono text-[10px] font-medium uppercase tracking-[0.16em] text-muted">
              IMPORT DROP CODE
            </div>
            <div className="flex gap-3 items-end">
              <input
                type="text"
                value={importText}
                onChange={(e) => setImportText(e.target.value)}
                placeholder="Paste ether: code, #drop= link, Base64, or JSON"
                className="flex-1 bg-transparent border-b border-hairline focus:border-vermilion py-1.5 font-mono text-xs text-ink placeholder-muted"
              />
              <button
                type="button"
                onClick={handleImport}
                className="font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-vermilion hover:text-ink pb-1.5 shrink-0 transition-colors"
              >
                Import
              </button>
            </div>
            {importError && (
              <p className="font-mono text-[10px] text-vermilion">{importError}</p>
            )}
          </div>

          {/* 4. Archive Export & Reset */}
          <div className="space-y-3 pt-4 border-t border-hairline">
            <div className="flex items-center justify-between">
              <button
                type="button"
                onClick={onExportAllJson}
                className="font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-graphite hover:text-vermilion transition-colors"
              >
                Export Archive .JSON
              </button>
              <button
                type="button"
                onClick={onResetArchive}
                className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted hover:text-vermilion transition-colors"
              >
                Reset Seed Data
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
