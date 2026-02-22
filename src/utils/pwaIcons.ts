/**
 * Generates PWA icons dynamically using Canvas API
 * Called at app startup to create and register icon URLs
 */

function drawMosqueIcon(size: number): string {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const s = size / 512;

  // Green rounded background
  const r = 80 * s;
  ctx.beginPath();
  ctx.moveTo(r, 0);
  ctx.lineTo(size - r, 0);
  ctx.quadraticCurveTo(size, 0, size, r);
  ctx.lineTo(size, size - r);
  ctx.quadraticCurveTo(size, size, size - r, size);
  ctx.lineTo(r, size);
  ctx.quadraticCurveTo(0, size, 0, size - r);
  ctx.lineTo(0, r);
  ctx.quadraticCurveTo(0, 0, r, 0);
  ctx.closePath();
  ctx.fillStyle = '#009865';
  ctx.fill();

  // Subtle accent circles
  ctx.beginPath();
  ctx.arc(430 * s, 80 * s, 80 * s, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(0, 100, 60, 0.5)';
  ctx.fill();

  ctx.beginPath();
  ctx.arc(80 * s, 430 * s, 60 * s, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(0, 100, 60, 0.4)';
  ctx.fill();

  // Mosque body (white rectangle)
  ctx.fillStyle = 'white';
  const bx = 156 * s, by = 280 * s, bw = 200 * s, bh = 140 * s, br2 = 8 * s;
  ctx.beginPath();
  ctx.moveTo(bx + br2, by);
  ctx.lineTo(bx + bw - br2, by);
  ctx.quadraticCurveTo(bx + bw, by, bx + bw, by + br2);
  ctx.lineTo(bx + bw, by + bh - br2);
  ctx.quadraticCurveTo(bx + bw, by + bh, bx + bw - br2, by + bh);
  ctx.lineTo(bx + br2, by + bh);
  ctx.quadraticCurveTo(bx, by + bh, bx, by + bh - br2);
  ctx.lineTo(bx, by + br2);
  ctx.quadraticCurveTo(bx, by, bx + br2, by);
  ctx.closePath();
  ctx.fill();

  // Main dome
  ctx.beginPath();
  ctx.ellipse(256 * s, 280 * s, 80 * s, 60 * s, 0, Math.PI, 0, true);
  ctx.fill();

  // Door arch
  ctx.fillStyle = '#009865';
  const dx = 226 * s, dy = 330 * s, dw = 60 * s, dh = 90 * s;
  const dra = dw / 2;
  ctx.beginPath();
  ctx.arc(dx + dra, dy + dra, dra, Math.PI, 0, false);
  ctx.lineTo(dx + dw, dy + dh);
  ctx.lineTo(dx, dy + dh);
  ctx.closePath();
  ctx.fill();

  // Left minaret body
  ctx.fillStyle = 'white';
  ctx.fillRect(140 * s, 240 * s, 24 * s, 160 * s);

  // Left minaret top
  ctx.fillStyle = '#fed700';
  ctx.beginPath();
  ctx.ellipse(152 * s, 238 * s, 13 * s, 22 * s, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(152 * s, 200 * s);
  ctx.lineTo(139 * s, 238 * s);
  ctx.lineTo(165 * s, 238 * s);
  ctx.closePath();
  ctx.fill();

  // Right minaret body
  ctx.fillStyle = 'white';
  ctx.fillRect(348 * s, 240 * s, 24 * s, 160 * s);

  // Right minaret top
  ctx.fillStyle = '#fed700';
  ctx.beginPath();
  ctx.ellipse(360 * s, 238 * s, 13 * s, 22 * s, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(360 * s, 200 * s);
  ctx.lineTo(347 * s, 238 * s);
  ctx.lineTo(373 * s, 238 * s);
  ctx.closePath();
  ctx.fill();

  // Crescent moon (yellow circle with green bite)
  ctx.fillStyle = '#fed700';
  ctx.beginPath();
  ctx.arc(252 * s, 115 * s, 32 * s, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#009865';
  ctx.beginPath();
  ctx.arc(268 * s, 107 * s, 26 * s, 0, Math.PI * 2);
  ctx.fill();

  // 5-point star
  ctx.fillStyle = '#fed700';
  const sx = 308 * s, sy = 98 * s, sr = 11 * s, sir = 5 * s;
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const angle = (i * Math.PI) / 5 - Math.PI / 2;
    const rad = i % 2 === 0 ? sr : sir;
    const px = sx + rad * Math.cos(angle);
    const py = sy + rad * Math.sin(angle);
    i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();

  // Ground accent line
  ctx.fillStyle = 'rgba(254, 215, 0, 0.65)';
  const glr = 4 * s;
  const gx = 116 * s, gy = 415 * s, gw = 280 * s, gh = 8 * s;
  ctx.beginPath();
  ctx.moveTo(gx + glr, gy);
  ctx.lineTo(gx + gw - glr, gy);
  ctx.quadraticCurveTo(gx + gw, gy, gx + gw, gy + glr);
  ctx.lineTo(gx + gw, gy + gh - glr);
  ctx.quadraticCurveTo(gx + gw, gy + gh, gx + gw - glr, gy + gh);
  ctx.lineTo(gx + glr, gy + gh);
  ctx.quadraticCurveTo(gx, gy + gh, gx, gy + gh - glr);
  ctx.lineTo(gx, gy + glr);
  ctx.quadraticCurveTo(gx, gy, gx + glr, gy);
  ctx.closePath();
  ctx.fill();

  return canvas.toDataURL('image/png');
}

/**
 * Injects dynamically generated PNG icons into document <head>
 * for use as Apple touch icons and favicons
 */
export function injectDynamicIcons(): void {
  try {
    const sizes = [192, 512, 180, 144, 96, 72];

    sizes.forEach(size => {
      const dataUrl = drawMosqueIcon(size);

      if (size === 192 || size === 512) {
        // Add to manifest link icons dynamically
        const link = document.createElement('link');
        link.rel = size === 192 ? 'icon' : 'apple-touch-icon';
        link.setAttribute('sizes', `${size}x${size}`);
        link.href = dataUrl;
        document.head.appendChild(link);
      }

      if (size === 180) {
        const appleLink = document.createElement('link');
        appleLink.rel = 'apple-touch-icon';
        appleLink.setAttribute('sizes', '180x180');
        appleLink.href = dataUrl;
        document.head.appendChild(appleLink);
      }

      if (size === 96) {
        const favicon = document.createElement('link');
        favicon.rel = 'icon';
        favicon.type = 'image/png';
        favicon.setAttribute('sizes', '96x96');
        favicon.href = dataUrl;
        document.head.appendChild(favicon);
      }
    });

    // Also update manifest icons with data URLs by creating a blob manifest
    const manifest = {
      name: "Bangsamoro Ramadhan Calendar Map 2026",
      short_name: "Ramadhan Map",
      description: "Fasting and Prayer Schedule for all Philippines cities — Ramadhan 1447H 2026.",
      start_url: "/",
      display: "standalone",
      orientation: "portrait-primary",
      background_color: "#009865",
      theme_color: "#009865",
      icons: sizes.map(size => ({
        src: drawMosqueIcon(size),
        sizes: `${size}x${size}`,
        type: "image/png",
        purpose: "maskable any"
      }))
    };

    const blob = new Blob([JSON.stringify(manifest)], { type: 'application/json' });
    const manifestUrl = URL.createObjectURL(blob);
    const existingManifest = document.querySelector('link[rel="manifest"]');
    if (existingManifest) {
      existingManifest.setAttribute('href', manifestUrl);
    } else {
      const manifestLink = document.createElement('link');
      manifestLink.rel = 'manifest';
      manifestLink.href = manifestUrl;
      document.head.appendChild(manifestLink);
    }
  } catch (e) {
    console.warn('Could not inject dynamic icons:', e);
  }
}

/**
 * Register the service worker for offline support
 */
export async function registerServiceWorker(): Promise<void> {
  if ('serviceWorker' in navigator) {
    try {
      const registration = await navigator.serviceWorker.register('/sw.js', {
        scope: '/',
      });
      console.log('[PWA] Service Worker registered:', registration.scope);

      registration.addEventListener('updatefound', () => {
        const newWorker = registration.installing;
        if (newWorker) {
          newWorker.addEventListener('statechange', () => {
            if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
              console.log('[PWA] New content available, please refresh.');
            }
          });
        }
      });
    } catch (error) {
      console.warn('[PWA] Service Worker registration failed:', error);
    }
  }
}
