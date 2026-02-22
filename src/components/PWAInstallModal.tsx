import { useEffect, useRef, useState, useCallback } from 'react';

interface PWAInstallModalProps {
  onClose: () => void;
}

export function PWAInstallModal({ onClose }: PWAInstallModalProps) {
  const overlayRef = useRef<HTMLDivElement>(null);
  const [isIOS, setIsIOS] = useState(false);
  const [isAndroid, setIsAndroid] = useState(false);
  const [deferredPrompt, setDeferredPrompt] = useState<Event | null>(null);
  const [installed, setInstalled] = useState(false);
  const [animPhase, setAnimPhase] = useState<'entering' | 'visible' | 'exiting'>('entering');

  useEffect(() => {
    // Detect platform
    const ua = navigator.userAgent;
    setIsIOS(/iPhone|iPad|iPod/.test(ua));
    setIsAndroid(/Android/.test(ua));

    // Trigger enter animation
    const raf = requestAnimationFrame(() => {
      requestAnimationFrame(() => setAnimPhase('visible'));
    });

    // Listen for beforeinstallprompt (Android/Chrome)
    const handler = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };
    window.addEventListener('beforeinstallprompt', handler);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('beforeinstallprompt', handler);
    };
  }, []);

  const handleClose = useCallback(() => {
    setAnimPhase('exiting');
    setTimeout(() => onClose(), 350);
  }, [onClose]);

  const handleInstall = async () => {
    if (deferredPrompt) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const prompt = deferredPrompt as any;
      prompt.prompt();
      const { outcome } = await prompt.userChoice;
      if (outcome === 'accepted') {
        setInstalled(true);
        setTimeout(handleClose, 1800);
      }
      setDeferredPrompt(null);
    }
  };

  const handleOverlayClick = (e: React.MouseEvent) => {
    if (e.target === overlayRef.current) handleClose();
  };

  const handleDismiss = () => {
    localStorage.setItem('pwa-prompt-dismissed', 'true');
    handleClose();
  };

  const backdropClass = `modal-backdrop ${animPhase === 'visible' ? 'modal-enter' : animPhase === 'exiting' ? 'modal-exit' : ''}`;
  const contentClass = `modal-slide-up ${animPhase === 'visible' ? 'modal-enter' : animPhase === 'exiting' ? 'modal-exit' : ''}`;

  if (installed) {
    return (
      <div
        className={`fixed inset-0 z-[99999] flex items-end justify-center pb-10 px-4 ${backdropClass}`}
        style={{ fontFamily: "'Poppins', sans-serif", backgroundColor: 'rgba(0,0,0,0.4)', backdropFilter: 'blur(4px)' }}
      >
        <div
          className={contentClass}
          style={{
            background: 'linear-gradient(135deg, #009865, #006b46)',
            borderRadius: 24,
            padding: '28px 32px',
            textAlign: 'center',
            color: 'white',
            maxWidth: 340,
            width: '100%',
            boxShadow: '0 20px 60px rgba(0,0,0,0.3)',
          }}
        >
          <div style={{ fontSize: 48, marginBottom: 12 }}>✅</div>
          <p style={{ margin: 0, fontWeight: 700, fontSize: 18 }}>App Installed!</p>
          <p style={{ margin: '6px 0 0', fontSize: 13, opacity: 0.8 }}>
            Bangsamoro Ramadhan Map is now on your home screen.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div
      ref={overlayRef}
      onClick={handleOverlayClick}
      className={`fixed inset-0 z-[99999] flex items-end sm:items-center justify-center sm:p-4 ${backdropClass}`}
      style={{
        fontFamily: "'Poppins', sans-serif",
        backgroundColor: 'rgba(0,0,0,0.55)',
        backdropFilter: 'blur(4px)',
      }}
    >
      <div
        className={`sm:rounded-3xl ${contentClass}`}
        style={{
          background: 'white',
          borderRadius: '28px 28px 0 0',
          width: '100%',
          maxWidth: 460,
          overflow: 'hidden',
          boxShadow: '0 -8px 60px rgba(0,0,0,0.25)',
        }}
      >
        {/* Green header */}
        <div
          style={{
            background: 'linear-gradient(135deg, #009865 0%, #006b46 100%)',
            padding: '28px 28px 24px',
            position: 'relative',
            overflow: 'hidden',
          }}
        >
          {/* Decorative blobs */}
          <div style={{
            position: 'absolute', top: -30, right: -30,
            width: 120, height: 120, borderRadius: '50%',
            backgroundColor: 'rgba(254,215,0,0.12)',
          }} />
          <div style={{
            position: 'absolute', bottom: -20, left: -20,
            width: 80, height: 80, borderRadius: '50%',
            backgroundColor: 'rgba(255,255,255,0.08)',
          }} />

          {/* Close */}
          <button
            onClick={handleClose}
            style={{
              position: 'absolute', top: 14, right: 14,
              width: 32, height: 32, borderRadius: '50%',
              backgroundColor: 'rgba(255,255,255,0.18)',
              border: '1px solid rgba(255,255,255,0.25)',
              color: 'white', fontSize: 14, fontWeight: 700,
              cursor: 'pointer', display: 'flex',
              alignItems: 'center', justifyContent: 'center',
              fontFamily: "'Poppins', sans-serif",
            }}
          >
            ✕
          </button>

          {/* Icon + Title */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 16, position: 'relative', zIndex: 1 }}>
            <div style={{
              width: 64, height: 64, borderRadius: 18,
              background: 'linear-gradient(135deg, #ffe55a, #fed700)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 32, flexShrink: 0,
              boxShadow: '0 4px 16px rgba(0,0,0,0.2)',
            }}>
              🕌
            </div>
            <div>
              <p style={{ margin: 0, fontSize: 11, fontWeight: 600, color: 'rgba(255,255,255,0.7)', letterSpacing: '0.05em', textTransform: 'uppercase' }}>
                Install App
              </p>
              <h2 style={{ margin: '2px 0 0', fontSize: 17, fontWeight: 800, color: 'white', lineHeight: 1.2 }}>
                Bangsamoro Ramadhan<br />Calendar Map
              </h2>
            </div>
          </div>

          {/* Yellow badge */}
          <div style={{
            display: 'inline-flex', alignItems: 'center', gap: 6,
            marginTop: 14, position: 'relative', zIndex: 1,
            background: 'linear-gradient(135deg, #ffe55a, #fed700)',
            borderRadius: 20, padding: '5px 14px',
          }}>
            <span style={{ fontSize: 13 }}>🌙</span>
            <span style={{ fontSize: 11, fontWeight: 700, color: '#333' }}>
              Ramadhan 1447H · 2026
            </span>
          </div>
        </div>

        {/* Body */}
        <div style={{ padding: '22px 28px 12px' }}>
          <p style={{ margin: '0 0 16px', fontSize: 14, color: '#374151', lineHeight: 1.6, fontWeight: 500 }}>
            Add this app to your home screen for quick access to Ramadhan prayer schedules — even <strong style={{ color: '#009865' }}>without internet</strong>!
          </p>

          {/* Benefits */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 20 }}>
            {[
              { icon: '⚡', title: 'Lightning Fast', desc: 'Loads instantly from your home screen' },
              { icon: '📶', title: 'Works Offline', desc: 'Access prayer times without internet' },
              { icon: '🗺️', title: 'Full-Screen Map', desc: 'No browser bars — pure app experience' },
            ].map(({ icon, title, desc }) => (
              <div key={title} style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <div style={{
                  width: 40, height: 40, borderRadius: 12, flexShrink: 0,
                  backgroundColor: '#f0fdf4', border: '1px solid #bbf7d0',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: 18,
                }}>
                  {icon}
                </div>
                <div>
                  <p style={{ margin: 0, fontSize: 13, fontWeight: 700, color: '#111827' }}>{title}</p>
                  <p style={{ margin: 0, fontSize: 11, color: '#6b7280' }}>{desc}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Platform-specific instructions */}
          {isIOS && (
            <div style={{
              borderRadius: 16, padding: '14px 16px',
              backgroundColor: '#f0fdf4', border: '1px solid #bbf7d0',
              marginBottom: 16,
            }}>
              <p style={{ margin: '0 0 10px', fontSize: 12, fontWeight: 700, color: '#009865' }}>
                📱 How to install on iPhone / iPad:
              </p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {[
                  { step: '1', text: 'Tap the Share button (□↑) in Safari' },
                  { step: '2', text: 'Scroll down and tap "Add to Home Screen"' },
                  { step: '3', text: 'Tap "Add" to confirm installation' },
                ].map(({ step, text }) => (
                  <div key={step} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <div style={{
                      width: 22, height: 22, borderRadius: '50%', flexShrink: 0,
                      backgroundColor: '#009865', color: 'white',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontSize: 11, fontWeight: 700,
                    }}>
                      {step}
                    </div>
                    <p style={{ margin: 0, fontSize: 12, color: '#374151' }}>{text}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {!isIOS && !deferredPrompt && (
            <div style={{
              borderRadius: 16, padding: '14px 16px',
              backgroundColor: '#f0fdf4', border: '1px solid #bbf7d0',
              marginBottom: 16,
            }}>
              <p style={{ margin: '0 0 10px', fontSize: 12, fontWeight: 700, color: '#009865' }}>
                🌐 How to install on {isAndroid ? 'Android' : 'Desktop'}:
              </p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {(isAndroid
                  ? [
                      { step: '1', text: 'Tap the menu (⋮) in Chrome' },
                      { step: '2', text: 'Select "Add to Home screen"' },
                      { step: '3', text: 'Tap "Add" to install' },
                    ]
                  : [
                      { step: '1', text: 'Click the install icon (⊕) in the address bar' },
                      { step: '2', text: 'Or click the browser menu → "Install app"' },
                      { step: '3', text: 'Click "Install" to add to desktop' },
                    ]
                ).map(({ step, text }) => (
                  <div key={step} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <div style={{
                      width: 22, height: 22, borderRadius: '50%', flexShrink: 0,
                      backgroundColor: '#009865', color: 'white',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontSize: 11, fontWeight: 700,
                    }}>
                      {step}
                    </div>
                    <p style={{ margin: 0, fontSize: 12, color: '#374151' }}>{text}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Action Buttons */}
        <div style={{ padding: '0 28px 32px', display: 'flex', flexDirection: 'column', gap: 10 }}>
          {/* Native install button */}
          {deferredPrompt && (
            <button
              onClick={handleInstall}
              style={{
                width: '100%', padding: '15px',
                borderRadius: 16, border: 'none',
                background: 'linear-gradient(135deg, #009865, #006b46)',
                color: 'white', fontSize: 15, fontWeight: 700,
                fontFamily: "'Poppins', sans-serif",
                cursor: 'pointer',
                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
                boxShadow: '0 6px 20px rgba(0,152,101,0.4)',
                transition: 'transform 0.15s, box-shadow 0.15s',
              }}
            >
              <span style={{ fontSize: 18 }}>📲</span>
              <span>Install App Now</span>
            </button>
          )}

          {/* Dismiss */}
          <button
            onClick={handleDismiss}
            style={{
              width: '100%', padding: '13px',
              borderRadius: 16,
              border: '1.5px solid #e5e7eb',
              backgroundColor: 'transparent',
              color: '#6b7280', fontSize: 13, fontWeight: 600,
              fontFamily: "'Poppins', sans-serif",
              cursor: 'pointer',
            }}
          >
            Maybe Later
          </button>
        </div>
      </div>
    </div>
  );
}
