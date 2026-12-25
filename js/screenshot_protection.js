/**
 * Screenshot & Screen-Capture Protection Controller
 *
 * Fail-closed by default: screenshots and screen recording are blocked for all
 * users (logged out or logged in) EXCEPT the authorized admin email.
 *
 * - On Android (Capacitor): enforces OS-level WindowManager.LayoutParams.FLAG_SECURE
 *   via the native ScreenshotProtectionPlugin.
 * - On Web browsers: enforces best-effort deterrents (print blocking, copy/shortcut
 *   blocking, PrintScreen curtain, and a subtle user-attributed watermark).
 */
(function () {
  'use strict';

  const ALLOWED_SCREENSHOT_EMAILS = ['trayodh@gmail.com'];
  const STYLE_ID = 'screenshot-protection-styles';
  const WATERMARK_ID = 'screenshot-watermark-overlay';
  const CURTAIN_ID = 'screenshot-privacy-curtain';

  let isProtected = true;
  let currentEmail = null;
  let watermarkObserver = null;
  let curtainTimer = null;
  let nativeSyncRetries = 0;

  function normalizeEmail(userOrEmail) {
    if (!userOrEmail) return null;
    if (typeof userOrEmail === 'string') {
      const trimmed = userOrEmail.trim().toLowerCase();
      return trimmed || null;
    }
    if (typeof userOrEmail === 'object' && typeof userOrEmail.email === 'string') {
      const trimmed = userOrEmail.email.trim().toLowerCase();
      return trimmed || null;
    }
    return null;
  }

  function isScreenshotAllowedForEmail(userOrEmail) {
    const email = normalizeEmail(userOrEmail);
    return !!(email && ALLOWED_SCREENSHOT_EMAILS.includes(email));
  }

  function isCapacitorNative() {
    return !!(
      window.Capacitor &&
      typeof window.Capacitor.isNativePlatform === 'function' &&
      window.Capacitor.isNativePlatform()
    );
  }

  async function applyNativeProtection(enabled) {
    if (!isCapacitorNative()) return;

    try {
      const plugin = window.Capacitor.Plugins && window.Capacitor.Plugins.ScreenshotProtection;
      if (plugin && typeof plugin.setEnabled === 'function') {
        await plugin.setEnabled({ enabled: !!enabled });
        nativeSyncRetries = 0;
        return;
      }
      if (typeof window.Capacitor.nativePromise === 'function') {
        await window.Capacitor.nativePromise('ScreenshotProtection', 'setEnabled', {
          enabled: !!enabled
        });
        nativeSyncRetries = 0;
        return;
      }
    } catch (err) {
      console.warn('[ScreenshotProtection] Native plugin call failed:', err);
    }

    // Retry briefly if bridge finishes registering slightly after early script init
    if (nativeSyncRetries < 5) {
      nativeSyncRetries += 1;
      setTimeout(() => applyNativeProtection(isProtected), 400);
    }
  }

  function ensureStylesInjected() {
    if (document.getElementById(STYLE_ID)) return;
    const target = document.head || document.documentElement;
    if (!target) return;

    const style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = `
      html.screenshot-protected,
      html.screenshot-protected body {
        -webkit-user-select: none !important;
        user-select: none !important;
        -webkit-touch-callout: none !important;
      }
      html.screenshot-protected input,
      html.screenshot-protected textarea,
      html.screenshot-protected select,
      html.screenshot-protected [contenteditable="true"] {
        -webkit-user-select: text !important;
        user-select: text !important;
      }
      html.screenshot-protected img {
        -webkit-user-drag: none !important;
        user-drag: none !important;
      }
      @media print {
        html.screenshot-protected body,
        html.screenshot-protected body * {
          display: none !important;
          visibility: hidden !important;
        }
      }
      #${CURTAIN_ID} {
        position: fixed;
        inset: 0;
        background: #020617;
        color: #f8fafc;
        z-index: 2147483647;
        display: none;
        align-items: center;
        justify-content: center;
        flex-direction: column;
        gap: 10px;
        font-family: system-ui, -apple-system, sans-serif;
        text-align: center;
        padding: 24px;
      }
      #${CURTAIN_ID}.active {
        display: flex;
      }
      #${WATERMARK_ID} {
        position: fixed;
        inset: 0;
        pointer-events: none !important;
        z-index: 2147483640;
        background-repeat: repeat;
        opacity: 1;
      }
    `;
    target.appendChild(style);
  }

  function flashPrivacyCurtain() {
    if (!isProtected || !document.body) return;
    ensureStylesInjected();

    let curtain = document.getElementById(CURTAIN_ID);
    if (!curtain) {
      curtain = document.createElement('div');
      curtain.id = CURTAIN_ID;
      curtain.innerHTML =
        '<div style="font-size:1.1rem;font-weight:700;letter-spacing:0.03em;">Screenshots Disabled</div>' +
        '<div style="font-size:0.85rem;color:#94a3b8;">Content capture is restricted on this account.</div>';
      document.body.appendChild(curtain);
    }

    curtain.classList.add('active');
    if (curtainTimer) clearTimeout(curtainTimer);
    curtainTimer = setTimeout(() => {
      if (curtain) curtain.classList.remove('active');
    }, 1500);
  }

  function buildWatermarkDataUri(email) {
    const label = `${email} • Tac-Revise`;
    const escaped = label
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
    const svg =
      `<svg xmlns="http://www.w3.org/2000/svg" width="320" height="200">` +
      `<text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" ` +
      `transform="rotate(-24 160 100)" fill="rgba(148,163,184,0.08)" ` +
      `font-family="system-ui, -apple-system, sans-serif" font-size="13" font-weight="600">` +
      `${escaped}</text></svg>`;
    return `url("data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}")`;
  }

  function removeWatermark() {
    if (watermarkObserver) {
      watermarkObserver.disconnect();
      watermarkObserver = null;
    }
    const existing = document.getElementById(WATERMARK_ID);
    if (existing && existing.parentNode) {
      existing.parentNode.removeChild(existing);
    }
  }

  function renderWatermark() {
    if (!document.body) return;

    // On native Android, FLAG_SECURE already blocks screenshots at the OS level.
    // On web, show a subtle user watermark for logged-in non-admin users.
    if (!isProtected || isCapacitorNative() || !currentEmail) {
      removeWatermark();
      return;
    }

    ensureStylesInjected();

    let el = document.getElementById(WATERMARK_ID);
    if (!el) {
      el = document.createElement('div');
      el.id = WATERMARK_ID;
      el.setAttribute('aria-hidden', 'true');
      document.body.appendChild(el);
    }
    el.style.backgroundImage = buildWatermarkDataUri(currentEmail);

    if (!watermarkObserver) {
      watermarkObserver = new MutationObserver(() => {
        if (isProtected && !isCapacitorNative() && currentEmail && !document.getElementById(WATERMARK_ID)) {
          renderWatermark();
        }
      });
      watermarkObserver.observe(document.body, { childList: true });
    }
  }

  function applyDomProtection(enabled) {
    ensureStylesInjected();
    const root = document.documentElement;
    if (root) {
      root.classList.toggle('screenshot-protected', enabled);
    }
    if (document.body) {
      document.body.classList.toggle('screenshot-protected', enabled);
      renderWatermark();
    }
  }

  function isEditableTarget(target) {
    if (!target || !(target instanceof Element)) return false;
    return !!target.closest('input, textarea, select, [contenteditable="true"]');
  }

  function handleKeyEvent(e) {
    if (!isProtected) return;

    const key = (e.key || '').toLowerCase();
    const isPrintScreen = e.key === 'PrintScreen' || e.keyCode === 44;

    if (isPrintScreen) {
      e.preventDefault();
      e.stopPropagation();
      flashPrivacyCurtain();
      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        navigator.clipboard.writeText('').catch(() => {});
      }
      return;
    }

    // Block Print (Ctrl/Cmd+P), Save (Ctrl/Cmd+S), View Source (Ctrl/Cmd+U),
    // and browser screenshot shortcut (Ctrl/Cmd+Shift+S)
    if ((e.ctrlKey || e.metaKey) && (key === 'p' || key === 's' || key === 'u')) {
      e.preventDefault();
      e.stopPropagation();
      if (key === 'p' || (e.shiftKey && key === 's')) {
        flashPrivacyCurtain();
      }
    }
  }

  function handleContextMenu(e) {
    if (!isProtected) return;
    if (isEditableTarget(e.target)) return;
    e.preventDefault();
  }

  function syncScreenshotProtection(userOrEmail) {
    currentEmail = normalizeEmail(userOrEmail);
    isProtected = !isScreenshotAllowedForEmail(currentEmail);

    applyDomProtection(isProtected);
    applyNativeProtection(isProtected);

    return !isProtected;
  }

  // Register web event deterrents once
  document.addEventListener('keydown', handleKeyEvent, true);
  document.addEventListener('keyup', handleKeyEvent, true);
  document.addEventListener('contextmenu', handleContextMenu, true);

  // Apply fail-closed state immediately on load
  applyDomProtection(true);
  applyNativeProtection(true);

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      applyDomProtection(isProtected);
      applyNativeProtection(isProtected);
    });
  }

  window.isScreenshotAllowedForEmail = isScreenshotAllowedForEmail;
  window.syncScreenshotProtection = syncScreenshotProtection;
})();
