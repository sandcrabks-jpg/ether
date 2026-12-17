import {
  distanceMeters,
  formatDistance,
  type EtherCapsule,
  type LocationMode,
} from '../data/schema';

interface TimelineViewProps {
  capsules: EtherCapsule[];
  mode: LocationMode;
  currentLat: number;
  currentLng: number;
  onSelectCapsule: (capsule: EtherCapsule) => void;
}

export function TimelineView({
  capsules,
  mode,
  currentLat,
  currentLng,
  onSelectCapsule,
}: TimelineViewProps) {
  if (capsules.length === 0) {
    return (
      <div className="py-12 text-center font-serif italic text-base text-muted">
        No drops sealed at this location yet.
      </div>
    );
  }

  return (
    <div className="divide-y divide-hairline">
      {capsules.map((cap, idx) => {
        const year = cap.timestamp.slice(0, 4);
        const dist = distanceMeters(currentLat, currentLng, cap.lat, cap.lng);
        const depthLabel = mode === 'sim' ? `L${capsules.length - idx}` : formatDistance(dist);

        return (
          <button
            key={cap.id}
            type="button"
            onClick={() => onSelectCapsule(cap)}
            className="w-full py-4 flex items-baseline justify-between gap-4 text-left hover:bg-hankoWash -mx-2 px-2 transition-colors"
          >
            <div className="flex items-baseline gap-4 min-w-0">
              <span className="font-serif text-base font-semibold text-vermilion tabular-nums shrink-0">
                {year}
              </span>
              <div className="min-w-0 truncate">
                <span className="font-serif text-lg font-medium text-ink">
                  {cap.track}
                </span>
                <span className="text-xs text-muted"> — {cap.artist}</span>
              </div>
            </div>
            <span className="font-mono text-[10px] text-muted tabular-nums shrink-0">
              {depthLabel}
            </span>
          </button>
        );
      })}
    </div>
  );
}
