import './style.css';
import portfolioData from './data/portfolio.json';
import {
  bindPointerTilt,
  initScrollProgress,
  initScrollReveals,
  initHeroLayeredMotion,
  mountEngineeringCore3D,
  prefersReducedMotion,
  subscribeGraphicsCapabilities
} from './motion.js';

const $ = (selector, context = document) => context.querySelector(selector);
const $$ = (selector, context = document) => [...context.querySelectorAll(selector)];

const cleanText = (str = '') =>
  String(str)
    .replaceAll('Â·', '·')
    .replaceAll('â€“', '–')
    .replaceAll('â€”', '—')
    .replaceAll('â†’', '→')
    .replaceAll('â†—', '↗')
    .replaceAll('âŒ˜', '⌘')
    .replaceAll('Ã—', '×')
    .replaceAll('Â©', '©');

const escapeHtml = (str = '') =>
  String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

const sanitizeText = (str = '') => escapeHtml(cleanText(str));

const safeUrl = (url = '') => {
  const trimmed = String(url).trim();
  if (!trimmed) return '#';
  if (/^(https?:|\/|mailto:|tel:|#)/i.test(trimmed)) {
    return escapeHtml(trimmed);
  }
  return '#';
};

const safeStorage = {
  get(key, fallback = null) {
    try {
      return localStorage.getItem(key) ?? fallback;
    } catch {
      return fallback;
    }
  },
  set(key, val) {
    try {
      localStorage.setItem(key, String(val));
    } catch {}
  }
};

/* -------------------------------------------------------------
   00. Sensory UI: Tactile Audio Synthesizer & Haptics (Web Audio API)
------------------------------------------------------------- */
class TactileAudioEngine {
  constructor() {
    this.ctx = null;
    this.isMuted = safeStorage.get('piyush_audio_muted', 'true') === 'true';
  }

  initContext() {
    if (!this.ctx && typeof window !== 'undefined') {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  toggleSound() {
    this.initContext();
    this.isMuted = !this.isMuted;
    safeStorage.set('piyush_audio_muted', String(this.isMuted));
    this.updateSoundUi();
    if (!this.isMuted) {
      this.playClick();
    }
    this.triggerHaptic(10);
    return !this.isMuted;
  }

  updateSoundUi() {
    const icon = $('#sound-icon');
    const label = $('#sound-label');
    const heroBtn = $('#hero-sound-toggle');
    const heroText = $('.hero-sound-text');
    const heroDot = $('.sound-status-dot');

    if (heroBtn) {
      heroBtn.setAttribute('aria-pressed', String(!this.isMuted));
    }
    if (this.isMuted) {
      if (icon) icon.textContent = '🔇';
      if (label) label.textContent = 'MUTED';
      if (heroText) heroText.textContent = 'AUDIO OFF';
      if (heroDot) heroDot.classList.add('is-muted');
    } else {
      if (icon) icon.textContent = '🔊';
      if (label) label.textContent = 'SOUND';
      if (heroText) heroText.textContent = 'AUDIO ON';
      if (heroDot) heroDot.classList.remove('is-muted');
    }
  }

  playClick() {
    if (this.isMuted) return;
    this.initContext();
    if (!this.ctx) return;

    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      const filter = this.ctx.createBiquadFilter();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(1400, now);
      osc.frequency.exponentialRampToValueAtTime(320, now + 0.015);

      filter.type = 'highpass';
      filter.frequency.setValueAtTime(800, now);

      gain.gain.setValueAtTime(0.045, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.02);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(now);
      osc.stop(now + 0.025);
    } catch {
      // Audio fallback silent
    }
  }

  playWhoosh() {
    if (this.isMuted) return;
    this.initContext();
    if (!this.ctx) return;

    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      const filter = this.ctx.createBiquadFilter();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(280, now);
      osc.frequency.exponentialRampToValueAtTime(60, now + 0.16);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(450, now);

      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(now);
      osc.stop(now + 0.2);
    } catch {
      // Audio fallback silent
    }
  }

  playTick() {
    if (this.isMuted) return;
    this.initContext();
    if (!this.ctx) return;

    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'square';
      osc.frequency.setValueAtTime(880, now);
      gain.gain.setValueAtTime(0.012, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.008);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(now);
      osc.stop(now + 0.01);
    } catch {}
  }

  playChime() {
    if (this.isMuted) return;
    this.initContext();
    if (!this.ctx) return;

    try {
      const now = this.ctx.currentTime;
      [523.25, 659.25, 783.99].forEach((freq, i) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + i * 0.04);
        gain.gain.setValueAtTime(0.035, now + i * 0.04);
        gain.gain.exponentialRampToValueAtTime(0.0005, now + i * 0.04 + 0.35);

        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now + i * 0.04);
        osc.stop(now + i * 0.04 + 0.38);
      });
    } catch {}
  }

  triggerHaptic(duration = 10) {
    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      try {
        navigator.vibrate(duration);
      } catch {}
    }
  }
}

const audio = new TactileAudioEngine();

let deferredInstallPrompt = null;
let activeArmCleanup = null;

document.addEventListener('DOMContentLoaded', () => {
  audio.updateSoundUi();
  initSoundToggles();
  initProfileData();
  initDevBadge();
  initProjectExhibition();
  initExperienceSection();
  initPeriodicTechMatrix();
  initContactSection();
  initPixarAvatarInteraction();
  initPortraitInteraction();
  initHeroLayeredMotion();
  subscribeGraphicsCapabilities(() => {});
  mountEngineeringCore3D($('#hero-core-3d-mount'));
  initScrollProgress($('#scroll-progress-bar'));
  initScrollReveals();
  initPwaInstall();
  initNavigationHighlighting();
  initScrollHeader();
  initDialogHandlers();
  initCommandPalette();
  initOfflineBanner();
  initServiceWorker();
  initInteractiveAudioListeners();
});

/* -------------------------------------------------------------
   01. Sound Toggles & Interactive Listeners
------------------------------------------------------------- */
function initSoundToggles() {
  const topBtn = $('#sound-toggle-btn');
  const heroBtn = $('#hero-sound-toggle');

  const handleToggle = () => audio.toggleSound();

  if (topBtn) topBtn.addEventListener('click', handleToggle);
  if (heroBtn) heroBtn.addEventListener('click', handleToggle);

  // Resume AudioContext on first interaction
  const resumeFirstGesture = () => {
    audio.initContext();
    window.removeEventListener('pointerdown', resumeFirstGesture);
    window.removeEventListener('keydown', resumeFirstGesture);
  };
  window.addEventListener('pointerdown', resumeFirstGesture, { once: true });
  window.addEventListener('keydown', resumeFirstGesture, { once: true });
}

function initInteractiveAudioListeners() {
  // Bind click sounds to interactive controls
  document.addEventListener('click', (e) => {
    const interactive = e.target.closest('button, .nav-link, .contact-pill-btn, .action-btn, .tech-filter-btn, .tech-element-card');
    if (interactive && !interactive.id?.includes('sound-toggle')) {
      audio.playClick();
      audio.triggerHaptic(10);
    }
  });
}

/* -------------------------------------------------------------
   02. Profile Facts
------------------------------------------------------------- */
function initProfileData() {
  const { profile, education } = portfolioData;

  const facts = [
    ['EDUCATION', cleanText(`${education.degree} (${education.period}) · ${education.institution}`)],
    ['ACADEMICS & HONORS', cleanText(`${education.grade} · ${education.achievements}`)],
    ['LEADERSHIP', cleanText(education.leadership)],
    ['LOCATION & AVAILABILITY', cleanText(`${profile.location} · Open to Internships`)]
  ];

  const factsContainer = $('#profile-facts');
  if (factsContainer) {
    factsContainer.innerHTML = facts
      .map(
        ([label, value]) => `
      <article class="fact-card">
        <span class="fact-label">${sanitizeText(label)}</span>
        <strong class="fact-value">${sanitizeText(value)}</strong>
      </article>`
      )
      .join('');
  }
  const achievementsContainer = $('#achievements-strip-grid');
  if (achievementsContainer && Array.isArray(portfolioData.achievements)) {
    achievementsContainer.innerHTML = portfolioData.achievements
      .map((ach) => {
        const actionHtml = ach.caseId
          ? `<button type="button" class="achievement-case-link" data-open-case="${escapeHtml(ach.caseId)}">View Related Case Study →</button>`
          : '';
        return `
        <article class="achievement-card">
          <div class="achievement-top">
            <span class="achievement-tag">${sanitizeText(ach.tag)}</span>
            <strong class="achievement-metric">${sanitizeText(ach.metric)}</strong>
          </div>
          <h3 class="achievement-title">${sanitizeText(ach.title)}</h3>
          <p class="achievement-detail">${sanitizeText(ach.detail)}</p>
          ${actionHtml}
        </article>`;
      })
      .join('');
  }
}

/* -------------------------------------------------------------
   03. Redesigned Engineering Identity Card (A10)
------------------------------------------------------------- */
function initDevBadge() {
  const badge = $('#dev-id-badge');
  const glare = $('#badge-glare');
  if (!badge) return;

  bindPointerTilt(badge, {
    maxDeg: 4,
    perspective: 950,
    onMoveExtra: (px, py) => {
      if (glare) {
        glare.style.opacity = '1';
        glare.style.background = `radial-gradient(circle at ${Math.round(px * 100)}% ${Math.round(py * 100)}%, rgba(49, 85, 223, 0.14) 0%, rgba(255, 255, 255, 0) 68%)`;
      }
    },
    onLeaveExtra: () => {
      if (glare) glare.style.opacity = '0';
    }
  });
}

/* -------------------------------------------------------------
   05. Periodic Table of Tech (<app-tech-matrix>)
------------------------------------------------------------- */
const periodicElements = Array.isArray(portfolioData.skills) ? portfolioData.skills : [];

const techLogoMap = {
  Js: `<svg viewBox="0 0 32 32" width="28" height="28"><rect width="32" height="32" rx="4" fill="#F7DF1E"/><path d="M18.5 19.5c0 3.2 2 4.5 4.5 4.5 1.8 0 3.2-.8 3.8-1.8l-2.2-1.3c-.4.7-1 1-1.6 1-1 0-1.7-.6-1.7-2.1V12h-2.8v7.5zm-8.8 1.8c.8.6 1.8 1.1 2.9 1.1 1.4 0 2.2-.7 2.2-1.7 0-1-.7-1.5-2.2-2.1-2.2-.8-3.4-1.8-3.4-3.6 0-2 1.6-3.4 3.9-3.4 1.4 0 2.4.4 3.1.9l-1 2.1c-.6-.4-1.3-.7-2.1-.7-1 0-1.5.5-1.5 1.2 0 .9.7 1.3 2.2 1.9 2.2.9 3.5 1.9 3.5 3.8 0 2.2-1.7 3.6-4.4 3.6-1.6 0-2.9-.5-3.8-1.1l1.1-2z" fill="#000"/></svg>`,
  Ts: `<svg viewBox="0 0 32 32" width="28" height="28"><rect width="32" height="32" rx="4" fill="#3178C6"/><path d="M12.5 13.8v9.7H9.8v-9.7H6v-2.3h10.3v2.3h-3.8zm5.5 7.5c.8.6 1.8 1.1 2.9 1.1 1.4 0 2.2-.7 2.2-1.7 0-1-.7-1.5-2.2-2.1-2.2-.8-3.4-1.8-3.4-3.6 0-2 1.6-3.4 3.9-3.4 1.4 0 2.4.4 3.1.9l-1 2.1c-.6-.4-1.3-.7-2.1-.7-1 0-1.5.5-1.5 1.2 0 .9.7 1.3 2.2 1.9 2.2.9 3.5 1.9 3.5 3.8 0 2.2-1.7 3.6-4.4 3.6-1.6 0-2.9-.5-3.8-1.1l1.1-2z" fill="#fff"/></svg>`,
  Py: `<svg viewBox="0 0 32 32" width="28" height="28"><path d="M15.9 4c-5.8 0-5.4 2.5-5.4 2.5l.01 2.6h5.5v.8H8.3S4 9.4 4 15.3c0 5.8 3.8 5.6 3.8 5.6h2.3v-3.2s-.1-3.8 3.7-3.8h5.6s3.6.1 3.6-3.5V6.7S23.5 4 15.9 4zm-2.8 1.8a1.2 1.2 0 110 2.4 1.2 1.2 0 010-2.4z" fill="#3776AB"/><path d="M16.1 28c5.8 0 5.4-2.5 5.4-2.5l-.01-2.6h-5.5v-.8h7.7s4.3.5 4.3-5.4c0-5.8-3.8-5.6-3.8-5.6h-2.3v3.2s.1 3.8-3.7 3.8h-5.6s-3.6-.1-3.6 3.5v3.7s-.5 2.7 7.1 2.7zm2.8-1.8a1.2 1.2 0 110-2.4 1.2 1.2 0 010 2.4z" fill="#FFD438"/></svg>`,
  Jv: `<svg viewBox="0 0 32 32" width="28" height="28"><path d="M13 22c5 0 8-1 11-4-2 .8-5 1.2-8 1.2-4 0-6-.7-8-1.8 1.2 2.2 3.6 4.6 5 4.6zm-1-3.5c4 0 7-.8 10-3-2 .5-4 .8-6.5.8-3 0-5-.5-7-1.3.8 1.8 2.3 3.5 3.5 3.5zm7-7.5s2 1.5 0 3c3-.5 4.5-2.5 2-4-3-1.8-6 0-6 0s2-1 4 1zm-4.5 4.5c2.5 0 5-.5 7.5-1.5-2-.5-4-.8-6.5-.8-3 0-5 .4-7 1.2.9 1 3.5 1.1 6 1.1zM24 24c-8 3-17 0-17 0 3 .8 7 1.2 11 1 4-.2 7-1 7-1z" fill="#EA2D2E"/></svg>`,
  Sq: `<svg viewBox="0 0 32 32" width="28" height="28"><ellipse cx="16" cy="8" rx="10" ry="4" fill="#0284c7"/><path d="M6 8v7c0 2.2 4.5 4 10 4s10-1.8 10-4V8" fill="none" stroke="#0284c7" stroke-width="2.2"/><path d="M6 15v7c0 2.2 4.5 4 10 4s10-1.8 10-4v-7" fill="none" stroke="#0284c7" stroke-width="2.2"/></svg>`,
  Re: `<svg viewBox="0 0 32 32" width="28" height="28"><ellipse cx="16" cy="16" rx="12" ry="4.5" fill="none" stroke="#00D8FF" stroke-width="1.8" transform="rotate(30 16 16)"/><ellipse cx="16" cy="16" rx="12" ry="4.5" fill="none" stroke="#00D8FF" stroke-width="1.8" transform="rotate(90 16 16)"/><ellipse cx="16" cy="16" rx="12" ry="4.5" fill="none" stroke="#00D8FF" stroke-width="1.8" transform="rotate(150 16 16)"/><circle cx="16" cy="16" r="2.2" fill="#00D8FF"/></svg>`,
  C: `<svg viewBox="0 0 32 32" width="26" height="26"><rect width="32" height="32" rx="4" fill="#00599C"/><text x="16" y="21" font-family="monospace" font-weight="800" font-size="13" fill="#fff" text-anchor="middle">C++</text></svg>`,
  Dt: `<svg viewBox="0 0 32 32" width="26" height="26"><path d="M9 9l7-4 11 11-5 5-6 6-7-7V9z" fill="#0175C2"/><path d="M9 9l13 13-6 5-7-7V9z" fill="#13B9FD"/></svg>`,
  Nx: `<svg viewBox="0 0 32 32" width="26" height="26"><circle cx="16" cy="16" r="13" fill="#151719"/><path d="M11 22V10l11 14M20 10v8" stroke="#fff" stroke-width="2.2" fill="none" stroke-linecap="round"/></svg>`,
  Fl: `<svg viewBox="0 0 32 32" width="26" height="26"><path d="M18 4L7 15l3.5 3.5L25 4h-7zm0 11.5L12 21.5l3.5 3.5 9.5-9.5H18zm-2.5 9.5l3.5 3.5H25l-6-6-3.5 2.5z" fill="#02569B"/></svg>`,
  Rb: `<svg viewBox="0 0 32 32" width="26" height="26"><rect width="32" height="32" rx="6" fill="#151719"/><path d="M9 24h14M13 24V16l6-6 4 3" stroke="#3155df" stroke-width="2.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/><circle cx="13" cy="16" r="2.2" fill="#fff"/><circle cx="19" cy="10" r="2.2" fill="#fff"/></svg>`,
  Io: `<svg viewBox="0 0 32 32" width="26" height="26"><rect x="8" y="8" width="16" height="16" rx="3" fill="#151719"/><circle cx="16" cy="16" r="4" fill="#3155df"/><path d="M12 4v4m8-4v4M12 24v4m8-4v4M4 12h4m-4 8h4M24 12h4m-4 8h4" stroke="#646a73" stroke-width="2" stroke-linecap="round"/></svg>`,
  Vt: `<svg viewBox="0 0 32 32" width="26" height="26"><path d="M26.8 5.5L16.5 27 6.2 5.5l9.2 1.8 11.4-1.8z" fill="#41D1FF"/><path d="M22 4.5L16 17l-3-4.5L17.5 4l4.5.5z" fill="#BD34FE"/><path d="M16 17l-2 5 2.5-3.5L16 17z" fill="#FFD859"/></svg>`,
  Tw: `<svg viewBox="0 0 32 32" width="28" height="28"><path d="M16 9c-3 0-5.5 1.5-6.5 4.5 1.2-1.5 2.6-2 4-1.5 1 .3 1.7 1.1 2.5 1.9C17.3 15.2 19 17 22.5 17c3 0 5.5-1.5 6.5-4.5-1.2 1.5-2.6 2-4 1.5-1-.3-1.7-1.1-2.5-1.9C21.2 10.8 19.5 9 16 9zm-6.5 8c-3 0-5.5 1.5-6.5 4.5 1.2-1.5 2.6-2 4-1.5 1 .3 1.7 1.1 2.5 1.9C10.8 23.2 12.5 25 16 25c3 0 5.5-1.5 6.5-4.5-1.2 1.5-2.6 2-4 1.5-1-.3-1.7-1.1-2.5-1.9C14.7 18.8 13 17 9.5 17z" fill="#06B6D4"/></svg>`,
  Cs: `<svg viewBox="0 0 32 32" width="28" height="28"><path d="M6 4l2.2 21.8L16 28.5l7.8-2.7L26 4H6z" fill="#1572B6"/><path d="M16 6.2v20l6.2-2.1 1.7-17.9H16z" fill="#33A9DC"/><path d="M16 11.5h-5.2l.3 3h4.9v-3zm0 6h-3.4l.2 2.5 3.2.9v-3.4zm0-9h8.3l-.3 3H16v-3zm0 6h5.8l-.5 5.5-5.3 1.5v-7z" fill="#fff"/></svg>`,
  Lf: `<svg viewBox="0 0 32 32" width="28" height="28"><path d="M25 6c-8 0-16 8-16 18 0 2 1 3 3 3 8 0 17-9 17-19 0-1-.8-2-4-2zm-6 17c-3-2-6-5-7-9 4 1 8 4 10 7-1 1-2 2-3 2z" fill="#199900"/></svg>`,
  Nd: `<svg viewBox="0 0 32 32" width="28" height="28"><path d="M16 4l10.4 6v12L16 28 5.6 22V10L16 4z" fill="#539E43"/><path d="M13.5 11v10h2.5v-5.5l3 5.5h2.5V11H19v5.5l-3-5.5h-2.5z" fill="#fff"/></svg>`,
  Ex: `<svg viewBox="0 0 32 32" width="28" height="28"><rect width="32" height="32" rx="6" fill="#1e293b"/><text x="16" y="21" font-family="sans-serif" font-weight="900" font-size="13" fill="#fff" text-anchor="middle">ex</text></svg>`,
  Ap: `<svg viewBox="0 0 32 32" width="28" height="28"><circle cx="8" cy="16" r="4" fill="#0ea5e9"/><circle cx="24" cy="9" r="4" fill="#10b981"/><circle cx="24" cy="23" r="4" fill="#8b5cf6"/><path d="M12 16h8m-3-4l4 4-4 4" fill="none" stroke="#64748b" stroke-width="2.2" stroke-linecap="round"/></svg>`,
  Jw: `<svg viewBox="0 0 32 32" width="28" height="28"><path d="M16 4l9 4v7c0 6-4 11-9 13-5-2-9-7-9-13V8l9-4z" fill="#7c3aed"/><circle cx="16" cy="15" r="3" fill="#fff"/><path d="M16 18v3" stroke="#fff" stroke-width="2.5" stroke-linecap="round"/></svg>`,
  Tf: `<svg viewBox="0 0 32 32" width="28" height="28"><path d="M16 5l8 4.6v9.2L16 23.4V5z" fill="#FF6F00"/><path d="M16 5L8 9.6v9.2l8 4.6V5z" fill="#FFA800"/><path d="M16 14.2l5.5-3.2v6.4L16 20.6v-6.4z" fill="#FF8F00"/></svg>`,
  Ge: `<svg viewBox="0 0 32 32" width="28" height="28"><path d="M16 4c.5 6 5.5 11 11.5 11.5-6 .5-11 5.5-11.5 11.5-.5-6-5.5-11-11.5-11.5 6-.5 11-5.5 11.5-11.5z" fill="url(#geminiGrad)"/><defs><linearGradient id="geminiGrad" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#4E82EE"/><stop offset="50%" stop-color="#9B72CF"/><stop offset="100%" stop-color="#D96570"/></linearGradient></defs></svg>`,
  Cv: `<svg viewBox="0 0 32 32" width="28" height="28"><circle cx="16" cy="10" r="5" fill="#EF4444"/><circle cx="10" cy="21" r="5" fill="#10B981"/><circle cx="22" cy="21" r="5" fill="#3B82F6"/><circle cx="16" cy="10" r="2.2" fill="#fff"/><circle cx="10" cy="21" r="2.2" fill="#fff"/><circle cx="22" cy="21" r="2.2" fill="#fff"/></svg>`,
  Dk: `<svg viewBox="0 0 32 32" width="28" height="28"><path d="M28 17.5c-.8 0-1.5.3-2 .8-.7-.4-1.7-.6-2.7-.4l-.8-2h-3v2.8H7c-1.8 0-3 1.2-3 3 0 4.5 4.5 7.5 12 7.5s12.5-4 13-9.5c0-.4-.4-.8-.9-.8h-.1z" fill="#1D63ED"/><rect x="8" y="14" width="2.4" height="2" fill="#1D63ED"/><rect x="11.2" y="14" width="2.4" height="2" fill="#1D63ED"/><rect x="14.4" y="14" width="2.4" height="2" fill="#1D63ED"/><rect x="11.2" y="11.2" width="2.4" height="2" fill="#1D63ED"/><rect x="14.4" y="11.2" width="2.4" height="2" fill="#1D63ED"/></svg>`,
  Aw: `<svg viewBox="0 0 32 32" width="28" height="28"><path d="M7 19c6 4.5 12 4.5 18 0" stroke="#FF9900" stroke-width="2.5" fill="none" stroke-linecap="round"/><path d="M23 16.5l2.5 2.5-3 1" fill="#FF9900"/><text x="16" y="14" font-family="sans-serif" font-weight="900" font-size="9" fill="#232F3E" text-anchor="middle">AWS</text></svg>`,
  Lx: `<svg viewBox="0 0 32 32" width="28" height="28"><ellipse cx="16" cy="18" rx="8" ry="9" fill="#111"/><ellipse cx="16" cy="19" rx="5.5" ry="6.5" fill="#fff"/><circle cx="13" cy="11" r="1.5" fill="#111"/><circle cx="19" cy="11" r="1.5" fill="#111"/><path d="M14 13.5c1 .8 3 .8 4 0l-2 3-2-3z" fill="#FFA500"/><path d="M9 25c2 1 5 1 6 0m2 0c2 1 5 1 6 0" stroke="#FFA500" stroke-width="2" stroke-linecap="round"/></svg>`,
  Gt: `<svg viewBox="0 0 32 32" width="28" height="28"><path d="M27 14.5l-9.5-9.5c-.8-.8-2-.8-2.8 0l-9.5 9.5c-.8.8-.8 2 0 2.8l9.5 9.5c.8.8 2 .8 2.8 0l9.5-9.5c.8-.8.8-2 0-2.8z" fill="#F05032"/><circle cx="13" cy="14" r="2" fill="#fff"/><circle cx="19" cy="12" r="2" fill="#fff"/><circle cx="19" cy="20" r="2" fill="#fff"/><path d="M13 14h3v6h3m-3-6v-2h3" stroke="#fff" stroke-width="1.6" fill="none"/></svg>`,
  Ci: `<svg viewBox="0 0 32 32" width="28" height="28"><circle cx="16" cy="16" r="10" fill="none" stroke="#10b981" stroke-width="2.5" stroke-dasharray="14 4"/><circle cx="16" cy="16" r="4" fill="#10b981"/><path d="M16 6v3m0 14v3m10-10h-3M9 16H6" stroke="#10b981" stroke-width="2.5" stroke-linecap="round"/></svg>`,
  Pg: `<svg viewBox="0 0 32 32" width="28" height="28"><path d="M16 5c-5.5 0-9 4-9 8.5 0 3 1.5 5.5 4 7v4.5l3-2h2c5.5 0 9-4 9-8.5S21.5 5 16 5z" fill="#336791"/><path d="M14 11a1.5 1.5 0 110 3 1.5 1.5 0 010-3zm6 0a1.5 1.5 0 110 3 1.5 1.5 0 010-3z" fill="#fff"/></svg>`,
  Sb: `<svg viewBox="0 0 32 32" width="28" height="28"><path d="M17.5 4.5l-9 12.5h8.5l-3 10.5 11-14h-8.5l3-9z" fill="#3ECF8E"/></svg>`,
  Mg: `<svg viewBox="0 0 32 32" width="28" height="28"><path d="M16 4s6 6 6 12c0 4.5-3 8-6 12-3-4-6-7.5-6-12 0-6 6-12 6-12z" fill="#47A248"/><path d="M16 6v21c-.5-.5-1-1.2-1-2 0-3 1-8 1-19z" fill="#3FA037"/></svg>`,
  Fs: `<svg viewBox="0 0 32 32" width="28" height="28"><path d="M7 23l1.5-15.5 5 5L7 23z" fill="#FFA000"/><path d="M16.5 4.5L7 23l18-3.5L16.5 4.5z" fill="#FFC400"/><path d="M25 19.5l-3.5-13L7 23l18-3.5z" fill="#FF8F00"/></svg>`
};

const skillCategories = [
  { key: 'ALL', label: 'All' },
  { key: 'LANGUAGES', label: 'Languages' },
  { key: 'FRONTEND', label: 'Frontend' },
  { key: 'BACKEND', label: 'Backend & APIs' },
  { key: 'AI_ML', label: 'AI & ML' },
  { key: 'DATABASES', label: 'Databases' },
  { key: 'CLOUD_DEVOPS', label: 'Cloud & DevOps' },
  { key: 'ROBOTICS_CORE', label: 'Robotics & Core' }
];

function initPeriodicTechMatrix() {
  const grid = $('#periodic-tech-grid');
  const filterBar = $('#tech-filter-bar');
  const panel = $('#element-inspector-panel');
  if (!grid || !filterBar || !panel) return;

  let activeFilter = 'ALL';
  let selectedSkillId = periodicElements[0]?.id || null;

  const allowFineTilt =
    typeof window !== 'undefined' &&
    window.matchMedia('(pointer: fine) and (hover: hover)').matches &&
    !window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function getFilteredSkills() {
    return activeFilter === 'ALL'
      ? periodicElements
      : periodicElements.filter((s) => s.cat === activeFilter);
  }

  function renderFilterBar() {
    filterBar.innerHTML = skillCategories
      .map((cat) => {
        const count =
          cat.key === 'ALL'
            ? periodicElements.length
            : periodicElements.filter((s) => s.cat === cat.key).length;
        const active = activeFilter === cat.key;
        return `
          <button
            class="tech-filter-btn ${active ? 'is-active' : ''}"
            data-tech-filter="${escapeHtml(cat.key)}"
            type="button"
            aria-pressed="${String(active)}"
          >${sanitizeText(cat.label)} <span class="filter-count">[${count}]</span></button>`;
      })
      .join('');
  }

  function renderInspector(skill) {
    if (!skill) {
      panel.innerHTML = `<div class="inspector-empty">Select a technology tile to inspect its verified project and engineering evidence.</div>`;
      return;
    }

    const catLabel = skillCategories.find((c) => c.key === skill.cat)?.label || skill.cat;
    const logoSvg = techLogoMap[skill.sym] || `<span class="skill-fallback-sym">${sanitizeText(skill.sym)}</span>`;
    const relatedProjects = (skill.projectIds || [])
      .map((pid) => portfolioData.projects.find((p) => p.id === pid))
      .filter(Boolean);

    const expHtml = skill.experienceRef
      ? `<div class="inspector-exp-box">
          <span class="inspector-sub-label">VERIFIED INTERNSHIP EXPERIENCE</span>
          <p class="inspector-exp-text">${sanitizeText(skill.experienceRef)}</p>
        </div>`
      : '';

    const evidenceMapHtml = relatedProjects.length
      ? `<div class="evidence-map">
          <span class="inspector-sub-label">SKILL-TO-PROJECT EVIDENCE MAP</span>
          <div class="evidence-map-diagram" role="region" aria-label="Verified projects using ${sanitizeText(skill.name)}">
            <div class="evidence-origin-node">
              <span class="evidence-node-sym">${sanitizeText(skill.sym)}</span>
              <span class="evidence-node-name">${sanitizeText(skill.name)}</span>
            </div>
            <div class="evidence-links-col">
              ${relatedProjects
                .map(
                  (proj) => `
                <button type="button" class="evidence-project-node" data-open-case="${escapeHtml(proj.id)}">
                  <span class="evidence-arrow" aria-hidden="true">→</span>
                  <span class="evidence-proj-info">
                    <strong>${sanitizeText(proj.title)}</strong>
                    <small>${sanitizeText(proj.projectType || proj.category)}</small>
                  </span>
                </button>`
                )
                .join('')}
            </div>
          </div>
        </div>`
      : `<div class="evidence-map">
          <span class="inspector-sub-label">EVIDENCE CONTEXT</span>
          <p class="inspector-empty-note">${
            skill.experienceRef
              ? 'Verified via MCMH HealthTech Solutions internship workflows.'
              : 'Documented in academic coursework and resume credentials.'
          }</p>
        </div>`;

    panel.innerHTML = `
      <div class="inspector-card">
        <div class="inspector-head">
          <div class="inspector-icon-box">${logoSvg}</div>
          <div class="inspector-title-wrap">
            <div class="inspector-badges">
              <span class="inspector-cat-pill">${sanitizeText(catLabel)}</span>
              <span class="inspector-evidence-pill">${sanitizeText(skill.evidenceType || 'Project-Proven')}</span>
            </div>
            <h3 class="inspector-name">${sanitizeText(skill.name)}</h3>
          </div>
        </div>

        <p class="inspector-usage">${sanitizeText(skill.role)}</p>
        ${expHtml}
        ${evidenceMapHtml}
      </div>`;
  }

  let tileTiltUnsubs = [];

  function renderGrid() {
    const filtered = getFilteredSkills();
    if (!filtered.length) {
      grid.innerHTML = `<div class="skills-empty-state">No skills found in this category.</div>`;
      renderInspector(null);
      return;
    }

    if (!filtered.some((s) => s.id === selectedSkillId)) {
      selectedSkillId = filtered[0].id;
    }

    grid.innerHTML = filtered
      .map((skill) => {
        const isSelected = skill.id === selectedSkillId;
        const logoSvg = techLogoMap[skill.sym] || `<span class="skill-fallback-sym">${sanitizeText(skill.sym)}</span>`;
        const catLabel = skillCategories.find((c) => c.key === skill.cat)?.label || skill.cat;

        return `
          <button
            type="button"
            class="skill-tile ${isSelected ? 'is-selected' : ''}"
            data-skill-id="${escapeHtml(skill.id)}"
            data-cat="${escapeHtml(skill.cat)}"
            aria-pressed="${String(isSelected)}"
          >
            <div class="skill-tile-top">
              <span class="skill-tile-icon">${logoSvg}</span>
              <span class="skill-tile-sym">${sanitizeText(skill.sym)}</span>
            </div>
            <span class="skill-tile-name">${sanitizeText(skill.name)}</span>
            <span class="skill-tile-cat">${sanitizeText(catLabel)}</span>
          </button>`;
      })
      .join('');

    const activeSkill = filtered.find((s) => s.id === selectedSkillId) || filtered[0];
    renderInspector(activeSkill);

    if (tileTiltUnsubs.length) {
      tileTiltUnsubs.forEach((u) => u());
      tileTiltUnsubs = [];
    }
    $$('.skill-tile', grid).forEach((tile) => {
      tileTiltUnsubs.push(bindPointerTilt(tile, { maxDeg: 3, perspective: 600 }));
    });
  }

  function selectSkillById(skillId) {
    const skill = periodicElements.find((s) => s.id === skillId);
    if (!skill) return;
    if (activeFilter !== 'ALL' && skill.cat !== activeFilter) {
      activeFilter = 'ALL';
      renderFilterBar();
    }
    selectedSkillId = skill.id;
    renderGrid();
  }

  window.__selectSkillById = selectSkillById;

  grid.addEventListener('click', (e) => {
    const tile = e.target.closest('[data-skill-id]');
    if (!tile) return;
    selectedSkillId = tile.dataset.skillId;
    renderGrid();
    audio.playClick();
  });

  filterBar.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-tech-filter]');
    if (!btn) return;
    activeFilter = btn.dataset.techFilter;
    renderFilterBar();
    renderGrid();
    audio.playClick();
  });

  renderFilterBar();
  renderGrid();
}

/* -------------------------------------------------------------
   06. Unified Engineering Exhibition, Diagrams & Living Graphics
------------------------------------------------------------- */
function renderArchitectureDiagram(project) {
  const nodes = Array.isArray(project.architectureNodes) ? project.architectureNodes : [];
  if (!nodes.length) {
    return `<pre class="case-code-block"><code>${sanitizeText(project.architecture)}</code></pre>`;
  }

  return `
    <div class="arch-diagram" role="img" aria-label="System architecture flow: ${sanitizeText(project.architecture)}">
      ${nodes
        .map(
          (node, idx) => `
        <div class="arch-node">
          <span class="arch-node-title">${sanitizeText(node.label)}</span>
          <span class="arch-node-sub">${sanitizeText(node.sub)}</span>
        </div>
        ${
          idx < nodes.length - 1
            ? `<div class="arch-connector" aria-hidden="true">
                <svg viewBox="0 0 36 16" width="36" height="16">
                  <line x1="2" y1="8" x2="28" y2="8" class="arch-line" />
                  <polyline points="24,4 30,8 24,12" fill="none" class="arch-arrow" />
                </svg>
              </div>`
            : ''
        }`
        )
        .join('')}
    </div>`;
}

function renderLivingGraphic(project, compact = false) {
  if (!project.livingGraphic) return '';

  const tag = `<span class="living-badge">ILLUSTRATIVE PIPELINE · DEMO VISUAL</span>`;

  if (project.livingGraphic === 'chord-map') {
    return `
      <div class="living-graphic living-chord ${compact ? 'is-compact' : ''}" data-living-observe>
        ${tag}
        <svg viewBox="0 0 320 110" class="living-svg" aria-label="Illustrative CHORD multi-tier dispatch coordination flow">
          <path d="M 48 68 Q 160 18 272 58" class="flow-path" fill="none" />
          <path d="M 48 68 Q 160 95 272 58" class="flow-path flow-path-alt" fill="none" />
          <circle cx="48" cy="68" r="14" class="node-pulse" />
          <circle cx="48" cy="68" r="6" class="node-core node-alert" />
          <text x="48" y="96" text-anchor="middle" class="svg-lbl">CITIZEN SOS</text>

          <circle cx="160" cy="42" r="7" class="node-core node-accent" />
          <text x="160" y="25" text-anchor="middle" class="svg-lbl">AI TRIAGE</text>

          <circle cx="272" cy="58" r="8" class="node-core node-ink" />
          <text x="272" y="84" text-anchor="middle" class="svg-lbl">DDMA COMMAND</text>
        </svg>
      </div>`;
  }

  if (project.livingGraphic === 'onemeal-flow') {
    return `
      <div class="living-graphic living-onemeal ${compact ? 'is-compact' : ''}" data-living-observe>
        ${tag}
        <div class="workflow-strip">
          <div class="wf-step"><span class="wf-dot"></span><span>Donor Post</span></div>
          <span class="wf-link"></span>
          <div class="wf-step wf-accent"><span class="wf-dot"></span><span>Gemini Vision</span></div>
          <span class="wf-link"></span>
          <div class="wf-step"><span class="wf-dot"></span><span>OSM Pickup</span></div>
        </div>
      </div>`;
  }

  if (project.livingGraphic === 'ct-pipeline') {
    return `
      <div class="living-graphic living-ct ${compact ? 'is-compact' : ''}" data-living-observe>
        <span class="living-badge">ILLUSTRATIVE ACADEMIC PIPELINE · NOT FOR CLINICAL USE</span>
        <svg viewBox="0 0 320 110" class="living-svg" aria-label="Illustrative anonymized brain CT processing and lesion mask pipeline">
          <rect x="20" y="18" width="64" height="64" rx="6" class="ct-box" />
          <circle cx="52" cy="50" r="22" class="ct-slice" />
          <ellipse cx="59" cy="46" rx="7" ry="9" class="ct-lesion" />
          <line x1="22" y1="22" x2="82" y2="22" class="ct-scanline" />
          <text x="52" y="98" text-anchor="middle" class="svg-lbl">CT SLICE</text>

          <line x1="94" y1="50" x2="128" y2="50" class="flow-path" />
          <rect x="132" y="28" width="72" height="44" rx="4" class="ct-cnn" />
          <text x="168" y="48" text-anchor="middle" class="svg-lbl-strong">TF CNN</text>
          <text x="168" y="61" text-anchor="middle" class="svg-lbl">SEGMENT</text>

          <line x1="210" y1="50" x2="240" y2="50" class="flow-path" />
          <rect x="244" y="24" width="58" height="52" rx="4" class="ct-out" />
          <text x="273" y="48" text-anchor="middle" class="svg-lbl-strong">MASK</text>
          <text x="273" y="62" text-anchor="middle" class="svg-lbl">MONGODB</text>
        </svg>
      </div>`;
  }

  if (project.livingGraphic === 'robot-arm') {
    return `
      <div class="living-graphic living-arm ${compact ? 'is-compact' : ''}" data-living-observe>
        ${tag}
        <div class="arm-preview-bar">
          <span>Flutter 3D UI → HC-05 Bluetooth → Arduino C++ → PCA9685 6-DOF Servos</span>
          <button type="button" class="arm-launch-btn" data-open-case="robo-app">Launch Interactive 6-DOF Model →</button>
        </div>
      </div>`;
  }

  if (project.livingGraphic === 'iot-telemetry') {
    return `
      <div class="living-graphic living-iot ${compact ? 'is-compact' : ''}" data-living-observe>
        <span class="living-badge">ILLUSTRATIVE TELEMETRY WAVEFORM · DEMO DATA</span>
        <svg viewBox="0 0 320 64" class="living-svg" aria-label="Illustrative IoT AC sensor waveform">
          <polyline points="0,38 35,38 50,16 65,50 80,26 95,38 140,38 158,14 176,48 194,28 212,38 260,38 278,20 296,44 320,38" fill="none" class="iot-wave" />
        </svg>
      </div>`;
  }

  return '';
}

function initProjectExhibition() {
  const featuredGrid = $('#featured-projects-grid');
  const supportingGrid = $('#supporting-projects-grid');
  const featuredHeader = $('#featured-tier-header');
  const supportingHeader = $('#supporting-tier-header');
  const filterBar = $('#work-filter-bar');
  const countAll = $('#count-all');

  if (!featuredGrid || !supportingGrid) return;

  let activeFilter = 'all';
  if (countAll) countAll.textContent = `[${portfolioData.projects.length}]`;

  function buildCard(project, isFeatured) {
    const liveBtn = project.demo
      ? `<a class="action-btn action-live" href="${safeUrl(project.demo)}" target="_blank" rel="noopener noreferrer">LIVE DEMO ↗</a>`
      : '';
    const githubBtn = project.github
      ? `<a class="action-btn action-github" href="${safeUrl(project.github)}" target="_blank" rel="noopener noreferrer">GITHUB ↗</a>`
      : '';

    const previewHtml = project.previewImage
      ? `<div class="project-media-wrap">
          <img
            src="${safeUrl(project.previewImage)}"
            alt="${sanitizeText(project.previewAlt || project.title)}"
            loading="lazy"
            width="1280"
            height="800"
            class="project-preview-img"
          />
          <span class="project-status-badge">${sanitizeText(project.status || project.projectType)}</span>
        </div>`
      : `<div class="project-media-wrap project-media-diagram">
          <span class="project-status-badge">${sanitizeText(project.status || project.projectType)}</span>
          ${renderLivingGraphic(project, true) || renderArchitectureDiagram(project)}
        </div>`;

    return `
      <article class="project-card ${isFeatured ? 'project-card-featured' : 'project-card-supporting'}" data-project-id="${escapeHtml(project.id)}">
        ${isFeatured ? previewHtml : ''}
        <div class="project-card-body">
          <div class="card-meta-bar">
            <span class="card-number">${escapeHtml(project.number)}</span>
            <span class="card-category">${sanitizeText(project.domain || project.category)}</span>
          </div>

          <h3 class="card-title">
            <button type="button" class="card-title-btn" data-open-case="${escapeHtml(project.id)}">
              ${sanitizeText(project.title)}
            </button>
          </h3>

          <p class="card-tagline">${sanitizeText(project.tagline)}</p>
          <p class="card-summary">${sanitizeText(isFeatured ? project.solution : project.summary)}</p>

          ${isFeatured && project.previewImage ? renderLivingGraphic(project, true) : ''}
          ${!isFeatured ? renderArchitectureDiagram(project) : ''}

          <div class="card-chips">
            ${project.technologies
              .slice(0, isFeatured ? 5 : 4)
              .map((tech) => `<span class="tech-chip">${sanitizeText(tech)}</span>`)
              .join('')}
          </div>

          <div class="card-action-bar">
            <button type="button" class="action-btn action-case" data-open-case="${escapeHtml(project.id)}">
              CASE STUDY →
            </button>
            ${liveBtn}
            ${githubBtn}
          </div>
        </div>
      </article>`;
  }

  function renderProjects() {
    const filtered = portfolioData.projects.filter((p) =>
      activeFilter === 'all' ? true : Array.isArray(p.filterCategories) && p.filterCategories.includes(activeFilter)
    );

    const featured = filtered.filter((p) => p.featured);
    const supporting = filtered.filter((p) => !p.featured);

    if (featuredHeader) featuredHeader.style.display = featured.length ? 'flex' : 'none';
    if (supportingHeader) supportingHeader.style.display = supporting.length ? 'flex' : 'none';

    featuredGrid.innerHTML = featured.map((p) => buildCard(p, true)).join('');
    supportingGrid.innerHTML = supporting.map((p) => buildCard(p, false)).join('');

    observeLivingGraphics();
    initProjectCardTilt();
  }

  if (filterBar) {
    filterBar.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-work-filter]');
      if (!btn) return;
      activeFilter = btn.dataset.workFilter;
      $$('.work-filter-btn', filterBar).forEach((b) => {
        const selected = b === btn;
        b.classList.toggle('is-active', selected);
        b.setAttribute('aria-pressed', String(selected));
      });
      renderProjects();
      audio.playClick();
    });
  }

  renderProjects();
}

let livingObserver = null;
let livingVisibilityBound = false;

function observeLivingGraphics() {
  const nodes = $$('[data-living-observe]');
  if (!nodes.length || !('IntersectionObserver' in window)) return;

  if (livingObserver) livingObserver.disconnect();
  livingObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        entry.target.classList.toggle('is-visible', entry.isIntersecting && !document.hidden);
      });
    },
    { threshold: 0.15 }
  );

  nodes.forEach((el) => livingObserver.observe(el));

  if (!livingVisibilityBound) {
    livingVisibilityBound = true;
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        $$('[data-living-observe].is-visible').forEach((el) => el.classList.remove('is-visible'));
      }
    });
  }
}

let projectTiltUnsubs = [];

function initProjectCardTilt() {
  if (projectTiltUnsubs.length) {
    projectTiltUnsubs.forEach((u) => u());
    projectTiltUnsubs = [];
  }

  $$('.project-card').forEach((card) => {
    projectTiltUnsubs.push(
      bindPointerTilt(card, {
        maxDeg: 2.5,
        perspective: 900,
        onMoveExtra: (px, py) => {
          card.style.setProperty('--mx', `${Math.round(px * 100)}%`);
          card.style.setProperty('--my', `${Math.round(py * 100)}%`);
        }
      })
    );
  });
}

/* -------------------------------------------------------------
   07. Interactive Professional Experience Timeline (A09 + A05)
------------------------------------------------------------- */
function initExperienceSection() {
  const container = $('#experience-list');
  if (!container) return;

  container.innerHTML = portfolioData.experience
    .map((item) => {
      const contribs = Array.isArray(item.contributions) ? item.contributions : [];
      const pipeline = Array.isArray(item.illustrativePipeline) ? item.illustrativePipeline : [];

      return `
      <article class="exp-card">
        <header class="exp-header">
          <div class="exp-title-group">
            <span class="exp-period">${sanitizeText(item.period)} · ${sanitizeText(item.type)}</span>
            <h3 class="exp-company">${sanitizeText(item.company)}</h3>
            <p class="exp-role">${sanitizeText(item.role)} · ${sanitizeText(item.location)}</p>
          </div>
          <span class="exp-cert-badge">Certified Letter · ${sanitizeText(item.certificateDate)}</span>
        </header>

        <p class="exp-summary">${sanitizeText(item.description)}</p>

        <div class="exp-stack-row">
          ${item.stack.map((tech) => `<span class="tech-chip">${sanitizeText(tech)}</span>`).join('')}
        </div>

        ${
          contribs.length
            ? `<div class="exp-contrib-section">
                <span class="tier-label">TECHNICAL CONTRIBUTION AREAS</span>
                <div class="exp-contrib-tabs" role="tablist" aria-label="Internship technical contribution categories">
                  ${contribs
                    .map(
                      (c, idx) => `
                    <button
                      type="button"
                      class="exp-contrib-tab ${idx === 0 ? 'is-active' : ''}"
                      id="exp-tab-${idx}"
                      role="tab"
                      aria-selected="${idx === 0 ? 'true' : 'false'}"
                      aria-controls="exp-contrib-panel"
                      tabindex="${idx === 0 ? '0' : '-1'}"
                      data-contrib-idx="${idx}"
                    >${sanitizeText(c.label)}</button>`
                    )
                    .join('')}
                </div>
                <div class="exp-contrib-panel" role="tabpanel" id="exp-contrib-panel" aria-labelledby="exp-tab-0" aria-live="polite"></div>
              </div>`
            : ''
        }

        ${
          pipeline.length
            ? `<div class="exp-pipeline-section" data-living-observe>
                <span class="living-badge">ILLUSTRATIVE TECHNOLOGY WORKFLOW · BASED ON DOCUMENTED STACK</span>
                ${renderArchitectureDiagram({
                  architecture: pipeline.map((n) => n.label).join(' → '),
                  architectureNodes: pipeline
                })}
              </div>`
            : ''
        }

        <div class="exp-actions-row">
          <a class="action-btn action-case" href="${safeUrl(item.certificatePath)}" target="_blank" rel="noopener noreferrer">
            VIEW EXPERIENCE LETTER (PDF) ↗
          </a>
          <a class="action-btn action-github" href="${safeUrl(portfolioData.profile.resume)}" target="_blank" rel="noopener noreferrer">
            VIEW SDE RESUME (PDF) ↗
          </a>
        </div>
      </article>`;
    })
    .join('');

  const item = portfolioData.experience[0];
  const panel = $('#exp-contrib-panel', container);
  const tabs = $$('.exp-contrib-tab', container);

  function renderContribution(idx) {
    if (!item || !Array.isArray(item.contributions) || !panel) return;
    const c = item.contributions[idx];
    if (!c) return;
    panel.innerHTML = `
      <div class="contrib-detail">
        <div class="contrib-meta">
          <strong class="contrib-title">${sanitizeText(c.label)}</strong>
          <div class="contrib-chips">
            ${c.tech.map((t) => `<span class="tech-chip">${sanitizeText(t)}</span>`).join('')}
          </div>
        </div>
        <p class="contrib-text"><strong>Responsibility:</strong> ${sanitizeText(c.responsibility)}</p>
        <p class="contrib-text"><strong>Workflow Impact:</strong> ${sanitizeText(c.impact)}</p>
      </div>`;
  }

  if (tabs.length && panel) {
    renderContribution(0);
    const activateTab = (idx) => {
      tabs.forEach((t, tIdx) => {
        const active = tIdx === idx;
        t.classList.toggle('is-active', active);
        t.setAttribute('aria-selected', String(active));
        t.setAttribute('tabindex', active ? '0' : '-1');
      });
      panel.setAttribute('aria-labelledby', `exp-tab-${idx}`);
      renderContribution(idx);
      audio.playClick();
    };

    container.addEventListener('click', (e) => {
      const btn = e.target.closest('.exp-contrib-tab');
      if (!btn) return;
      activateTab(parseInt(btn.dataset.contribIdx, 10));
    });

    container.addEventListener('keydown', (e) => {
      const btn = e.target.closest('.exp-contrib-tab');
      if (!btn) return;
      const cur = parseInt(btn.dataset.contribIdx, 10);
      let next = null;
      if (e.key === 'ArrowRight') next = (cur + 1) % tabs.length;
      else if (e.key === 'ArrowLeft') next = (cur - 1 + tabs.length) % tabs.length;
      else if (e.key === 'Home') next = 0;
      else if (e.key === 'End') next = tabs.length - 1;
      if (next !== null) {
        e.preventDefault();
        tabs[next].focus();
        activateTab(next);
      }
    });
  }

  observeLivingGraphics();
}

/* -------------------------------------------------------------
   08. Contact Section
------------------------------------------------------------- */
function initContactSection() {
  const { profile } = portfolioData;
  const container = $('#contact-links');
  const copyStatus = $('#copy-email-status');
  const backToTop = $('#back-to-top-btn');

  if (container) {
    container.innerHTML = `
      <a class="contact-btn contact-btn-primary" href="${safeUrl(`mailto:${profile.email}`)}">
        Send Email →
      </a>
      <button type="button" class="contact-btn contact-btn-secondary" id="copy-email-btn">
        Copy Email
      </button>
      <a class="contact-btn contact-btn-secondary" href="${safeUrl(profile.social.linkedin)}" target="_blank" rel="noopener noreferrer">
        LinkedIn ↗
      </a>
      <a class="contact-btn contact-btn-secondary" href="${safeUrl(profile.social.github)}" target="_blank" rel="noopener noreferrer">
        GitHub ↗
      </a>
      <a class="contact-btn contact-btn-secondary" href="${safeUrl(profile.social.corePortfolio)}" target="_blank" rel="noopener noreferrer">
        Core Engineering Portfolio ↗
      </a>`;

    const copyBtn = $('#copy-email-btn', container);
    if (copyBtn) {
      copyBtn.addEventListener('click', async () => {
        let copied = false;
        try {
          if (navigator.clipboard && navigator.clipboard.writeText) {
            await navigator.clipboard.writeText(profile.email);
            copied = true;
          }
        } catch {
          copied = false;
        }

        if (!copied) {
          try {
            const ta = document.createElement('textarea');
            ta.value = profile.email;
            ta.setAttribute('readonly', '');
            ta.style.position = 'fixed';
            ta.style.opacity = '0';
            document.body.appendChild(ta);
            ta.select();
            copied = document.execCommand('copy');
            document.body.removeChild(ta);
          } catch {
            copied = false;
          }
        }

        if (copied) {
          copyBtn.textContent = 'Copied ✓';
          if (copyStatus) copyStatus.textContent = `Copied ${profile.email} to clipboard.`;
          audio.playChime();
          setTimeout(() => {
            copyBtn.textContent = 'Copy Email';
          }, 2400);
        } else if (copyStatus) {
          copyStatus.innerHTML = `Clipboard unavailable — copy manually: <span class="selectable-email">${escapeHtml(profile.email)}</span>`;
        }
      });
    }
  }

  if (backToTop) {
    backToTop.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
    });
  }
}

/* -------------------------------------------------------------
   09b. Interactive Personal Avatar (A13)
------------------------------------------------------------- */
function initPixarAvatarInteraction() {
  const card = $('#avatar-interactive-card');
  const speechBubble = $('#avatar-speech-bubble');
  const msgEl = $('#avatar-bubble-msg');
  if (!card) return;

  const greetings = [
    "Hey! I'm Piyush — let's connect.",
    'Open to SWE, AI/ML & Robotics internships.',
    'Check out my resume or send an email!'
  ];
  let greetingIdx = 0;

  bindPointerTilt(card, { maxDeg: 3, perspective: 850 });

  if ('IntersectionObserver' in window) {
    const obs = new IntersectionObserver(
      (entries) => {
        card.classList.toggle('is-visible', (entries[0]?.isIntersecting ?? false) && !document.hidden);
      },
      { threshold: 0.15 }
    );
    obs.observe(card);
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) card.classList.remove('is-visible');
    });
  }

  card.addEventListener('click', () => {
    greetingIdx = (greetingIdx + 1) % greetings.length;
    if (msgEl) msgEl.textContent = greetings[greetingIdx];
    card.classList.remove('is-waving');
    void card.offsetWidth;
    if (!prefersReducedMotion()) card.classList.add('is-waving');
    if (speechBubble && !prefersReducedMotion()) {
      speechBubble.style.transform = 'scale(1.04)';
      setTimeout(() => {
        speechBubble.style.transform = '';
      }, 240);
    }
    audio.playChime();
    audio.triggerHaptic(12);
  });
}

/* -------------------------------------------------------------
   10. Hero Portrait Toggle
------------------------------------------------------------- */
function initPortraitInteraction() {
  const portraitBtn = $('#portrait-trigger');
  if (portraitBtn) {
    portraitBtn.addEventListener('click', () => {
      portraitBtn.classList.toggle('is-color');
      audio.playClick();
    });
  }
}

/* -------------------------------------------------------------
   11. Case Study Modal & Legal Dialogs
------------------------------------------------------------- */
function initDialogHandlers() {
  const caseDialog = $('#case-dialog');
  const caseContent = $('#case-dialog-content');
  const caseClose = $('#case-dialog-close');

  const privacyDialog = $('#privacy-dialog');
  const privacyOpen = $('#open-privacy-btn');
  const privacyClose = $('#privacy-close');

  const termsDialog = $('#terms-dialog');
  const termsOpen = $('#open-terms-btn');
  const termsClose = $('#terms-close');

  let lastActiveTrigger = null;

  $$('dialog').forEach((dialog) => {
    // Backdrop click: close only if click is outside bounding rectangle
    dialog.addEventListener('click', (e) => {
      const rect = dialog.getBoundingClientRect();
      const isInDialog =
        rect.top <= e.clientY &&
        e.clientY <= rect.top + rect.height &&
        rect.left <= e.clientX &&
        e.clientX <= rect.left + rect.width;
      if (!isInDialog) {
        dialog.close();
      }
    });

    // Keyboard focus trap inside open dialog
    dialog.addEventListener('keydown', (e) => {
      if (e.key === 'Tab') {
        const focusable = dialog.querySelectorAll(
          'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
        );
        if (!focusable.length) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];

        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    });

    // Focus restoration and simulator cleanup on close
    dialog.addEventListener('close', () => {
      if (dialog.id === 'case-dialog' && typeof activeArmCleanup === 'function') {
        activeArmCleanup();
        activeArmCleanup = null;
      }
      if (lastActiveTrigger && typeof lastActiveTrigger.focus === 'function') {
        lastActiveTrigger.focus();
      }
    });
  });

  if (caseClose && caseDialog) {
    caseClose.addEventListener('click', () => caseDialog.close());
  }

  async function openCaseStudyById(projectId, triggerEl = null) {
    const project = portfolioData.projects.find((p) => p.id === projectId);
    if (!project || !caseDialog || !caseContent) return;

    if (typeof activeArmCleanup === 'function') {
      activeArmCleanup();
      activeArmCleanup = null;
    }

    lastActiveTrigger = triggerEl;
    audio.playWhoosh();

    try {
      history.replaceState(null, '', `#project-${encodeURIComponent(project.id)}`);
    } catch (_) {}

    const visualSection = project.previewImage
      ? `<div class="case-visual-frame">
          <img src="${safeUrl(project.previewImage)}" alt="${sanitizeText(project.previewAlt || project.title)}" class="case-visual-img" width="1280" height="800" />
        </div>`
      : '';

    const armMountHtml =
      project.id === 'robo-app'
        ? `<section class="case-section">
            <h4 class="case-heading">Interactive 6-DOF Kinematic Visualization</h4>
            <div id="case-arm-sim-mount" class="arm-sim-mount">Loading interactive model...</div>
          </section>`
        : '';

    caseContent.innerHTML = `
      <div class="case-modal-header">
        <div class="case-meta-badges">
          <span class="case-eyebrow">PROJECT ${escapeHtml(project.number)} · ${sanitizeText(project.category)}</span>
          <span class="case-status-pill">${sanitizeText(project.status || project.projectType)}</span>
        </div>
        <h2 class="case-modal-title" id="case-dialog-title">${sanitizeText(project.title)}</h2>
        <p class="case-modal-tagline">${sanitizeText(project.tagline)}</p>
      </div>

      ${visualSection}
      ${project.livingGraphic && project.id !== 'robo-app' ? renderLivingGraphic(project, false) : ''}
      ${armMountHtml}

      <div class="case-modal-grid">
        <div class="case-main-col">
          <section class="case-section">
            <h4 class="case-heading">1. Introduction &amp; Context</h4>
            <p>${sanitizeText(project.summary)}</p>
          </section>

          <section class="case-section">
            <h4 class="case-heading">2. Problem Statement</h4>
            <p>${sanitizeText(project.problemStatement || project.summary)}</p>
          </section>

          <section class="case-section">
            <h4 class="case-heading">3. Solution</h4>
            <p>${sanitizeText(project.solution || project.summary)}</p>
          </section>

          <section class="case-section">
            <h4 class="case-heading">4. Technical Architecture</h4>
            ${renderArchitectureDiagram(project)}
          </section>

          <section class="case-section">
            <h4 class="case-heading">5. Key Implementation Details</h4>
            <ul class="case-highlights">
              ${project.highlights.map((h) => `<li>${sanitizeText(h)}</li>`).join('')}
            </ul>
          </section>

          <section class="case-section">
            <h4 class="case-heading">6. Engineering Decisions &amp; Challenges</h4>
            <p><strong>Decision:</strong> ${sanitizeText(project.engineeringDecisions)}</p>
            <p><strong>Challenge:</strong> ${sanitizeText(project.challenges)}</p>
          </section>

          <section class="case-section">
            <h4 class="case-heading">7. Verified Outcomes &amp; Lessons</h4>
            <p>${sanitizeText(project.outcomes || project.lessonsLearned)}</p>
          </section>
        </div>

        <aside class="case-side-col">
          <div class="side-box">
            <h4 class="case-heading">Documented Contribution</h4>
            <ul class="case-role-list">
              ${(project.role || []).map((r) => `<li>${sanitizeText(r)}</li>`).join('')}
            </ul>
          </div>

          <div class="side-box">
            <h4 class="case-heading">Project DNA</h4>
            <dl class="dna-list">
              ${Object.entries(project.dna)
                .map(
                  ([k, v]) => `
                <div class="dna-pair">
                  <dt>${sanitizeText(k)}</dt>
                  <dd>${sanitizeText(v)}</dd>
                </div>`
                )
                .join('')}
            </dl>
          </div>

          <div class="side-box">
            <h4 class="case-heading">Technologies</h4>
            <div class="card-chips">
              ${project.technologies.map((t) => `<span class="tech-chip">${sanitizeText(t)}</span>`).join('')}
            </div>
          </div>

          <div class="side-box case-actions-box">
            ${project.demo ? `<a class="action-btn action-live" href="${safeUrl(project.demo)}" target="_blank" rel="noopener noreferrer">OPEN LIVE DEMO ↗</a>` : ''}
            ${project.github ? `<a class="action-btn action-github" href="${safeUrl(project.github)}" target="_blank" rel="noopener noreferrer">VIEW REPOSITORY ↗</a>` : ''}
          </div>
        </aside>
      </div>`;

    if (!caseDialog.open) caseDialog.showModal();
    if (caseClose) caseClose.focus();

    if (project.id === 'robo-app') {
      const mount = $('#case-arm-sim-mount');
      try {
        const mod = await import('./roboticArm.js');
        if (mount && caseDialog.open) {
          activeArmCleanup = mod.mountRoboticArmSimulator(mount);
        }
      } catch {
        if (mount) mount.textContent = 'Interactive 6-DOF visualization unavailable.';
      }
    }
  }

  // Open Case Study Modal
  document.addEventListener('click', (e) => {
    const trigger = e.target.closest('[data-open-case]');
    if (!trigger) return;
    openCaseStudyById(trigger.dataset.openCase, trigger);
  });

  // Shareable Case Study Fragment (#project-<id>) & Legacy #lab Redirect
  const handleProjectHash = () => {
    const hash = window.location.hash;
    if (hash === '#lab') {
      try {
        history.replaceState(null, '', '#work');
      } catch (_) {}
      $('#work')?.scrollIntoView({ behavior: 'smooth' });
      return;
    }
    if (hash.startsWith('#project-')) {
      const id = decodeURIComponent(hash.replace('#project-', ''));
      openCaseStudyById(id);
    }
  };
  handleProjectHash();
  window.addEventListener('hashchange', handleProjectHash);

  if (privacyOpen && privacyDialog) {
    privacyOpen.addEventListener('click', () => {
      lastActiveTrigger = privacyOpen;
      privacyDialog.showModal();
      if (privacyClose) privacyClose.focus();
    });
  }
  if (privacyClose && privacyDialog) {
    privacyClose.addEventListener('click', () => privacyDialog.close());
  }

  if (termsOpen && termsDialog) {
    termsOpen.addEventListener('click', () => {
      lastActiveTrigger = termsOpen;
      termsDialog.showModal();
      if (termsClose) termsClose.focus();
    });
  }
  if (termsClose && termsDialog) {
    termsClose.addEventListener('click', () => termsDialog.close());
  }
}

/* -------------------------------------------------------------
   12. Intelligent Command Palette (⌘K / Ctrl+K) (A12)
------------------------------------------------------------- */
function initCommandPalette() {
  const dialog = $('#command-dialog');
  const input = $('#command-input');
  const list = $('#command-list');
  const triggerBtn = $('#cmd-k-btn');

  if (!dialog || !input || !list) return;

  const entries = [
    { group: 'Navigation', label: '01 · Professional Identity (About)', sub: 'Education, leadership & engineering identity', target: '#about', keywords: ['about', 'profile', 'education', 'entc'] },
    { group: 'Navigation', label: '01 · Verified Milestones & Leadership', sub: 'Hackathons, SGPA, NBNSCOE roles', target: '#metrics', keywords: ['metrics', 'achievements', 'hackathon', 'sgpa', 'leadership'] },
    { group: 'Navigation', label: '02 · Selected Work & Repositories', sub: '9 projects across SWE, AI/ML & Robotics', target: '#work', keywords: ['work', 'projects', 'lab', 'portfolio'] },
    { group: 'Navigation', label: '03 · Production Practice (Experience)', sub: 'MCMH HealthTech Solutions (MyClinic)', target: '#experience', keywords: ['experience', 'internship', 'mcmh', 'myclinic'] },
    { group: 'Navigation', label: '04 · Technical Skills Universe', sub: '30 verified skills & project evidence map', target: '#stack', keywords: ['stack', 'skills', 'technologies', 'matrix'] },
    { group: 'Navigation', label: '05 · Contact & Dispatch', sub: 'Email, GitHub, LinkedIn & availability', target: '#contact', keywords: ['contact', 'email', 'hire'] },

    ...portfolioData.projects.map((p) => ({
      group: 'Projects',
      label: p.title,
      sub: `${p.domain || p.category} · ${p.status || ''}`,
      target: `case:${p.id}`,
      keywords: [p.slug, p.category, ...(p.technologies || [])]
    })),

    ...(Array.isArray(portfolioData.skills) ? portfolioData.skills : []).map((s) => ({
      group: 'Technologies',
      label: s.name,
      sub: `${s.cat.replace('_', ' ')} · ${s.evidenceType || 'Verified'}`,
      target: `skill:${s.id}`,
      keywords: [s.sym, ...(s.aliases || []), s.cat]
    })),

    { group: 'Documents', label: 'SDE Resume (PDF)', sub: 'Software Engineer Intern Resume', target: portfolioData.profile.resume, keywords: ['resume', 'cv', 'pdf'] },
    { group: 'Documents', label: 'Internship Experience Letter (PDF)', sub: 'MCMH HealthTech Solutions · Oct 2026', target: portfolioData.profile.experienceLetter, keywords: ['letter', 'certificate', 'mcmh', 'pdf'] },
    { group: 'Documents', label: 'Core Engineering Portfolio', sub: 'piyush-core.vercel.app (Embedded & Robotics)', target: portfolioData.profile.social.corePortfolio, keywords: ['core', 'embedded', 'iot', 'robotics', 'vercel'] },
    { group: 'Documents', label: 'Privacy Policy', sub: 'Site privacy & offline storage', target: 'action:privacy', keywords: ['privacy', 'legal'] },
    { group: 'Documents', label: 'Terms & Conditions', sub: 'Usage terms', target: 'action:terms', keywords: ['terms', 'legal'] }
  ];

  let activeIndex = 0;
  let currentMatches = [];
  let openerBeforePalette = null;

  function scoreEntry(entry, q) {
    if (!q) return 1;
    const title = entry.label.toLowerCase();
    const kws = (entry.keywords || []).map((k) => String(k).toLowerCase());
    if (title === q) return 5;
    if (title.startsWith(q)) return 4;
    if (kws.includes(q)) return 3;
    if (title.includes(q) || kws.some((k) => k.startsWith(q) || k.includes(q))) return 2;
    if (entry.sub.toLowerCase().includes(q)) return 1;
    return 0;
  }

  function updateHighlight() {
    const items = $$('.command-item-btn', list);
    items.forEach((btn, idx) => {
      const active = idx === activeIndex;
      btn.classList.toggle('is-highlighted', active);
      btn.setAttribute('aria-selected', String(active));
      if (active) {
        btn.scrollIntoView({ block: 'nearest' });
        input.setAttribute('aria-activedescendant', btn.id);
      }
    });
  }

  function activateTarget(target) {
    dialog.close();
    if (!target) return;

    if (target.startsWith('#')) {
      triggerSpatialFlight(target);
    } else if (target.startsWith('case:')) {
      const projId = target.replace('case:', '');
      const opener = $(`[data-open-case="${projId}"]`);
      if (opener) opener.click();
    } else if (target.startsWith('skill:')) {
      const skillId = target.replace('skill:', '');
      const stackEl = $('#stack');
      if (stackEl) stackEl.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
      if (typeof window.__selectSkillById === 'function') {
        window.__selectSkillById(skillId);
      }
      setTimeout(() => {
        const tile = $(`#periodic-tech-grid [data-skill-id="${skillId}"]`);
        if (tile) tile.focus({ preventScroll: true });
      }, 250);
    } else if (target === 'action:privacy') {
      $('#privacy-dialog')?.showModal();
    } else if (target === 'action:terms') {
      $('#terms-dialog')?.showModal();
    } else {
      window.open(target, '_blank', 'noopener,noreferrer');
    }
  }

  function renderMatches(query = '') {
    const q = query.trim().toLowerCase();
    const scored = entries
      .map((e) => ({ entry: e, score: scoreEntry(e, q) }))
      .filter((x) => x.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, q ? 18 : 12);

    currentMatches = scored.map((x) => x.entry);
    activeIndex = 0;

    if (currentMatches.length === 0) {
      input.removeAttribute('aria-activedescendant');
      list.innerHTML = `<div class="cmd-no-match">No destinations found matching "<strong>${escapeHtml(query)}</strong>". Try "TensorFlow", "ESP32", "OneMeal", or "Resume".</div>`;
      return;
    }

    const baseGroups = ['Navigation', 'Projects', 'Technologies', 'Documents'];
    const groupOrder = q
      ? [...baseGroups].sort((gA, gB) => {
          const maxA = Math.max(0, ...scored.filter((s) => s.entry.group === gA).map((s) => s.score));
          const maxB = Math.max(0, ...scored.filter((s) => s.entry.group === gB).map((s) => s.score));
          return maxB - maxA;
        })
      : baseGroups;

    let flatIdx = 0;
    const html = [];

    groupOrder.forEach((grp) => {
      const groupItems = currentMatches.filter((m) => m.group === grp);
      if (!groupItems.length) return;
      html.push(`<div class="command-group-label">${sanitizeText(grp)}</div>`);
      groupItems.forEach((m) => {
        const idx = flatIdx++;
        html.push(`
          <button type="button" id="cmd-opt-${idx}" class="command-item-btn ${idx === 0 ? 'is-highlighted' : ''}" role="option" aria-selected="${idx === 0 ? 'true' : 'false'}" data-target="${escapeHtml(m.target)}" data-cmd-idx="${idx}">
            <span class="cmd-item-text">
              <span class="cmd-item-label">${sanitizeText(m.label)}</span>
              <span class="cmd-item-sub">${sanitizeText(m.sub)}</span>
            </span>
            <span class="cmd-item-arrow" aria-hidden="true">↵</span>
          </button>`);
      });
    });

    list.innerHTML = html.join('');
    if (flatIdx > 0) input.setAttribute('aria-activedescendant', 'cmd-opt-0');
    else input.removeAttribute('aria-activedescendant');
  }

  function openPalette() {
    openerBeforePalette = document.activeElement;
    audio.playWhoosh();
    input.value = '';
    renderMatches('');
    dialog.showModal();
    input.focus();
  }

  if (triggerBtn) triggerBtn.addEventListener('click', openPalette);

  dialog.addEventListener('close', () => {
    if (openerBeforePalette && typeof openerBeforePalette.focus === 'function') {
      openerBeforePalette.focus();
      openerBeforePalette = null;
    }
  });

  document.addEventListener('keydown', (e) => {
    const isEditable =
      document.activeElement &&
      document.activeElement !== input &&
      (document.activeElement.matches('input, textarea, select') || document.activeElement.isContentEditable);

    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
      if (isEditable) return;
      e.preventDefault();
      if (dialog.open) dialog.close();
      else openPalette();
    }
  });

  input.addEventListener('input', () => {
    audio.playTick();
    renderMatches(input.value);
  });

  dialog.addEventListener('keydown', (e) => {
    const items = $$('.command-item-btn', list);
    if (!items.length) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      activeIndex = (activeIndex + 1) % items.length;
      updateHighlight();
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      activeIndex = (activeIndex - 1 + items.length) % items.length;
      updateHighlight();
    } else if (e.key === 'Enter' && document.activeElement === input) {
      e.preventDefault();
      const chosen = items[activeIndex];
      if (chosen) activateTarget(chosen.dataset.target);
    }
  });

  list.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-target]');
    if (!btn) return;
    activateTarget(btn.dataset.target);
  });
}

function triggerSpatialFlight(targetSelector) {
  const el = $(targetSelector);
  if (!el) return;
  audio.playWhoosh();
  audio.triggerHaptic(15);
  el.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
}

/* -------------------------------------------------------------
   13. PWA Installation
------------------------------------------------------------- */
function initPwaInstall() {
  const installBtn = $('#install-app-btn');
  if (!installBtn) return;

  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredInstallPrompt = e;
    installBtn.style.display = 'inline-flex';
  });

  installBtn.addEventListener('click', async () => {
    if (!deferredInstallPrompt) {
      alert('To install this app on your device:\n• On Chrome/Edge: Click the install icon in the address bar or menu > "Install Piyush Portfolio"\n• On iOS Safari: Tap Share > "Add to Home Screen"');
      return;
    }
    deferredInstallPrompt.prompt();
    const { outcome } = await deferredInstallPrompt.userChoice;
    if (outcome === 'accepted') {
      installBtn.style.display = 'none';
      audio.playChime();
      audio.triggerHaptic([10, 30, 10]);
    }
    deferredInstallPrompt = null;
  });

  window.addEventListener('appinstalled', () => {
    installBtn.style.display = 'none';
    deferredInstallPrompt = null;
  });
}

/* -------------------------------------------------------------
   14. Navigation Spy & Sticky Highlighting
------------------------------------------------------------- */
function initNavigationHighlighting() {
  const sections = $$('[data-section]');
  const navLinks = $$('.site-header .nav-link:not(.nav-resume), .mobile-nav a');

  // Intercept section nav clicks for spatial flight
  navLinks.forEach((link) => {
    link.addEventListener('click', (e) => {
      const hash = link.getAttribute('href');
      if (hash && hash.startsWith('#')) {
        e.preventDefault();
        try {
          history.pushState(null, '', hash);
        } catch (_) {}
        triggerSpatialFlight(hash);
      }
    });
  });

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const id = entry.target.id;
          navLinks.forEach((link) => {
            const href = link.getAttribute('href');
            link.classList.toggle('is-active', href === `#${id}`);
          });
        }
      });
    },
    { threshold: 0.25 }
  );

  sections.forEach((s) => observer.observe(s));

  // Handle browser back/forward (NAV-007) & legacy #lab
  window.addEventListener('popstate', () => {
    const hash = window.location.hash;
    if (hash === '#lab') {
      triggerSpatialFlight('#work');
      return;
    }
    if (hash && $(hash)) {
      triggerSpatialFlight(hash);
    }
  });
}

function initScrollHeader() {
  const nav = $('#section-nav');
  window.addEventListener(
    'scroll',
    () => {
      if (!nav) return;
      if (window.scrollY > window.innerHeight * 0.8) {
        nav.classList.add('is-sticky');
      } else {
        nav.classList.remove('is-sticky');
      }
    },
    { passive: true }
  );
}

/* -------------------------------------------------------------
   15. Offline Banner & Service Worker
------------------------------------------------------------- */
function initOfflineBanner() {
  const banner = $('#offline-banner');
  if (!banner) return;

  const update = () => banner.classList.toggle('visible', !navigator.onLine);
  window.addEventListener('online', update);
  window.addEventListener('offline', update);
  update();
}

function initServiceWorker() {
  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
    navigator.serviceWorker
      .register('/sw.js')
      .then((reg) => {
        reg.update().catch(() => {});
      })
      .catch(() => {});
  }
}
