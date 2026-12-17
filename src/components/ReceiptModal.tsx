import {
  copyToClipboard,
  downloadFile,
  encodeDropCode,
  encodeDropUrl,
  formatMarkdown,
  formatSlip,
  type EtherCapsule,
} from '../data/schema';
import { HankoSealLogo } from './HankoSealLogo';

interface ReceiptModalProps {
  capsule: EtherCapsule | null;
  onClose: () => void;
  onShowToast: (msg: string) => void;
}

export function ReceiptModal({ capsule, onClose, onShowToast }: ReceiptModalProps) {
  if (!capsule) return null;

  const datePretty = `${capsule.timestamp.replace('T', ' ').slice(0, 16)} UTC`;

  const handleCopyLink = async () => {
    await copyToClipboard(encodeDropUrl(capsule));
    onShowToast('LINK COPIED');
  };

  const handleCopySlip = async () => {
    await copyToClipboard(formatSlip(capsule));
    onShowToast('SLIP COPIED');
  };

  const handleShareCode = async () => {
    await copyToClipboard(encodeDropCode(capsule));
    onShowToast('CODE COPIED');
  };

  const handleExportJson = () => {
    downloadFile(
      `ether-drop-${capsule.id.toLowerCase()}.json`,
      JSON.stringify(capsule, null, 2),
      'application/json'
    );
    onShowToast('SAVED .JSON');
  };

  const handleExportMd = () => {
    downloadFile(
      `ether-drop-${capsule.id.toLowerCase()}.md`,
      formatMarkdown(capsule),
      'text/markdown'
    );
    onShowToast('SAVED .MD');
  };

  return (
    <div className="fixed inset-0 z-50">
      <div
        onClick={onClose}
        className="absolute inset-0 bg-ink/45 backdrop-blur-[2px] transition-opacity"
      />
      <div className="absolute bottom-0 left-0 right-0 max-w-md mx-auto bg-paper border-t border-x border-hairline max-h-[88dvh] flex flex-col">
        <div className="px-6 py-4 border-b border-hairline flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <HankoSealLogo />
            <span className="font-mono text-[10px] font-medium tracking-[0.16em] text-vermilion">
              {capsule.id}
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

        <div className="flex-1 overflow-y-auto px-6 py-7 space-y-6">
          <div className="space-y-1.5">
            <h3 className="font-serif text-3xl font-semibold text-ink leading-snug">
              {capsule.track}
            </h3>
            <p className="text-sm text-graphite">
              {capsule.artist}
              {capsule.album ? ` — ${capsule.album}` : ''}
              {capsule.year ? ` (${capsule.year})` : ''}
            </p>
          </div>

          {capsule.journal && (
            <div className="pt-5 border-t border-hairline">
              <p className="font-serif italic text-lg text-ink/90 leading-relaxed whitespace-pre-wrap">
                {capsule.journal}
              </p>
            </div>
          )}

          <div className="pt-5 border-t border-hairline space-y-3 font-mono text-[11px] tabular-nums">
            <div className="flex justify-between gap-4">
              <span className="text-muted">TIMESTAMP</span>
              <span className="text-ink">{datePretty}</span>
            </div>
            <div className="flex justify-between gap-4">
              <span className="text-muted">COORDS</span>
              <span className="text-ink">
                {capsule.lat.toFixed(6)}, {capsule.lng.toFixed(6)}
              </span>
            </div>
            <div className="flex justify-between gap-4">
              <span className="text-muted">SOURCE</span>
              <span className="text-vermilion font-medium">
                {capsule.source || 'ARCHIVED'}
              </span>
            </div>
            {capsule.catalog && (
              <div className="flex justify-between gap-4">
                <span className="text-muted">ISRC / CAT</span>
                <span className="text-ink">{capsule.catalog}</span>
              </div>
            )}
          </div>
        </div>

        <div className="px-6 py-4 border-t border-hairline grid grid-cols-5 gap-1 bg-paper">
          <button
            type="button"
            onClick={handleCopyLink}
            className="py-2 font-mono text-[10px] font-medium uppercase tracking-[0.08em] text-vermilion hover:text-ink transition-colors"
          >
            Link
          </button>
          <button
            type="button"
            onClick={handleCopySlip}
            className="py-2 font-mono text-[10px] font-medium uppercase tracking-[0.08em] text-graphite hover:text-vermilion transition-colors"
          >
            Slip
          </button>
          <button
            type="button"
            onClick={handleShareCode}
            className="py-2 font-mono text-[10px] font-medium uppercase tracking-[0.08em] text-graphite hover:text-vermilion transition-colors"
          >
            Code
          </button>
          <button
            type="button"
            onClick={handleExportJson}
            className="py-2 font-mono text-[10px] font-medium uppercase tracking-[0.08em] text-graphite hover:text-vermilion transition-colors"
          >
            .JSON
          </button>
          <button
            type="button"
            onClick={handleExportMd}
            className="py-2 font-mono text-[10px] font-medium uppercase tracking-[0.08em] text-graphite hover:text-vermilion transition-colors"
          >
            .MD
          </button>
        </div>
      </div>
    </div>
  );
}
