import { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import type { EtherCapsule, LocationMode, ThemeMode } from '../data/schema';

interface EtherMapProps {
  capsules: EtherCapsule[];
  currentLat: number;
  currentLng: number;
  mode: LocationMode;
  theme: ThemeMode;
  visible: boolean;
  onMoveTestPin: (lat: number, lng: number) => void;
  onSelectCapsule: (capsule: EtherCapsule) => void;
}

export function EtherMap({
  capsules,
  currentLat,
  currentLng,
  mode,
  theme,
  visible,
  onMoveTestPin,
  onSelectCapsule,
}: EtherMapProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markersLayerRef = useRef<L.LayerGroup | null>(null);
  const userMarkerRef = useRef<L.Marker | null>(null);

  const modeRef = useRef(mode);
  modeRef.current = mode;

  const onMoveTestPinRef = useRef(onMoveTestPin);
  onMoveTestPinRef.current = onMoveTestPin;

  const onSelectCapsuleRef = useRef(onSelectCapsule);
  onSelectCapsuleRef.current = onSelectCapsule;

  // Initialize Leaflet map once
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = L.map(containerRef.current, {
      center: [currentLat, currentLng],
      zoom: 12,
      zoomControl: true,
      attributionControl: false,
    });

    L.control.attribution({ position: 'bottomleft' }).addTo(map);

    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap',
      maxZoom: 19,
    }).addTo(map);

    markersLayerRef.current = L.layerGroup().addTo(map);

    // Tap map to drop/move Test Pin when in SIM mode
    map.on('click', (e: L.LeafletMouseEvent) => {
      if (modeRef.current !== 'sim') return;
      onMoveTestPinRef.current(
        Number(e.latlng.lat.toFixed(6)),
        Number(e.latlng.lng.toFixed(6))
      );
    });

    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
      markersLayerRef.current = null;
      userMarkerRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Invalidate size and center shortly after switching from TIMELINE to MAP
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !visible) return;
    const timer = window.setTimeout(() => {
      map.invalidateSize();
      map.setView([currentLat, currentLng], map.getZoom());
    }, 50);
    return () => window.clearTimeout(timer);
  }, [visible, currentLat, currentLng, theme]);

  // Sync user marker and drop pins
  useEffect(() => {
    const map = mapRef.current;
    const markersLayer = markersLayerRef.current;
    if (!map || !markersLayer) return;

    markersLayer.clearLayers();
    capsules.forEach((cap) => {
      const icon = L.divIcon({
        className: '',
        html: '<div class="ether-pin-drop"></div>',
        iconSize: [14, 14],
        iconAnchor: [7, 7],
      });
      const marker = L.marker([cap.lat, cap.lng], { icon }).addTo(markersLayer);
      marker.on('click', (ev: L.LeafletMouseEvent) => {
        L.DomEvent.stopPropagation(ev);
        onSelectCapsuleRef.current(cap);
      });
    });

    const userIcon = L.divIcon({
      className: '',
      html: '<div class="ether-pin-user"></div>',
      iconSize: [16, 16],
      iconAnchor: [8, 8],
    });
    if (userMarkerRef.current) {
      userMarkerRef.current.setLatLng([currentLat, currentLng]);
    } else {
      userMarkerRef.current = L.marker([currentLat, currentLng], {
        icon: userIcon,
        interactive: false,
        zIndexOffset: -50,
      }).addTo(map);
    }
  }, [capsules, currentLat, currentLng]);

  const handleRecenter = () => {
    mapRef.current?.setView([currentLat, currentLng], 14, { animate: true });
  };

  return (
    <div className="pt-4 space-y-2.5">
      <div className="relative isolate z-0 h-72 w-full border border-hairline overflow-hidden bg-paper">
        <div id="etherMap" ref={containerRef} className="w-full h-full z-0" />

        {/* Quiet Recenter dot button */}
        <button
          type="button"
          onClick={handleRecenter}
          title="Recenter map"
          aria-label="Recenter map"
          className="absolute bottom-3 right-3 z-[400] w-7 h-7 bg-paper/90 border border-hairline hover:border-vermilion/60 flex items-center justify-center transition-colors"
        >
          <span className="w-2 h-2 rounded-full bg-ink" />
        </button>
      </div>

      <p className="font-mono text-[9.5px] tracking-[0.08em] text-muted flex items-center justify-between">
        <span>Tap a seal to inspect</span>
        <span>{mode === 'sim' ? 'Tap map to move test pin' : 'Tracking live GPS'}</span>
      </p>
    </div>
  );
}
