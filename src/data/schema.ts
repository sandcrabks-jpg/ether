export type ThemeMode = 'e' | 'sumi' | '00';
export type LocationMode = 'sim' | 'live';
export type LogMode = 'auto' | 'manual';
export type StreamProvider = 'AUTO' | 'SPOTIFY' | 'APPLE';
export type ViewMode = 'timeline' | 'map';

export interface EtherCapsule {
  schema: 'ether.v1';
  id: string;
  siteId: string;
  lat: number;
  lng: number;
  timestamp: string;
  track: string;
  artist: string;
  album: string;
  year: string;
  catalog: string;
  source: string;
  journal: string;
}

export interface SimSite {
  id: string;
  name: string;
  lat: number;
  lng: number;
}

export interface StreamTrack {
  track: string;
  artist: string;
  album: string;
  year: string;
  catalog: string;
  provider: 'SPOTIFY' | 'APPLE';
}

export const STORAGE_KEY = 'ether_archive_v1';
export const THEME_KEY = 'ether_theme_v1';
export const DROP_CODE_PREFIX = 'ether:';
export const DROP_HASH_PREFIX = '#drop=';
export const ERA_LABEL = 'E00';
export const ERA_BANNER = 'ERA 00 — ENDS JAN 15';

export const SIM_QUEUE: StreamTrack[] = [
  {
    track: 'Lovesick',
    artist: 'Dijon',
    album: 'Absolutely',
    year: '2021',
    catalog: 'USWB12103412',
    provider: 'SPOTIFY',
  },
  {
    track: 'Naima',
    artist: 'John Coltrane',
    album: 'Giant Steps',
    year: '1960',
    catalog: 'USAT20001234',
    provider: 'APPLE',
  },
  {
    track: 'Breathe in the Deep',
    artist: 'Nujabes',
    album: 'Modal Soul',
    year: '2005',
    catalog: 'JPHPC0500081',
    provider: 'SPOTIFY',
  },
  {
    track: 'Teardrop',
    artist: 'Massive Attack',
    album: 'Mezzanine',
    year: '1998',
    catalog: 'GBUM79801412',
    provider: 'APPLE',
  },
];

export const SIM_SITES: Record<string, SimSite> = {
  pch: {
    id: 'pch',
    name: 'Pacific Coast Highway Overlook',
    lat: 32.7757,
    lng: -117.0719,
  },
  zura: {
    id: 'zura',
    name: 'Zura Hall Courtyard',
    lat: 32.7745,
    lng: -117.0692,
  },
  oldtown: {
    id: 'oldtown',
    name: 'Old Town Transit Stop',
    lat: 32.7553,
    lng: -117.1995,
  },
  pier: {
    id: 'pier',
    name: 'Ocean Pier Railing',
    lat: 32.7478,
    lng: -117.2512,
  },
};

// Pre-Seeded Historical Layers (strictly zero weather or ambient light hex fields)
export const SEED_CAPSULES: EtherCapsule[] = [
  {
    schema: 'ether.v1',
    id: 'ETH-2026-8F4A2C',
    siteId: 'pch',
    lat: 32.7757,
    lng: -117.0719,
    timestamp: '2026-12-17T22:14:00.000Z',
    track: 'Lovesick',
    artist: 'Dijon',
    album: 'Absolutely',
    year: '2021',
    catalog: 'USWB12103412',
    source: 'SPOTIFY',
    journal: 'Last light dropping behind the eucalyptus line. Played this three times before walking back.',
  },
  {
    schema: 'ether.v1',
    id: 'ETH-2025-1B90E1',
    siteId: 'pch',
    lat: 32.7759,
    lng: -117.0721,
    timestamp: '2025-04-03T01:42:18.000Z',
    track: 'Breathe in the Deep',
    artist: 'Nujabes',
    album: 'Modal Soul',
    year: '2005',
    catalog: 'JPHPC0500081',
    source: 'APPLE',
    journal: 'Paused halfway through the album. City lights below flattened into a single line.',
  },
  {
    schema: 'ether.v1',
    id: 'ETH-2023-6C3D09',
    siteId: 'pch',
    lat: 32.7755,
    lng: -117.0715,
    timestamp: '2023-09-19T14:08:52.000Z',
    track: 'In a Sentimental Mood',
    artist: 'Duke Ellington & John Coltrane',
    album: 'Duke Ellington & John Coltrane',
    year: '1963',
    catalog: 'AS-30',
    source: 'MANUAL',
    journal: 'Nobody else out here this early.',
  },
  {
    schema: 'ether.v1',
    id: 'ETH-2026-44A7F2',
    siteId: 'zura',
    lat: 32.7745,
    lng: -117.0692,
    timestamp: '2026-10-12T03:15:09.000Z',
    track: 'Windowlicker',
    artist: 'Aphex Twin',
    album: 'Windowlicker EP',
    year: '1999',
    catalog: 'WAP105',
    source: 'SPOTIFY',
    journal: 'Finals week. Walked across the empty courtyard after midnight.',
  },
  {
    schema: 'ether.v1',
    id: 'ETH-2024-9E2B11',
    siteId: 'zura',
    lat: 32.7747,
    lng: -117.069,
    timestamp: '2024-02-28T18:50:44.000Z',
    track: 'Pink + White',
    artist: 'Frank Ocean',
    album: 'Blonde',
    year: '2016',
    catalog: 'BOYS-01-03',
    source: 'APPLE',
    journal: 'Sitting on the low concrete ledge waiting for the evening class to let out.',
  },
  {
    schema: 'ether.v1',
    id: 'ETH-2026-77C1D0',
    siteId: 'oldtown',
    lat: 32.7553,
    lng: -117.1995,
    timestamp: '2026-11-29T07:22:31.000Z',
    track: 'Redbone',
    artist: 'Childish Gambino',
    album: 'Awaken, My Love!',
    year: '2016',
    catalog: 'USYAH1600112',
    source: 'SPOTIFY',
    journal: 'Trolley delayed twelve minutes. Quiet platform.',
  },
  {
    schema: 'ether.v1',
    id: 'ETH-2025-3F88A4',
    siteId: 'oldtown',
    lat: 32.7555,
    lng: -117.1992,
    timestamp: '2025-07-14T06:40:00.000Z',
    track: 'Harvest Moon',
    artist: 'Neil Young',
    album: 'Harvest Moon',
    year: '1992',
    catalog: '9362-45057-2',
    source: 'MANUAL',
    journal: 'Heading north on the first train of the morning.',
  },
  {
    schema: 'ether.v1',
    id: 'ETH-2026-5D02E9',
    siteId: 'pier',
    lat: 32.7478,
    lng: -117.2512,
    timestamp: '2026-12-02T23:55:12.000Z',
    track: 'Teardrop',
    artist: 'Massive Attack',
    album: 'Mezzanine',
    year: '1998',
    catalog: 'GBUM79801412',
    source: 'SPOTIFY',
    journal: 'Stood at the end railing until the tide turned.',
  },
  {
    schema: 'ether.v1',
    id: 'ETH-2024-2C19B7',
    siteId: 'pier',
    lat: 32.7476,
    lng: -117.2515,
    timestamp: '2024-08-05T02:11:04.000Z',
    track: 'Motion Picture Soundtrack',
    artist: 'Radiohead',
    album: 'Kid A',
    year: '2000',
    catalog: 'GBAYE0000838',
    source: 'APPLE',
    journal: 'Salt on the wooden rail. Could barely hear the track over the swell.',
  },
];

export function generateId(): string {
  const year = new Date().getUTCFullYear();
  const hex = Math.floor(Math.random() * 0xffffff)
    .toString(16)
    .toUpperCase()
    .padStart(6, '0');
  return `ETH-${year}-${hex}`;
}

export function distanceMeters(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371000;
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return Math.round(R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
}

export function formatDistance(meters: number): string {
  if (meters < 1000) return `${meters}m`;
  return `${(meters / 1000).toFixed(1)}km`;
}

export function formatSlip(cap: EtherCapsule): string {
  return [
    `ēther // ${cap.id}`,
    `${cap.track} — ${cap.artist}${cap.album ? ` (${cap.album})` : ''}`,
    `${cap.timestamp}`,
    `${cap.lat.toFixed(6)}, ${cap.lng.toFixed(6)}`,
    `SOURCE: ${cap.source || 'ARCHIVED'}`,
    cap.journal ? `\n"${cap.journal}"` : null,
  ]
    .filter(Boolean)
    .join('\n');
}

export function formatMarkdown(cap: EtherCapsule): string {
  return `---
schema: ether.v1
id: ${cap.id}
timestamp_utc: ${cap.timestamp}
latitude: ${cap.lat}
longitude: ${cap.lng}
source: ${cap.source || 'ARCHIVED'}
track: "${cap.track.replace(/"/g, '\\"')}"
artist: "${cap.artist.replace(/"/g, '\\"')}"
album: "${(cap.album || '').replace(/"/g, '\\"')}"
year: "${(cap.year || '').replace(/"/g, '\\"')}"
catalog: "${(cap.catalog || '').replace(/"/g, '\\"')}"
---

# ${cap.track}
**${cap.artist}**${cap.album ? ` — ${cap.album}` : ''}

${cap.journal ? cap.journal : '_No note recorded._'}
`;
}

export function encodeBase64Capsule(cap: EtherCapsule): string {
  const bytes = new TextEncoder().encode(JSON.stringify(cap));
  let bin = '';
  for (let i = 0; i < bytes.length; i += 1) {
    bin += String.fromCharCode(bytes[i]);
  }
  return btoa(bin);
}

export function encodeDropCode(cap: EtherCapsule): string {
  return DROP_CODE_PREFIX + encodeBase64Capsule(cap);
}

export function encodeDropUrl(cap: EtherCapsule): string {
  const base = `${window.location.origin}${window.location.pathname}`;
  return `${base}${DROP_HASH_PREFIX}${encodeBase64Capsule(cap)}`;
}

export function formatEraInviteText(): string {
  const base = `${window.location.origin}${window.location.pathname}`;
  return `ether // ${ERA_BANNER}\nLeave a track in a physical place.\n${base}`;
}

export function decodeDropCode(raw: string, fallbackSiteId: string): EtherCapsule {
  let payload = raw.trim();

  // Accept full share URLs or #drop=<base64> fragments
  const hashIdx = payload.indexOf(DROP_HASH_PREFIX);
  if (hashIdx !== -1) {
    payload = payload.slice(hashIdx + DROP_HASH_PREFIX.length);
  } else if (payload.startsWith(DROP_CODE_PREFIX)) {
    payload = payload.slice(DROP_CODE_PREFIX.length);
  }

  let jsonStr = payload;
  if (!payload.startsWith('{')) {
    const bin = atob(payload);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i += 1) {
      bytes[i] = bin.charCodeAt(i);
    }
    jsonStr = new TextDecoder().decode(bytes);
  }

  const parsed = JSON.parse(jsonStr) as Partial<EtherCapsule>;
  if (
    !parsed.track ||
    !parsed.artist ||
    typeof parsed.lat !== 'number' ||
    typeof parsed.lng !== 'number'
  ) {
    throw new Error('Invalid ether drop code.');
  }

  return {
    schema: 'ether.v1',
    id: parsed.id || generateId(),
    siteId: fallbackSiteId,
    lat: parsed.lat,
    lng: parsed.lng,
    timestamp: parsed.timestamp || new Date().toISOString(),
    track: String(parsed.track).slice(0, 100),
    artist: String(parsed.artist).slice(0, 120),
    album: String(parsed.album || '').slice(0, 100),
    year: String(parsed.year || '').slice(0, 4),
    catalog: String(parsed.catalog || '').slice(0, 60),
    source: String(parsed.source || 'IMPORTED'),
    journal: String(parsed.journal || '').slice(0, 500),
  };
}

export async function copyToClipboard(text: string): Promise<boolean> {
  if (navigator.clipboard && window.isSecureContext) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fallback below
    }
  }
  const ta = document.createElement('textarea');
  ta.value = text;
  ta.style.position = 'fixed';
  ta.style.opacity = '0';
  document.body.appendChild(ta);
  ta.select();
  try {
    return document.execCommand('copy');
  } catch {
    return false;
  } finally {
    document.body.removeChild(ta);
  }
}

export function downloadFile(filename: string, content: string, mime: string): void {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
