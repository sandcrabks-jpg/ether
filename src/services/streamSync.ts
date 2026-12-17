import { SIM_QUEUE, type StreamProvider, type StreamTrack } from '../data/schema';

export const OAUTH_KEY = 'ether_oauth_v1';

export interface OAuthTokens {
  spotify: string;
  apple: string;
}

export function loadOAuthTokens(): OAuthTokens {
  try {
    const raw = localStorage.getItem(OAUTH_KEY);
    if (!raw) return { spotify: '', apple: '' };
    const parsed = JSON.parse(raw) as Partial<OAuthTokens>;
    return {
      spotify: String(parsed.spotify || ''),
      apple: String(parsed.apple || ''),
    };
  } catch {
    return { spotify: '', apple: '' };
  }
}

export function saveOAuthTokens(tokens: OAuthTokens): boolean {
  try {
    localStorage.setItem(
      OAUTH_KEY,
      JSON.stringify({
        spotify: tokens.spotify.trim(),
        apple: tokens.apple.trim(),
      })
    );
    return true;
  } catch {
    return false;
  }
}

/**
 * Fetches live currently-playing Spotify track if an OAuth token is present;
 * otherwise resolves cleanly to the simulated queue so offline/demo mode never breaks.
 */
export async function syncNowPlaying(
  provider: StreamProvider,
  simIndex: number
): Promise<StreamTrack> {
  const tokens = loadOAuthTokens();
  const useSpotify =
    (provider === 'SPOTIFY' || provider === 'AUTO') && Boolean(tokens.spotify.trim());

  if (useSpotify) {
    try {
      const res = await fetch('https://api.spotify.com/v1/me/player/currently-playing', {
        headers: { Authorization: `Bearer ${tokens.spotify.trim()}` },
      });
      if (res.ok && res.status !== 204) {
        const data = (await res.json()) as {
          item?: {
            name?: string;
            artists?: Array<{ name?: string }>;
            album?: { name?: string; release_date?: string };
            external_ids?: { isrc?: string };
          };
        };
        if (data.item?.name) {
          return {
            track: data.item.name,
            artist: data.item.artists?.map((a) => a.name).filter(Boolean).join(', ') || 'Unknown',
            album: data.item.album?.name || '',
            year: (data.item.album?.release_date || '').slice(0, 4),
            catalog: data.item.external_ids?.isrc || '',
            provider: 'SPOTIFY',
          };
        }
      }
    } catch {
      // Fall through to simulated queue
    }
  }

  return SIM_QUEUE[simIndex % SIM_QUEUE.length];
}
