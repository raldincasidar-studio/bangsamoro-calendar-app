import { useEffect, useRef, useState, useCallback } from 'react';

interface AboutModalProps {
  onClose: () => void;
}

export function AboutModal({ onClose }: AboutModalProps) {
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
      style={{ backgroundColor: 'rgba(0,0,0,0.65)', backdropFilter: 'blur(4px)', fontFamily: "'Poppins', sans-serif" }}
    >
      <div
        className={`mobile-modal relative bg-white rounded-3xl shadow-2xl w-full max-w-lg overflow-hidden ${contentClass}`}
        style={{ border: '3px solid #009865', maxHeight: '95dvh', overflowY: 'auto' }}
      >
        {/* Header Banner */}
        <div
          className="relative px-8 pt-10 pb-8 text-center text-white overflow-hidden"
          style={{ background: 'linear-gradient(135deg, #009865 0%, #006b46 100%)' }}
        >
          {/* Decorative circles */}
          <div className="absolute -top-8 -right-8 w-32 h-32 rounded-full opacity-10" style={{ backgroundColor: '#fed700' }} />
          <div className="absolute -bottom-6 -left-6 w-24 h-24 rounded-full opacity-10" style={{ backgroundColor: '#fed700' }} />

          {/* Close button */}
          <button
            onClick={handleClose}
            className="absolute top-4 right-4 w-8 h-8 rounded-full flex items-center justify-center text-white font-bold transition-all hover:bg-white/20"
            style={{ fontSize: 16 }}
          >
            ✕
          </button>

          {/* Logo area */}
          <div
            className="mx-auto mb-4 w-20 h-20 rounded-2xl flex items-center justify-center shadow-xl"
            style={{ backgroundColor: '#fed700' }}
          >
            <span style={{ fontSize: 38 }}>🕌</span>
          </div>

          <h2 className="text-2xl font-bold mb-1" style={{ fontFamily: "'Poppins', sans-serif" }}>
            About This Project
          </h2>
          <p className="text-sm opacity-80" style={{ fontFamily: "'Poppins', sans-serif" }}>
            Bangsamoro Ramadhan Calendar Map 2026
          </p>
        </div>

        {/* Body */}
        <div className="px-8 py-6 space-y-5">
          {/* Disclaimer */}
          <div
            className="rounded-2xl p-4"
            style={{ backgroundColor: '#fefce8', border: '1px solid #fde68a' }}
          >
            <div className="flex items-start gap-3">
              <span className="text-xl mt-0.5">⚠️</span>
              <div>
                <p className="text-xs font-bold mb-1" style={{ color: '#92400e', fontFamily: "'Poppins', sans-serif" }}>
                  Unofficial Project
                </p>
                <p className="text-xs text-gray-600 leading-relaxed" style={{ fontFamily: "'Poppins', sans-serif" }}>
                  This is an <strong>unofficial Bangsamoro website</strong> and is not affiliated with or endorsed by any government agency. Prayer times are calculated using the Muslim World League method and may slightly vary.
                </p>
              </div>
            </div>
          </div>

          {/* Developer Info */}
          <div>
            <p className="text-xs font-bold uppercase tracking-wider mb-3" style={{ color: '#009865', fontFamily: "'Poppins', sans-serif" }}>
              Developer & Maintainer
            </p>
            <div
              className="flex items-center gap-4 p-4 rounded-2xl"
              style={{ backgroundColor: '#f0fdf4', border: '1px solid #bbf7d0' }}
            >
              <div
                className="w-14 h-14 rounded-xl flex items-center justify-center flex-shrink-0 text-2xl font-bold text-white shadow"
                style={{ background: 'linear-gradient(135deg, #009865, #006b46)' }}
              >
                RC
              </div>
              <div>
                <p className="font-bold text-gray-800 text-sm" style={{ fontFamily: "'Poppins', sans-serif" }}>
                  Raldin Casidar Studios
                </p>
                <a
                  href="https://raldincasidar.studio"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs font-medium transition-opacity hover:opacity-75 flex items-center gap-1 mt-0.5"
                  style={{ color: '#009865', fontFamily: "'Poppins', sans-serif" }}
                >
                  🌐 raldincasidar.studio
                </a>
              </div>
            </div>
          </div>

          {/* Contact */}
          <div>
            <p className="text-xs font-bold uppercase tracking-wider mb-3" style={{ color: '#009865', fontFamily: "'Poppins', sans-serif" }}>
              Contact & Concerns
            </p>
            <a
              href="mailto:hello@raldincasidar.studio"
              className="flex items-center gap-3 p-4 rounded-2xl transition-all hover:opacity-90"
              style={{ backgroundColor: '#009865', textDecoration: 'none' }}
            >
              <div
                className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
                style={{ backgroundColor: '#fed700' }}
              >
                <span className="text-lg">✉️</span>
              </div>
              <div>
                <p className="text-xs text-white/70 font-medium" style={{ fontFamily: "'Poppins', sans-serif" }}>
                  Email us at
                </p>
                <p className="text-sm text-white font-semibold" style={{ fontFamily: "'Poppins', sans-serif" }}>
                  hello@raldincasidar.studio
                </p>
              </div>
            </a>
          </div>

          {/* Tech Stack */}
          <div>
            <p className="text-xs font-bold uppercase tracking-wider mb-3" style={{ color: '#009865', fontFamily: "'Poppins', sans-serif" }}>
              Built With
            </p>
            <div className="flex flex-wrap gap-2">
              {['React', 'TypeScript', 'Vite', 'Tailwind CSS', 'Leaflet / OSM', 'Adhan.js'].map(tech => (
                <span
                  key={tech}
                  className="px-3 py-1 rounded-full text-xs font-semibold"
                  style={{ backgroundColor: '#f0fdf4', color: '#009865', border: '1px solid #bbf7d0', fontFamily: "'Poppins', sans-serif" }}
                >
                  {tech}
                </span>
              ))}
            </div>
          </div>

          {/* Prayer Info */}
          <div
            className="rounded-2xl p-4 text-center"
            style={{ background: 'linear-gradient(135deg, #009865 0%, #006b46 100%)' }}
          >
            <p className="text-white text-xs leading-relaxed" style={{ fontFamily: "'Poppins', sans-serif" }}>
              Prayer times calculated using the <strong>Muslim World League</strong> method for all cities across the Philippines — from Luzon to Mindanao.
            </p>
            <div className="mt-2 flex items-center justify-center gap-1 text-xs font-bold" style={{ color: '#fed700', fontFamily: "'Poppins', sans-serif" }}>
              <span>🌙</span>
              <span>Ramadhan 1447H · Feb 18 – Mar 20, 2026</span>
              <span>🌙</span>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div
          className="px-8 py-4 flex items-center justify-between"
          style={{ backgroundColor: '#f9fafb', borderTop: '1px solid #e5e7eb' }}
        >
          <p className="text-xs text-gray-400" style={{ fontFamily: "'Poppins', sans-serif" }}>
            © 2026 Raldin Casidar Studios
          </p>
          <button
            onClick={handleClose}
            className="px-5 py-2 rounded-xl text-white text-xs font-bold transition-all hover:opacity-90 active:scale-95"
            style={{ backgroundColor: '#009865', fontFamily: "'Poppins', sans-serif" }}
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
