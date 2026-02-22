import { useRef, useEffect, useState, useCallback } from 'react';
import { City } from '../data/cities';
import { DailyPrayerTimes } from '../utils/prayerTimes';

interface MobileBottomSheetProps {
  city: City | null;
  schedule: DailyPrayerTimes[];
  onOpenModal: () => void;
  onClose: () => void;
}

const PRAYER_ICONS: Record<string, string> = {
  fajr: '🌙',
  dhuhr: '☀️',
  asr: '🌤️',
  maghrib: '🌅',
  isha: '🌃',
};

const PRAYER_COLORS: Record<string, string> = {
  fajr: '#4338ca',
  dhuhr: '#d97706',
  asr: '#ea580c',
  maghrib: '#dc2626',
  isha: '#7c3aed',
};

const PRAYER_BG: Record<string, string> = {
  fajr: '#eef2ff',
  dhuhr: '#fef3c7',
  asr: '#ffedd5',
  maghrib: '#fee2e2',
  isha: '#f3e8ff',
};

const PRAYER_NAMES: Record<string, string> = {
  fajr: 'Fajr',
  dhuhr: 'Dhuhr',
  asr: 'Asr',
  maghrib: 'Maghrib (Iftar)',
  isha: 'Isha',
};

// Snap positions: percentage from top of viewport (higher = more sheet visible)
const SNAPS = {
  peek: 0.82,    // just a handle + quick info strip (~18% screen)
  half: 0.48,   // half screen (~52% visible)
  full: 0.06,   // almost full screen (~94% visible)
};

type SnapPoint = 'peek' | 'half' | 'full';

export function MobileBottomSheet({ city, schedule, onOpenModal, onClose }: MobileBottomSheetProps) {
  const sheetRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);

  const [snapPoint, setSnapPoint] = useState<SnapPoint>('peek');
  const [translateY, setTranslateY] = useState(0); // offset from snap position (for dragging)
  const [isDragging, setIsDragging] = useState(false);
  const [windowHeight, setWindowHeight] = useState(window.innerHeight);
  const [mounted, setMounted] = useState(false);

  const dragState = useRef({
    startY: 0,
    startTranslateY: 0,
    currentY: 0,
    velocityY: 0,
    lastY: 0,
    lastTime: 0,
    isScrollingContent: false,
  });

  useEffect(() => {
    const handleResize = () => setWindowHeight(window.innerHeight);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Mount with animation
  useEffect(() => {
    setMounted(false);
    setSnapPoint('peek');
    setTranslateY(0);
    const t = setTimeout(() => setMounted(true), 50);
    return () => clearTimeout(t);
  }, [city]);

  // When city selected, bump up to half
  useEffect(() => {
    if (city) {
      setTimeout(() => setSnapPoint('half'), 80);
    }
  }, [city]);

  const getSheetTop = useCallback((snap: SnapPoint) => {
    return windowHeight * SNAPS[snap];
  }, [windowHeight]);

  const currentTop = getSheetTop(snapPoint) + translateY;
  const _sheetHeight = windowHeight - getSheetTop('full'); void _sheetHeight;

  // Get nearest snap point based on position + velocity
  const getNearestSnap = useCallback((posY: number, velocityY: number): SnapPoint => {
    // Velocity bias: if swiping fast, go to the next snap in that direction
    const biasedPos = posY + velocityY * 120;
    const snaps: SnapPoint[] = ['full', 'half', 'peek'];
    let closest: SnapPoint = 'peek';
    let minDist = Infinity;
    for (const s of snaps) {
      const dist = Math.abs(biasedPos - getSheetTop(s));
      if (dist < minDist) {
        minDist = dist;
        closest = s;
      }
    }
    return closest;
  }, [getSheetTop]);

  // Touch/pointer handlers
  const handleDragStart = useCallback((clientY: number) => {
    // Only allow drag if content is scrolled to top OR we're dragging the handle
    const content = contentRef.current;
    const scrollTop = content?.scrollTop ?? 0;

    dragState.current = {
      startY: clientY,
      startTranslateY: translateY,
      currentY: clientY,
      velocityY: 0,
      lastY: clientY,
      lastTime: Date.now(),
      isScrollingContent: scrollTop > 0 && snapPoint === 'full',
    };
    setIsDragging(true);
  }, [translateY, snapPoint]);

  const handleDragMove = useCallback((clientY: number) => {
    if (!isDragging) return;
    const ds = dragState.current;

    if (ds.isScrollingContent) return;

    const now = Date.now();
    const dt = now - ds.lastTime;
    if (dt > 0) {
      ds.velocityY = (clientY - ds.lastY) / dt;
    }
    ds.lastY = clientY;
    ds.lastTime = now;
    ds.currentY = clientY;

    const rawDelta = clientY - ds.startY;
    const newTop = getSheetTop(snapPoint) + rawDelta;

    // Resist overdrag past full snap
    const fullTop = getSheetTop('full');
    const peekTop = getSheetTop('peek');

    if (newTop < fullTop) {
      setTranslateY(ds.startTranslateY + (newTop - fullTop) * 0.2);
    } else if (newTop > peekTop + 60) {
      // Allow closing gesture
      setTranslateY(rawDelta);
    } else {
      setTranslateY(rawDelta);
    }
  }, [isDragging, snapPoint, getSheetTop]);

  const handleDragEnd = useCallback(() => {
    if (!isDragging) return;
    const ds = dragState.current;
    const currentAbsTop = getSheetTop(snapPoint) + translateY;
    const peekTop = getSheetTop('peek');

    // If dragged way below peek, dismiss
    if (currentAbsTop > peekTop + 80 && ds.velocityY > 0.3) {
      setIsDragging(false);
      setTranslateY(0);
      setSnapPoint('peek');
      onClose();
      return;
    }

    const nearest = getNearestSnap(currentAbsTop, ds.velocityY);
    setSnapPoint(nearest);
    setTranslateY(0);
    setIsDragging(false);
  }, [isDragging, snapPoint, translateY, getSheetTop, getNearestSnap, onClose]);

  // Mouse events (for desktop testing)
  const onMouseDown = (e: React.MouseEvent) => {
    e.preventDefault();
    handleDragStart(e.clientY);
    const onMove = (ev: MouseEvent) => handleDragMove(ev.clientY);
    const onUp = () => {
      handleDragEnd();
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
    };
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
  };

  // Touch events
  const onTouchStart = (e: React.TouchEvent) => {
    handleDragStart(e.touches[0].clientY);
  };
  const onTouchMove = (e: React.TouchEvent) => {
    if (isDragging && !dragState.current.isScrollingContent) {
      e.preventDefault();
    }
    handleDragMove(e.touches[0].clientY);
  };
  const onTouchEnd = () => handleDragEnd();

  const backdropOpacity = Math.max(0, Math.min(0.4, (getSheetTop('peek') - currentTop) / (getSheetTop('peek') - getSheetTop('half')) * 0.4));

  if (!mounted) return null;

  const firstDay = schedule[0];

  const sheetStyle: React.CSSProperties = {
    position: 'fixed',
    bottom: 0,
    left: 0,
    right: 0,
    zIndex: 1000,
    borderRadius: '24px 24px 0 0',
    backgroundColor: 'white',
    boxShadow: '0 -8px 40px rgba(0,0,0,0.18)',
    willChange: 'transform',
    transform: `translateY(${currentTop - getSheetTop(snapPoint)}px)`,
    top: `${getSheetTop(snapPoint)}px`,
    transition: isDragging ? 'none' : 'top 0.38s cubic-bezier(0.32, 0.72, 0, 1), transform 0.38s cubic-bezier(0.32, 0.72, 0, 1)',
    display: 'flex',
    flexDirection: 'column',
    overflow: 'hidden',
  };

  return (
    <>
      {/* Backdrop */}
      <div
        style={{
          position: 'fixed',
          inset: 0,
          zIndex: 999,
          background: `rgba(0,0,0,${backdropOpacity})`,
          pointerEvents: snapPoint !== 'peek' ? 'auto' : 'none',
          transition: isDragging ? 'none' : 'background 0.3s ease',
        }}
        onClick={() => {
          if (snapPoint === 'full') setSnapPoint('half');
          else if (snapPoint === 'half') setSnapPoint('peek');
        }}
      />

      {/* Sheet */}
      <div ref={sheetRef} style={sheetStyle}>

        {/* Drag Handle Zone */}
        <div
          style={{ flexShrink: 0, cursor: 'grab', userSelect: 'none', paddingBottom: 4 }}
          onMouseDown={onMouseDown}
          onTouchStart={onTouchStart}
          onTouchMove={onTouchMove}
          onTouchEnd={onTouchEnd}
        >
          {/* Handle bar */}
          <div style={{ display: 'flex', justifyContent: 'center', paddingTop: 10, paddingBottom: 4 }}>
            <div style={{ width: 40, height: 4, background: '#d1d5db', borderRadius: 2 }} />
          </div>

          {/* Peek strip — always visible */}
          {city ? (
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                paddingLeft: 20,
                paddingRight: 20,
                paddingBottom: 12,
                paddingTop: 4,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <div
                  style={{
                    width: 38,
                    height: 38,
                    borderRadius: 12,
                    background: 'linear-gradient(135deg, #009865, #006b46)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: 18,
                    flexShrink: 0,
                  }}
                >
                  📍
                </div>
                <div>
                  <p style={{ margin: 0, fontFamily: "'Poppins', sans-serif", fontWeight: 700, fontSize: 14, color: '#111827', lineHeight: 1.2 }}>
                    {city.name}
                  </p>
                  <p style={{ margin: 0, fontFamily: "'Poppins', sans-serif", fontSize: 11, color: '#6b7280', marginTop: 1 }}>
                    {city.province} · {city.region}
                  </p>
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                {snapPoint === 'peek' && (
                  <button
                    onMouseDown={e => e.stopPropagation()}
                    onTouchStart={e => e.stopPropagation()}
                    onClick={(e) => { e.stopPropagation(); setSnapPoint('half'); }}
                    style={{
                      background: 'linear-gradient(135deg, #009865, #006b46)',
                      color: 'white',
                      border: 'none',
                      borderRadius: 10,
                      padding: '6px 12px',
                      fontSize: 11,
                      fontWeight: 700,
                      fontFamily: "'Poppins', sans-serif",
                      cursor: 'pointer',
                    }}
                  >
                    View ↑
                  </button>
                )}
                {snapPoint !== 'peek' && (
                  <button
                    onMouseDown={e => e.stopPropagation()}
                    onTouchStart={e => e.stopPropagation()}
                    onClick={(e) => { e.stopPropagation(); setSnapPoint('peek'); }}
                    style={{
                      background: '#f3f4f6',
                      color: '#6b7280',
                      border: 'none',
                      borderRadius: 10,
                      padding: '6px 10px',
                      fontSize: 11,
                      fontWeight: 600,
                      fontFamily: "'Poppins', sans-serif",
                      cursor: 'pointer',
                    }}
                  >
                    ↓
                  </button>
                )}
              </div>
            </div>
          ) : (
            <div style={{ paddingLeft: 20, paddingRight: 20, paddingBottom: 14, paddingTop: 4, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div>
                <p style={{ margin: 0, fontFamily: "'Poppins', sans-serif", fontWeight: 700, fontSize: 14, color: '#009865' }}>
                  🕌 Ramadhan Calendar 2026
                </p>
                <p style={{ margin: 0, fontFamily: "'Poppins', sans-serif", fontSize: 11, color: '#6b7280', marginTop: 1 }}>
                  Tap a marker or search a city
                </p>
              </div>
              <button
                onMouseDown={e => e.stopPropagation()}
                onTouchStart={e => e.stopPropagation()}
                onClick={(e) => { e.stopPropagation(); setSnapPoint(snapPoint === 'peek' ? 'half' : 'peek'); }}
                style={{
                  background: '#f0fdf4',
                  color: '#009865',
                  border: '1px solid #bbf7d0',
                  borderRadius: 10,
                  padding: '6px 12px',
                  fontSize: 11,
                  fontWeight: 600,
                  fontFamily: "'Poppins', sans-serif",
                  cursor: 'pointer',
                }}
              >
                {snapPoint === 'peek' ? 'Info ↑' : '↓'}
              </button>
            </div>
          )}
        </div>

        {/* Divider */}
        <div style={{ height: 1, backgroundColor: '#f3f4f6', flexShrink: 0 }} />

        {/* Scrollable Content */}
        <div
          ref={contentRef}
          className="momentum-scroll"
          style={{ flex: 1, overflowY: 'auto', overflowX: 'hidden' }}
          onTouchStart={() => {
            // If content is scrolled, don't allow sheet drag
            if (contentRef.current && contentRef.current.scrollTop > 2) {
              dragState.current.isScrollingContent = true;
            }
          }}
        >
          {!city ? (
            // Default content when no city selected
            <div style={{ padding: '20px 20px 32px', fontFamily: "'Poppins', sans-serif" }}>
              <div style={{ textAlign: 'center', marginBottom: 20 }}>
                <div style={{ fontSize: 48, marginBottom: 8 }}>🕌</div>
                <h3 style={{ margin: 0, fontSize: 16, fontWeight: 700, color: '#009865' }}>
                  Select a City
                </h3>
                <p style={{ margin: '6px 0 0', fontSize: 12, color: '#6b7280', lineHeight: 1.5 }}>
                  Tap a green marker on the map or use the search bar to view Ramadhan 1447H prayer schedule.
                </p>
              </div>

              <div style={{ borderRadius: 16, padding: 16, backgroundColor: '#f0fdf4', border: '1px solid #bbf7d0', marginBottom: 12 }}>
                <p style={{ margin: '0 0 8px', fontSize: 12, fontWeight: 700, color: '#009865' }}>📅 Ramadhan 2026</p>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
                  {[
                    { label: 'Start', value: 'Feb 18, 2026' },
                    { label: 'End', value: 'Mar 20, 2026' },
                    { label: 'Duration', value: '31 Days' },
                    { label: 'Hijri Year', value: '1447 H' },
                  ].map(({ label, value }) => (
                    <div key={label}>
                      <p style={{ margin: 0, fontSize: 10, color: '#9ca3af' }}>{label}</p>
                      <p style={{ margin: 0, fontSize: 12, fontWeight: 600, color: '#374151' }}>{value}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div style={{ borderRadius: 16, padding: 16, backgroundColor: '#fefce8', border: '1px solid #fde68a' }}>
                <p style={{ margin: '0 0 6px', fontSize: 12, fontWeight: 700, color: '#92400e' }}>🗺️ Coverage</p>
                <p style={{ margin: 0, fontSize: 11, color: '#6b7280', lineHeight: 1.5 }}>
                  All cities & municipalities from Luzon to Mindanao, including the full BARMM region — Maguindanao, Lanao del Sur, Basilan, Sulu, and Tawi-Tawi.
                </p>
              </div>
            </div>
          ) : (
            // City detail content
            <div style={{ paddingBottom: 40, fontFamily: "'Poppins', sans-serif" }}>
              {/* Ramadhan Banner */}
              <div style={{
                background: 'linear-gradient(135deg, #fed700, #f59e0b)',
                padding: '12px 20px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}>
                <div>
                  <p style={{ margin: 0, fontSize: 12, fontWeight: 700, color: '#1f2937' }}>
                    🌙 Ramadhan 1447H
                  </p>
                  <p style={{ margin: 0, fontSize: 11, color: '#374151', marginTop: 1 }}>
                    Feb 18 – Mar 20, 2026 · 31 Days
                  </p>
                </div>
                <button
                  onClick={onOpenModal}
                  style={{
                    background: '#009865',
                    color: 'white',
                    border: 'none',
                    borderRadius: 10,
                    padding: '8px 14px',
                    fontSize: 11,
                    fontWeight: 700,
                    fontFamily: "'Poppins', sans-serif",
                    cursor: 'pointer',
                    flexShrink: 0,
                    boxShadow: '0 2px 8px rgba(0,152,101,0.4)',
                  }}
                >
                  📋 Full Calendar
                </button>
              </div>

              {/* Prayer Times */}
              <div style={{ padding: '16px 20px 0' }}>
                <p style={{ margin: '0 0 4px', fontSize: 12, fontWeight: 700, color: '#009865' }}>
                  🕌 Prayer Times — Day 1
                </p>
                <p style={{ margin: '0 0 12px', fontSize: 10, color: '#9ca3af' }}>
                  {firstDay?.date.toLocaleDateString('en-PH', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}
                </p>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {firstDay && [
                    { key: 'fajr', time: firstDay.fajr },
                    { key: 'dhuhr', time: firstDay.dhuhr },
                    { key: 'asr', time: firstDay.asr },
                    { key: 'maghrib', time: firstDay.maghrib },
                    { key: 'isha', time: firstDay.isha },
                  ].map(({ key, time }) => (
                    <div
                      key={key}
                      className="prayer-card"
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        padding: '11px 14px',
                        borderRadius: 14,
                        backgroundColor: PRAYER_BG[key],
                        border: `1px solid ${PRAYER_COLORS[key]}22`,
                        transition: 'transform 0.15s, box-shadow 0.15s',
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <span style={{ fontSize: 18 }}>{PRAYER_ICONS[key]}</span>
                        <span style={{ fontSize: 13, fontWeight: 600, color: PRAYER_COLORS[key], fontFamily: "'Poppins', sans-serif" }}>
                          {PRAYER_NAMES[key]}
                        </span>
                      </div>
                      <span style={{ fontSize: 14, fontWeight: 700, color: PRAYER_COLORS[key], fontFamily: "'Poppins', sans-serif" }}>
                        {time}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Quick stats */}
              <div style={{ padding: '14px 20px 0' }}>
                <div style={{ borderRadius: 16, padding: 14, backgroundColor: '#f0fdf4', border: '1px solid #bbf7d0' }}>
                  <p style={{ margin: '0 0 8px', fontSize: 11, fontWeight: 700, color: '#009865' }}>
                    📅 Last Day (Day 31) — Mar 20, 2026
                  </p>
                  {schedule[30] && (
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 6 }}>
                      {[
                        { key: 'fajr', label: 'Fajr', time: schedule[30].fajr },
                        { key: 'dhuhr', label: 'Dhuhr', time: schedule[30].dhuhr },
                        { key: 'asr', label: 'Asr', time: schedule[30].asr },
                        { key: 'maghrib', label: 'Maghrib', time: schedule[30].maghrib },
                        { key: 'isha', label: 'Isha', time: schedule[30].isha },
                      ].map(({ key, label, time }) => (
                        <div key={key} style={{ textAlign: 'center', padding: '4px 2px' }}>
                          <p style={{ margin: 0, fontSize: 9, color: '#9ca3af', fontFamily: "'Poppins', sans-serif" }}>{label}</p>
                          <p style={{ margin: 0, fontSize: 11, fontWeight: 700, color: PRAYER_COLORS[key], fontFamily: "'Poppins', sans-serif" }}>{time}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Coords */}
              <div style={{ padding: '12px 20px 0', display: 'flex', gap: 8 }}>
                <div style={{ flex: 1, borderRadius: 12, padding: '8px 12px', backgroundColor: '#f9fafb', border: '1px solid #f3f4f6', textAlign: 'center' }}>
                  <p style={{ margin: 0, fontSize: 9, color: '#9ca3af', fontFamily: "'Poppins', sans-serif" }}>LATITUDE</p>
                  <p style={{ margin: 0, fontSize: 13, fontWeight: 700, color: '#374151', fontFamily: "'Poppins', sans-serif" }}>{city.lat.toFixed(4)}°N</p>
                </div>
                <div style={{ flex: 1, borderRadius: 12, padding: '8px 12px', backgroundColor: '#f9fafb', border: '1px solid #f3f4f6', textAlign: 'center' }}>
                  <p style={{ margin: 0, fontSize: 9, color: '#9ca3af', fontFamily: "'Poppins', sans-serif" }}>LONGITUDE</p>
                  <p style={{ margin: 0, fontSize: 13, fontWeight: 700, color: '#374151', fontFamily: "'Poppins', sans-serif" }}>{city.lng.toFixed(4)}°E</p>
                </div>
                <div style={{ flex: 1, borderRadius: 12, padding: '8px 12px', backgroundColor: '#f9fafb', border: '1px solid #f3f4f6', textAlign: 'center' }}>
                  <p style={{ margin: 0, fontSize: 9, color: '#9ca3af', fontFamily: "'Poppins', sans-serif" }}>METHOD</p>
                  <p style={{ margin: 0, fontSize: 10, fontWeight: 700, color: '#374151', fontFamily: "'Poppins', sans-serif" }}>MWL</p>
                </div>
              </div>

              {/* Full Calendar CTA */}
              <div style={{ padding: '16px 20px 0' }}>
                <button
                  onClick={onOpenModal}
                  style={{
                    width: '100%',
                    padding: '14px',
                    borderRadius: 14,
                    background: 'linear-gradient(135deg, #009865, #006b46)',
                    color: 'white',
                    border: 'none',
                    fontSize: 14,
                    fontWeight: 700,
                    fontFamily: "'Poppins', sans-serif",
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 8,
                    boxShadow: '0 4px 16px rgba(0,152,101,0.35)',
                  }}
                >
                  <span>📋</span>
                  <span>View Full 31-Day Ramadhan Calendar</span>
                </button>
              </div>

              <p style={{ textAlign: 'center', fontSize: 10, color: '#9ca3af', marginTop: 12, fontFamily: "'Poppins', sans-serif" }}>
                Muslim World League method · UTC+8
              </p>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
