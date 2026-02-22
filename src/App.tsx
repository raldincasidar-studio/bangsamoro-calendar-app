import { useState, useEffect, useRef, useCallback } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { ALL_CITIES, City } from './data/cities';
import { calculateRamadhanSchedule, DailyPrayerTimes } from './utils/prayerTimes';
import { CityPanel } from './components/CityPanel';
import { RamadhanModal } from './components/RamadhanModal';
import { AboutModal } from './components/AboutModal';
import { MobileBottomSheet } from './components/MobileBottomSheet';
import { MobileSearchBar } from './components/MobileSearchBar';
import { PWAInstallModal } from './components/PWAInstallModal';

delete (L.Icon.Default.prototype as unknown as Record<string, unknown>)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

// ─── Custom bi-color map marker ───────────────────────────────────────────────
function createCustomIcon(selected: boolean, isMobile: boolean) {
  const size = selected ? (isMobile ? 22 : 24) : (isMobile ? 9 : 11);
  const pulseRing = selected ? `
    <div style="
      position: absolute;
      top: 50%; left: 50%;
      transform: translate(-50%, -50%);
      width: ${size + 12}px;
      height: ${size + 12}px;
      border-radius: 50%;
      border: 2.5px solid #fed700;
      animation: markerPulse 1.8s ease-out infinite;
      pointer-events: none;
    "></div>
  ` : '';

  const inner = selected
    ? `<div style="
        width: ${size}px; height: ${size}px;
        background: radial-gradient(circle at 35% 35%, #ffe55a, #fed700);
        border: 3px solid #009865;
        border-radius: 50%;
        box-shadow: 0 3px 10px rgba(0,0,0,0.45), inset 0 1px 2px rgba(255,255,255,0.5);
        position: relative; z-index: 2;
      "></div>`
    : `<div style="
        width: ${size}px; height: ${size}px;
        background: radial-gradient(circle at 35% 35%, #00c47e, #009865);
        border: 2px solid rgba(255,255,255,0.9);
        border-radius: 50%;
        box-shadow: 0 2px 6px rgba(0,0,0,0.35), inset 0 1px 2px rgba(255,255,255,0.4);
      "></div>`;

  const wrapper = selected ? size + 16 : size;
  return L.divIcon({
    className: '',
    html: `
      <div style="
        position: relative;
        width: ${wrapper}px; height: ${wrapper}px;
        display: flex; align-items: center; justify-content: center;
      ">
        ${pulseRing}
        ${inner}
      </div>
    `,
    iconSize: [wrapper, wrapper],
    iconAnchor: [wrapper / 2, wrapper / 2],
  });
}

// ─── Mobile detection ─────────────────────────────────────────────────────────
function useIsMobile() {
  const [isMobile, setIsMobile] = useState(() => window.innerWidth < 768);
  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener('resize', check);
    return () => window.removeEventListener('resize', check);
  }, []);
  return isMobile;
}

// ─── Map style CSS ────────────────────────────────────────────────────────────
const MAP_TILE_CSS = `
  /* Selected city marker pulse animation */
  @keyframes markerPulse {
    0%   { transform: translate(-50%, -50%) scale(0.8); opacity: 1; }
    70%  { transform: translate(-50%, -50%) scale(1.8); opacity: 0; }
    100% { transform: translate(-50%, -50%) scale(2.2); opacity: 0; }
  }

  /* Custom Leaflet tooltip */
  .leaflet-custom-tooltip {
    background: white !important;
    border: 2px solid #009865 !important;
    border-radius: 12px !important;
    padding: 8px 12px !important;
    box-shadow: 0 6px 20px rgba(0,100,50,0.18) !important;
    font-family: 'Poppins', sans-serif !important;
  }
  .leaflet-custom-tooltip::before {
    border-top-color: #009865 !important;
  }
  .leaflet-custom-tooltip.leaflet-tooltip-top::before {
    border-top-color: #009865 !important;
  }

  /* Attribution */
  .leaflet-attribution-flag { display: none !important; }
  .leaflet-control-attribution {
    font-family: 'Poppins', sans-serif !important;
    font-size: 9px !important;
    background: rgba(255,255,255,0.85) !important;
    padding: 2px 6px !important;
    border-radius: 4px !important;
  }

  /* Zoom controls — green branded */
  .leaflet-control-zoom a {
    background: white !important;
    color: #009865 !important;
    border-color: #009865 !important;
    font-weight: 700 !important;
    font-family: 'Poppins', sans-serif !important;
    font-size: 16px !important;
    width: 34px !important;
    height: 34px !important;
    line-height: 34px !important;
    border-radius: 8px !important;
    transition: all 0.2s !important;
    box-shadow: 0 2px 8px rgba(0,100,50,0.2) !important;
  }
  .leaflet-control-zoom a:hover {
    background: #009865 !important;
    color: white !important;
  }
  .leaflet-control-zoom {
    border: none !important;
    border-radius: 10px !important;
    box-shadow: 0 3px 12px rgba(0,100,50,0.25) !important;
    overflow: hidden !important;
  }
  .leaflet-control-zoom-in {
    border-bottom: 1px solid #e0f0ea !important;
    border-radius: 10px 10px 0 0 !important;
  }
  .leaflet-control-zoom-out {
    border-radius: 0 0 10px 10px !important;
  }

  /* Mobile adjustments */
  @media (max-width: 768px) {
    .leaflet-bottom.leaflet-right { bottom: 160px !important; right: 10px !important; }
    .leaflet-control-attribution { display: none !important; }
  }

  * { font-family: 'Poppins', system-ui, sans-serif !important; }
`;

// ─── App Component ─────────────────────────────────────────────────────────────
export function App() {
  const mapRef = useRef<L.Map | null>(null);
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const markersRef = useRef<Map<string, L.Marker>>(new Map());
  const [selectedCity, setSelectedCity] = useState<City | null>(null);
  const [schedule, setSchedule] = useState<DailyPrayerTimes[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [showAbout, setShowAbout] = useState(false);
  const [showPWAPrompt, setShowPWAPrompt] = useState(false);
  const [mapReady, setMapReady] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const isMobile = useIsMobile();

  // ── PWA install prompt: show after 10s, only once per session ──────────────
  useEffect(() => {
    const alreadyDismissed = localStorage.getItem('pwa-prompt-dismissed');
    const alreadyInstalled = window.matchMedia('(display-mode: standalone)').matches;
    if (alreadyDismissed || alreadyInstalled) return;

    const timer = setTimeout(() => {
      setShowPWAPrompt(true);
    }, 10000);

    return () => clearTimeout(timer);
  }, []);

  const handleCitySelect = useCallback((city: City) => {
    setSelectedCity(city);
    const calc = calculateRamadhanSchedule(city.lat, city.lng);
    setSchedule(calc);

    markersRef.current.forEach((marker, id) => {
      marker.setIcon(createCustomIcon(id === city.id, isMobile));
    });

    if (mapRef.current) {
      const zoom = isMobile ? 10 : 11;
      if (isMobile) {
        const map = mapRef.current;
        const targetPoint = map.project([city.lat, city.lng], zoom);
        const offsetY = window.innerHeight * 0.20;
        const newPoint = L.point(targetPoint.x, targetPoint.y + offsetY);
        const newLatLng = map.unproject(newPoint, zoom);
        map.flyTo(newLatLng, zoom, { duration: 1.0 });
      } else {
        mapRef.current.flyTo([city.lat, city.lng], zoom, { duration: 1.2 });
      }
    }
    if (!isMobile) setSidebarOpen(true);
  }, [isMobile]);

  useEffect(() => {
    if (!mapContainerRef.current || mapRef.current) return;

    const map = L.map(mapContainerRef.current, {
      center: [12.0, 122.5],
      zoom: isMobile ? 5 : 6,
      zoomControl: false,
      attributionControl: true,
    });

    // OpenStreetMap tile layer — styled via CSS filter on .leaflet-tile-pane
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© <a href="https://www.openstreetmap.org/copyright" style="color:#009865">OpenStreetMap</a> contributors',
      maxZoom: 19,
      // Keep tiles crisp
      className: 'map-tiles',
    }).addTo(map);

    L.control.zoom({ position: 'bottomright' }).addTo(map);

    // Add all city markers
    ALL_CITIES.forEach((city) => {
      const marker = L.marker([city.lat, city.lng], {
        icon: createCustomIcon(false, isMobile),
        title: city.name,
        riseOnHover: true,
      });

      if (!isMobile) {
        marker.bindTooltip(`
          <div style="font-weight:700;color:#009865;font-size:13px;line-height:1.3;">${city.name}</div>
          <div style="font-size:11px;color:#444;margin-top:1px;">${city.province}</div>
          <div style="font-size:10px;color:#009865;margin-top:3px;display:flex;align-items:center;gap:4px;">
            <span>${city.island_group}</span>
            <span style="color:#ccc;">·</span>
            <span>${city.region}</span>
          </div>
          <div style="font-size:10px;color:#aaa;margin-top:4px;border-top:1px solid #f0fdf4;padding-top:4px;">
            Click to view Ramadhan schedule
          </div>
        `, {
          direction: 'top',
          offset: [0, -10],
          className: 'leaflet-custom-tooltip',
        });
      }

      marker.on('click', () => handleCitySelect(city));
      marker.addTo(map);
      markersRef.current.set(city.id, marker);
    });

    mapRef.current = map;
    setMapReady(true);

    return () => {
      map.remove();
      mapRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Re-bind handlers when mobile/handleCitySelect changes
  useEffect(() => {
    markersRef.current.forEach((marker, id) => {
      marker.off('click');
      const city = ALL_CITIES.find(c => c.id === id);
      if (city) marker.on('click', () => handleCitySelect(city));
    });
  }, [handleCitySelect]);

  const today = new Date();
  const isRamadhan = today >= new Date(2026, 1, 18) && today <= new Date(2026, 2, 20);

  // ==================== MOBILE LAYOUT ====================
  if (isMobile) {
    return (
      <div style={{ height: '100dvh', width: '100vw', overflow: 'hidden', position: 'relative', fontFamily: "'Poppins', sans-serif" }}>
        <style>{MAP_TILE_CSS}</style>

        {/* Map — full screen */}
        <div ref={mapContainerRef} style={{ position: 'absolute', inset: 0, zIndex: 1 }} />

        {/* Top Header bar */}
        <div style={{
          position: 'absolute',
          top: 0, left: 0, right: 0,
          zIndex: 600,
          background: 'linear-gradient(135deg, #009865 0%, #006b46 100%)',
          padding: '10px 16px 8px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          boxShadow: '0 2px 16px rgba(0,0,0,0.28)',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{
              width: 36, height: 36, borderRadius: 10,
              background: 'linear-gradient(135deg, #ffe55a, #fed700)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 19, flexShrink: 0,
              boxShadow: '0 2px 8px rgba(0,0,0,0.2)',
            }}>
              🕌
            </div>
            <div>
              <p style={{ margin: 0, fontSize: 12, fontWeight: 700, color: 'white', lineHeight: 1.2 }}>
                Bangsamoro Ramadhan
              </p>
              <p style={{ margin: 0, fontSize: 10, color: 'rgba(255,255,255,0.75)' }}>
                Calendar Map 2026 · 1447H
              </p>
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            {isRamadhan && (
              <span style={{
                fontSize: 10, fontWeight: 700,
                background: 'linear-gradient(135deg, #ffe55a, #fed700)',
                color: '#333', padding: '3px 8px', borderRadius: 20,
                boxShadow: '0 2px 6px rgba(0,0,0,0.15)',
              }}>
                🌙 NOW
              </span>
            )}
            <button
              onClick={() => setShowAbout(true)}
              style={{
                width: 36, height: 36, borderRadius: 10,
                backgroundColor: 'rgba(255,255,255,0.18)',
                border: '1px solid rgba(255,255,255,0.3)',
                color: 'white', fontSize: 16, cursor: 'pointer',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                backdropFilter: 'blur(4px)',
              }}
              title="About Developer"
            >
              👨‍💻
            </button>
          </div>
        </div>

        {/* Mobile Search Bar */}
        <div style={{ position: 'absolute', top: 62, left: 0, right: 0, zIndex: 700 }}>
          <MobileSearchBar onCitySelect={handleCitySelect} selectedCity={selectedCity} />
        </div>

        {/* Map badge */}
        {mapReady && (
          <div style={{
            position: 'absolute', bottom: 185, left: 12, zIndex: 500,
            backgroundColor: 'white',
            border: '2px solid #009865',
            borderRadius: 12,
            padding: '5px 10px',
            fontSize: 11, fontWeight: 600, color: '#009865',
            boxShadow: '0 3px 10px rgba(0,100,50,0.18)',
          }}>
            🗺️ {ALL_CITIES.length} Cities
          </div>
        )}

        {/* Tap prompt */}
        {!selectedCity && mapReady && (
          <div style={{
            position: 'absolute',
            bottom: 220,
            left: '50%', transform: 'translateX(-50%)',
            zIndex: 500,
            pointerEvents: 'none',
          }}>
            <div
              className="float-animation"
              style={{
                background: 'linear-gradient(135deg, rgba(0,152,101,0.94), rgba(0,107,70,0.94))',
                color: 'white',
                padding: '10px 18px',
                borderRadius: 20,
                fontSize: 12,
                fontWeight: 600,
                whiteSpace: 'nowrap',
                boxShadow: '0 4px 16px rgba(0,0,0,0.25)',
                textAlign: 'center',
                backdropFilter: 'blur(4px)',
                border: '1px solid rgba(255,255,255,0.15)',
              }}
            >
              👆 Tap a marker to view prayer times
            </div>
          </div>
        )}

        {/* Bottom Sheet */}
        <MobileBottomSheet
          city={selectedCity}
          schedule={schedule}
          onOpenModal={() => setShowModal(true)}
          onClose={() => setSelectedCity(null)}
        />

        {/* Footer bar */}
        <div style={{
          position: 'absolute',
          bottom: 0, left: 0, right: 0,
          zIndex: 1200,
          background: 'linear-gradient(135deg, #005c3a 0%, #003d26 100%)',
          padding: '6px 16px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          height: 38,
          boxShadow: '0 -2px 12px rgba(0,0,0,0.2)',
        }}>
          <a
            href="https://raldincasidar.studio"
            target="_blank"
            rel="noopener noreferrer"
            style={{ fontSize: 10, fontWeight: 600, color: '#fed700', textDecoration: 'none' }}
          >
            © Raldin Casidar Studios
          </a>
          <button
            onClick={() => setShowAbout(true)}
            style={{
              fontSize: 10, fontWeight: 700, color: '#333',
              background: 'linear-gradient(135deg, #ffe55a, #fed700)',
              border: 'none',
              borderRadius: 8, padding: '4px 10px',
              cursor: 'pointer',
              boxShadow: '0 2px 6px rgba(0,0,0,0.15)',
            }}
          >
            👨‍💻 About
          </button>
        </div>

        {/* Modals */}
        {showModal && selectedCity && (
          <RamadhanModal city={selectedCity} schedule={schedule} onClose={() => setShowModal(false)} />
        )}
        {showAbout && <AboutModal onClose={() => setShowAbout(false)} />}
        {showPWAPrompt && <PWAInstallModal onClose={() => setShowPWAPrompt(false)} />}
      </div>
    );
  }

  // ==================== DESKTOP LAYOUT ====================
  return (
    <div className="flex flex-col h-screen w-screen overflow-hidden" style={{ fontFamily: "'Poppins', sans-serif" }}>
      <style>{MAP_TILE_CSS}</style>

      {/* Top Header */}
      <header
        className="flex-shrink-0 flex items-center justify-between px-5 py-2 z-50 shadow-lg"
        style={{
          background: 'linear-gradient(135deg, #009865 0%, #006b46 100%)',
          minHeight: 58,
        }}
      >
        <div className="flex items-center gap-3">
          <div
            className="flex items-center justify-center w-10 h-10 rounded-xl flex-shrink-0"
            style={{
              background: 'linear-gradient(135deg, #ffe55a, #fed700)',
              boxShadow: '0 3px 10px rgba(0,0,0,0.2)',
            }}
          >
            <span className="text-xl">🕌</span>
          </div>
          <div>
            <h1 className="font-bold text-sm leading-tight" style={{ color: 'white' }}>
              Bangsamoro Ramadhan Calendar Map
            </h1>
            <p className="text-xs leading-tight" style={{ color: '#a7f3d0' }}>
              Fasting &amp; Prayer Schedule 2026 · 1447 Hijri · Muslim World League Method
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <div
            className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold"
            style={{
              background: 'linear-gradient(135deg, #ffe55a, #fed700)',
              color: '#333',
              boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
            }}
          >
            <span>📅</span>
            <span>Feb 18 – Mar 20, 2026</span>
          </div>
          {isRamadhan && (
            <div
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold animate-pulse"
              style={{
                backgroundColor: 'rgba(254,215,0,0.18)',
                color: '#fed700',
                border: '1px solid rgba(254,215,0,0.4)',
              }}
            >
              🌙 Ramadhan NOW
            </div>
          )}
          <button
            onClick={() => setSidebarOpen(v => !v)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-white transition-all hover:bg-white/20"
            style={{
              backgroundColor: 'rgba(255,255,255,0.15)',
              border: '1px solid rgba(255,255,255,0.25)',
            }}
          >
            {sidebarOpen ? '◀ Hide' : '▶ Show'}
          </button>
        </div>
      </header>

      {/* Main Content */}
      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar */}
        <div
          className="flex-shrink-0 bg-white shadow-xl overflow-hidden transition-all duration-300 flex flex-col"
          style={{
            width: sidebarOpen ? 315 : 0,
            minWidth: sidebarOpen ? 315 : 0,
            borderRight: '1px solid #e5e7eb',
          }}
        >
          {sidebarOpen && (
            <CityPanel
              city={selectedCity}
              schedule={schedule}
              onOpenModal={() => setShowModal(true)}
              onCitySelect={handleCitySelect}
            />
          )}
        </div>

        {/* Map */}
        <div className="flex-1 relative overflow-hidden">
          <div ref={mapContainerRef} className="w-full h-full" />

          {/* Green map overlay gradient — top fade for depth */}
          <div style={{
            position: 'absolute', top: 0, left: 0, right: 0, height: 40,
            background: 'linear-gradient(to bottom, rgba(0,100,50,0.06), transparent)',
            pointerEvents: 'none', zIndex: 900,
          }} />

          {/* Map overlay: count badge */}
          {mapReady && (
            <div className="absolute top-3 left-3 z-[1000]">
              <div
                className="px-3 py-2 rounded-xl text-xs font-semibold shadow-lg flex items-center gap-2"
                style={{
                  backgroundColor: 'white',
                  border: '2px solid #009865',
                  color: '#009865',
                  boxShadow: '0 4px 14px rgba(0,100,50,0.18)',
                }}
              >
                <span style={{ color: '#009865' }}>🗺️</span>
                <span>{ALL_CITIES.length} Cities &amp; Municipalities</span>
              </div>
            </div>
          )}

          {/* Legend */}
          <div
            className="absolute bottom-10 left-3 z-[1000] px-3 py-3 rounded-xl text-xs shadow-lg"
            style={{
              backgroundColor: 'white',
              border: '1px solid #e0f0ea',
              boxShadow: '0 4px 16px rgba(0,100,50,0.14)',
            }}
          >
            <p className="font-bold mb-2 text-xs" style={{ color: '#009865' }}>📍 Map Legend</p>
            <div className="flex items-center gap-2 mb-1.5">
              <div
                className="w-3.5 h-3.5 rounded-full flex-shrink-0"
                style={{
                  background: 'radial-gradient(circle at 35% 35%, #00c47e, #009865)',
                  border: '2px solid white',
                  boxShadow: '0 1px 4px rgba(0,0,0,0.25)',
                }}
              />
              <span className="text-gray-600">City / Municipality</span>
            </div>
            <div className="flex items-center gap-2 mb-1.5">
              <div
                className="w-4 h-4 rounded-full flex-shrink-0"
                style={{
                  background: 'radial-gradient(circle at 35% 35%, #ffe55a, #fed700)',
                  border: '3px solid #009865',
                  boxShadow: '0 1px 4px rgba(0,0,0,0.3)',
                }}
              />
              <span className="text-gray-600">Selected City</span>
            </div>
            <div
              className="mt-2 pt-2 text-gray-400"
              style={{ borderTop: '1px solid #f0fdf4', fontSize: 9 }}
            >
              🎨 Map styled in Ramadhan green
            </div>
          </div>

          {/* Click prompt */}
          {!selectedCity && mapReady && (
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-[1000] pointer-events-none">
              <div
                className="px-5 py-3 rounded-2xl text-center text-sm font-semibold shadow-2xl animate-bounce"
                style={{
                  background: 'linear-gradient(135deg, rgba(0,152,101,0.93), rgba(0,107,70,0.93))',
                  color: 'white',
                  maxWidth: 230,
                  backdropFilter: 'blur(6px)',
                  border: '1px solid rgba(255,255,255,0.15)',
                  boxShadow: '0 8px 32px rgba(0,80,40,0.3)',
                }}
              >
                👆 Click a marker to view prayer schedule
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Footer */}
      <footer
        className="flex-shrink-0 flex items-center justify-between px-5 py-2 z-50"
        style={{
          background: 'linear-gradient(135deg, #005c3a 0%, #003d26 100%)',
          minHeight: 44,
          boxShadow: '0 -2px 12px rgba(0,0,0,0.18)',
        }}
      >
        <div className="flex items-center gap-2">
          <span className="text-xs text-white/50">© 2026 ·</span>
          <a
            href="https://raldincasidar.studio"
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs font-semibold transition-opacity hover:opacity-75"
            style={{ color: '#fed700' }}
          >
            Raldin Casidar Studios
          </a>
          <span className="text-xs text-white/30 hidden sm:inline">· Unofficial Project</span>
        </div>
        <div className="flex items-center gap-3">
          <a
            href="mailto:hello@raldincasidar.studio"
            className="hidden sm:flex items-center gap-1.5 text-xs transition-opacity hover:opacity-75"
            style={{ color: '#a7f3d0' }}
          >
            <span>✉️</span>
            <span>hello@raldincasidar.studio</span>
          </a>
          <button
            onClick={() => setShowAbout(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all hover:opacity-90 active:scale-95 shadow-md"
            style={{
              background: 'linear-gradient(135deg, #ffe55a, #fed700)',
              color: '#333',
            }}
          >
            <span>👨‍💻</span>
            <span>About Developer</span>
          </button>
        </div>
      </footer>

      {/* Modals */}
      {showModal && selectedCity && (
        <RamadhanModal city={selectedCity} schedule={schedule} onClose={() => setShowModal(false)} />
      )}
      {showAbout && <AboutModal onClose={() => setShowAbout(false)} />}
      {showPWAPrompt && <PWAInstallModal onClose={() => setShowPWAPrompt(false)} />}
    </div>
  );
}
