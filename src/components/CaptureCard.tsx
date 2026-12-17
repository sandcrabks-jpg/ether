import { useState } from 'react';
import type { LogMode, StreamProvider, StreamTrack } from '../data/schema';

interface CaptureCardProps {
  logMode: LogMode;
  streamProvider: StreamProvider;
  nowPlaying: StreamTrack;
  onSyncNext: () => void;
  onToggleLogMode: () => void;
  onSealAuto: (journal: string) => void;
  onSealManual: (data: {
    track: string;
    artist: string;
    album: string;
    year: string;
    journal: string;
  }) => boolean;
}

export function CaptureCard({
  logMode,
  streamProvider,
  nowPlaying,
  onSyncNext,
  onToggleLogMode,
  onSealAuto,
  onSealManual,
}: CaptureCardProps) {
  const [autoJournal, setAutoJournal] = useState('');
  const [track, setTrack] = useState('');
  const [artist, setArtist] = useState('');
  const [album, setAlbum] = useState('');
  const [year, setYear] = useState('');
  const [manualJournal, setManualJournal] = useState('');

  const sourceLabel =
    streamProvider === 'AUTO' ? `${nowPlaying.provider} · AUTO` : streamProvider;

  const handleSeal = () => {
    if (logMode === 'auto') {
      onSealAuto(autoJournal.trim());
      setAutoJournal('');
      return;
    }

    const ok = onSealManual({
      track: track.trim(),
      artist: artist.trim(),
      album: album.trim(),
      year: year.trim(),
      journal: manualJournal.trim(),
    });
    if (ok) {
      setTrack('');
      setArtist('');
      setAlbum('');
      setYear('');
      setManualJournal('');
    }
  };

  return (
    <section className="mt-2 py-8 px-6 ink-wash bg-paperLight/60 border border-hairline">
      {logMode === 'auto' ? (
        <div className="space-y-6">
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono text-[10px] font-medium uppercase tracking-[0.16em] text-vermilion">
              {sourceLabel}
            </span>
            <button
              type="button"
              onClick={onSyncNext}
              className="font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-graphite hover:text-vermilion transition-colors"
            >
              SYNC →
            </button>
          </div>

          <div className="space-y-1.5">
            <h1 className="font-serif text-4xl font-semibold tracking-tight text-ink leading-[1.08]">
              {nowPlaying.track}
            </h1>
            <p className="text-sm text-graphite leading-snug">
              {nowPlaying.album
                ? `${nowPlaying.artist} — ${nowPlaying.album}`
                : nowPlaying.artist}
            </p>
          </div>

          <div className="pt-1">
            <input
              type="text"
              maxLength={240}
              value={autoJournal}
              onChange={(e) => setAutoJournal(e.target.value)}
              placeholder="Add a note for this moment..."
              className="w-full bg-transparent border-b border-hairline focus:border-vermilion py-2 text-sm text-ink placeholder-muted transition-colors"
            />
          </div>
        </div>
      ) : (
        <div className="space-y-5">
          <div className="flex items-center justify-between">
            <span className="font-mono text-[10px] font-medium uppercase tracking-[0.16em] text-vermilion">
              MANUAL ENTRY · OFFLINE
            </span>
          </div>

          <div className="space-y-4">
            <input
              type="text"
              maxLength={100}
              value={track}
              onChange={(e) => setTrack(e.target.value)}
              placeholder="Track title"
              className="w-full bg-transparent border-b border-hairline focus:border-vermilion py-2 font-serif text-xl text-ink placeholder-muted transition-colors"
            />

            <input
              type="text"
              maxLength={100}
              value={artist}
              onChange={(e) => setArtist(e.target.value)}
              placeholder="Artist"
              className="w-full bg-transparent border-b border-hairline focus:border-vermilion py-2 text-sm text-ink placeholder-muted transition-colors"
            />

            <div className="grid grid-cols-3 gap-4">
              <input
                type="text"
                maxLength={100}
                value={album}
                onChange={(e) => setAlbum(e.target.value)}
                placeholder="Album (optional)"
                className="col-span-2 bg-transparent border-b border-hairline focus:border-vermilion py-2 text-sm text-ink placeholder-muted transition-colors"
              />
              <input
                type="text"
                inputMode="numeric"
                maxLength={4}
                value={year}
                onChange={(e) => setYear(e.target.value)}
                placeholder="Year"
                className="bg-transparent border-b border-hairline focus:border-vermilion py-2 font-mono text-sm text-ink placeholder-muted tabular-nums transition-colors"
              />
            </div>

            <input
              type="text"
              maxLength={240}
              value={manualJournal}
              onChange={(e) => setManualJournal(e.target.value)}
              placeholder="Add a note for this moment..."
              className="w-full bg-transparent border-b border-hairline focus:border-vermilion py-2 text-sm text-ink placeholder-muted transition-colors"
            />
          </div>
        </div>
      )}

      <div className="mt-9 space-y-3.5 text-center">
        <button
          type="button"
          onClick={handleSeal}
          className="w-full py-3.5 bg-vermilion text-paperLight font-mono text-[11px] font-medium uppercase tracking-[0.22em] hover:bg-vermilionDark active:scale-[0.99] transition-all"
        >
          SEAL DROP
        </button>

        <button
          type="button"
          onClick={onToggleLogMode}
          className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted hover:text-vermilion transition-colors"
        >
          {logMode === 'auto' ? 'Switch to Manual' : 'Use Automatic Sync'}
        </button>
      </div>
    </section>
  );
}
