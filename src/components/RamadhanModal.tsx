import { useEffect, useRef, useState, useCallback } from 'react';
import { City } from '../data/cities';
import { DailyPrayerTimes } from '../utils/prayerTimes';

interface RamadhanModalProps {
  city: City;
  schedule: DailyPrayerTimes[];
  onClose: () => void;
}

const HIJRI_DAYS = [
  '1', '2', '3', '4', '5', '6', '7', '8', '9', '10',
  '11', '12', '13', '14', '15', '16', '17', '18', '19', '20',
  '21', '22', '23', '24', '25', '26', '27', '28', '29', '30', '1',
];

const DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export function RamadhanModal({ city, schedule, onClose }: RamadhanModalProps) {
  const overlayRef = useRef<HTMLDivElement>(null);
  const [animPhase, setAnimPhase] = useState<'entering' | 'visible' | 'exiting'>('entering');

  // Trigger enter animation on mount
  useEffect(() => {
    const raf = requestAnimationFrame(() => {
      requestAnimationFrame(() => setAnimPhase('visible'));
    });
    return () => cancelAnimationFrame(raf);
  }, []);

  const handleClose = useCallback(() => {
    setAnimPhase('exiting');
    setTimeout(() => onClose(), 300);
  }, [onClose]);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') handleClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [handleClose]);

  const handleOverlayClick = (e: React.MouseEvent) => {
    if (e.target === overlayRef.current) handleClose();
  };

  const backdropClass = `modal-backdrop ${animPhase === 'visible' ? 'modal-enter' : animPhase === 'exiting' ? 'modal-exit' : ''}`;
  const contentClass = `modal-content ${animPhase === 'visible' ? 'modal-enter' : animPhase === 'exiting' ? 'modal-exit' : ''}`;

  return (
    <div
      ref={overlayRef}
      onClick={handleOverlayClick}
      className={`fixed inset-0 z-[9999] flex items-center justify-center p-4 ${backdropClass}`}
      style={{ backgroundColor: 'rgba(0,0,0,0.65)', backdropFilter: 'blur(2px)', fontFamily: "'Poppins', sans-serif" }}
    >
      <div
        className={`mobile-modal relative bg-white rounded-2xl shadow-2xl w-full max-w-5xl max-h-[90vh] flex flex-col overflow-hidden ${contentClass}`}
        style={{ border: '3px solid #009865' }}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 text-white" style={{ background: 'linear-gradient(135deg, #009865 0%, #006b46 100%)' }}>
          <div className="flex items-center gap-3">
            <div className="text-3xl">🕌</div>
            <div>
              <h2 className="text-xl font-bold">{city.name}</h2>
              <p className="text-sm opacity-80">{city.province} • {city.region} — Ramadhan 1447 H (Feb 18 – Mar 20, 2026)</p>
            </div>
          </div>
          <button
            onClick={handleClose}
            className="rounded-full w-9 h-9 flex items-center justify-center text-white transition-all hover:bg-white/20 text-xl font-bold"
          >
            ✕
          </button>
        </div>

        {/* Prayer Time Legend */}
        <div className="flex items-center gap-4 px-6 py-2 text-xs font-semibold flex-wrap" style={{ backgroundColor: '#fed700', color: '#333' }}>
          <span>📍 Lat: {city.lat.toFixed(4)}° | Lng: {city.lng.toFixed(4)}°</span>
          <span className="ml-auto">Method: Muslim World League</span>
        </div>

        {/* Table Header */}
        <div className="overflow-auto flex-1">
          <table className="w-full text-sm border-collapse">
            <thead className="sticky top-0 z-10">
              <tr style={{ backgroundColor: '#f0fdf4', borderBottom: '2px solid #009865' }}>
                <th className="px-2 py-3 text-center font-bold" style={{ color: '#009865', minWidth: 40 }}>#</th>
                <th className="px-3 py-3 text-left font-bold" style={{ color: '#009865', minWidth: 100 }}>Date</th>
                <th className="px-2 py-3 text-center font-bold" style={{ color: '#009865', minWidth: 60 }}>Day</th>
                <th className="px-2 py-3 text-center font-bold" style={{ color: '#6b21a8', minWidth: 72 }}>Hijri</th>
                <th className="px-3 py-3 text-center font-bold text-indigo-700" style={{ minWidth: 84 }}>🌙 Fajr</th>
                <th className="px-3 py-3 text-center font-bold text-yellow-600" style={{ minWidth: 84 }}>☀️ Dhuhr</th>
                <th className="px-3 py-3 text-center font-bold text-orange-600" style={{ minWidth: 84 }}>🌤️ Asr</th>
                <th className="px-3 py-3 text-center font-bold text-red-600" style={{ minWidth: 84 }}>🌅 Maghrib</th>
                <th className="px-3 py-3 text-center font-bold text-purple-700" style={{ minWidth: 84 }}>🌃 Isha</th>
                <th className="px-3 py-3 text-center font-bold text-gray-500" style={{ minWidth: 72 }}>⏳ Fast Dur.</th>
              </tr>
            </thead>
            <tbody>
              {schedule.map((day, index) => {
                const dayOfWeek = day.date.getDay();
                const isFriday = dayOfWeek === 5;
                const isJumma = isFriday;
                const rowBg = index % 2 === 0 ? '#ffffff' : '#f9fafb';
                const jummaBg = isJumma ? '#fefce8' : rowBg;

                // Calculate fasting duration (Maghrib - Fajr)
                const fajrParts = day.fajr.match(/(\d+):(\d+)\s(AM|PM)/);
                const maghribParts = day.maghrib.match(/(\d+):(\d+)\s(AM|PM)/);
                let fastDuration = '';
                if (fajrParts && maghribParts) {
                  let fH = parseInt(fajrParts[1]);
                  const fM = parseInt(fajrParts[2]);
                  const fA = fajrParts[3];
                  let mH = parseInt(maghribParts[1]);
                  const mM = parseInt(maghribParts[2]);
                  const mA = maghribParts[3];
                  if (fA === 'PM' && fH !== 12) fH += 12;
                  if (fA === 'AM' && fH === 12) fH = 0;
                  if (mA === 'PM' && mH !== 12) mH += 12;
                  if (mA === 'AM' && mH === 12) mH = 0;
                  const fajrMin = fH * 60 + fM;
                  const maghribMin = mH * 60 + mM;
                  const diff = maghribMin - fajrMin;
                  const hrs = Math.floor(diff / 60);
                  const mins = diff % 60;
                  fastDuration = `${hrs}h ${mins}m`;
                }

                return (
                  <tr key={day.dayNum} style={{ backgroundColor: jummaBg, borderBottom: '1px solid #e5e7eb' }}>
                    <td className="px-2 py-2 text-center text-xs font-bold text-gray-400">{day.dayNum}</td>
                    <td className="px-3 py-2 text-left font-medium text-gray-700 text-xs">
                      {day.date.toLocaleDateString('en-PH', { month: 'short', day: 'numeric', year: 'numeric' })}
                    </td>
                    <td className="px-2 py-2 text-center text-xs font-semibold" style={{ color: isFriday ? '#009865' : '#555' }}>
                      {isFriday ? '🕌' : ''} {DAY_NAMES[dayOfWeek]}
                    </td>
                    <td className="px-2 py-2 text-center text-xs font-medium text-purple-700">
                      {HIJRI_DAYS[index]} Ramadhan
                    </td>
                    <td className="px-3 py-2 text-center text-xs font-semibold text-indigo-700">{day.fajr}</td>
                    <td className="px-3 py-2 text-center text-xs font-semibold text-yellow-600">{day.dhuhr}</td>
                    <td className="px-3 py-2 text-center text-xs font-semibold text-orange-600">{day.asr}</td>
                    <td className="px-3 py-2 text-center text-xs font-semibold text-red-600">{day.maghrib}</td>
                    <td className="px-3 py-2 text-center text-xs font-semibold text-purple-700">{day.isha}</td>
                    <td className="px-3 py-2 text-center text-xs font-medium text-gray-500">{fastDuration}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Footer */}
        <div className="px-6 py-3 text-xs text-gray-500 flex items-center justify-between flex-wrap gap-2" style={{ borderTop: '1px solid #e5e7eb' }}>
          <span>🕌 Jumuah (Friday) rows are highlighted | Prayer times calculated via Muslim World League method</span>
          <button
            onClick={handleClose}
            className="px-4 py-1.5 rounded-lg text-white text-xs font-semibold transition-all hover:opacity-90"
            style={{ backgroundColor: '#009865' }}
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
