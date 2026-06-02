import { useState, useEffect, useRef, useMemo, useCallback, useId } from 'react';

// ============================================================================
//  CONFIG & DEFAULTS
// ============================================================================
//
//  Audio: default track points to a Pixabay CC0 ambient loop. Swap via dashboard.
//
const AUDIO_DEFAULTS = {
  url: 'https://cdn.pixabay.com/download/audio/2022/03/15/audio_b9dffa1be7.mp3',
  title: 'ambient drift — late night session 001',
  artist: 'lorn.lol / cc0',
  autoplay: false,
  volume: 0.55,
};

const PROFILE_DEFAULTS = {
  username: 'lorn',
  displayName: 'lorn',
  bio: 'the cleanest link-in-bio on the internet. one page, every link, zero clutter.',
  badges: { staff: true, og: true, premium: true, verified: true },
  typewriterStrings: ['link in bio', 'image host', 'made for creators', 'all monochrome'],
  socials: [
    { id: 's1', platform: 'discord', url: 'https://discord.gg/lorn', label: 'discord' },
    { id: 's2', platform: 'x', url: 'https://x.com/lorn', label: 'x / twitter' },
    { id: 's3', platform: 'instagram', url: 'https://instagram.com/lorn', label: 'instagram' },
    { id: 's4', platform: 'tiktok', url: 'https://tiktok.com/@lorn', label: 'tiktok' },
    { id: 's5', platform: 'github', url: 'https://github.com/lorn', label: 'github' },
    { id: 's6', platform: 'youtube', url: 'https://youtube.com/@lorn', label: 'youtube' },
    { id: 's7', platform: 'spotify', url: 'https://open.spotify.com/user/lorn', label: 'spotify' },
    { id: 's8', platform: 'website', url: 'https://lorn.lol', label: 'website' },
  ],
  usernameEffect: 'typewriter',
  viewCount: 1284019,
  location: 'berlin · de',
  joined: '2024',
};

const BACKGROUND_DEFAULTS = {
  mode: 'gradient',
  url: '',
  effect: 'particles',
  intensity: 55,
  overlayDarkness: 55,
  effectOn: true,
};

const CARD_DEFAULTS = {
  blur: 24,
  fillOpacity: 5,
  edgeGlow: true,
  radius: 24,
};

const LANGS = [
  { code: 'en', label: 'English' },
  { code: 'de', label: 'Deutsch' },
  { code: 'fr', label: 'Français' },
  { code: 'es', label: 'Español' },
  { code: 'pt', label: 'Português' },
  { code: 'ja', label: '日本語' },
];

const PLATFORMS = [
  { id: 'discord', label: 'Discord' },
  { id: 'x', label: 'X / Twitter' },
  { id: 'instagram', label: 'Instagram' },
  { id: 'tiktok', label: 'TikTok' },
  { id: 'github', label: 'GitHub' },
  { id: 'youtube', label: 'YouTube' },
  { id: 'spotify', label: 'Spotify' },
  { id: 'website', label: 'Website' },
  { id: 'twitch', label: 'Twitch' },
  { id: 'reddit', label: 'Reddit' },
  { id: 'linkedin', label: 'LinkedIn' },
  { id: 'email', label: 'Email' },
];

const LEADERBOARD = [
  { username: 'nyx', views: 5234120, badge: 'premium' },
  { username: 'voidwalker', views: 4128901, badge: 'og' },
  { username: 'sable', views: 3892104, badge: 'staff' },
  { username: 'kairo', views: 2943810, badge: 'premium' },
  { username: 'mira', views: 2481092, badge: 'verified' },
  { username: 'dusk', views: 2104983, badge: '' },
  { username: 'lumen', views: 1872109, badge: 'premium' },
  { username: 'rune', views: 1623804, badge: '' },
  { username: 'ember', views: 1402109, badge: 'verified' },
  { username: 'lorn', views: 1284019, badge: 'premium', self: true },
  { username: 'wren', views: 1102837, badge: '' },
  { username: 'cipher', views: 982104, badge: 'og' },
  { username: 'lyra', views: 847210, badge: '' },
  { username: 'orion', views: 723109, badge: 'verified' },
  { username: 'vesper', views: 612847, badge: '' },
  { username: 'halcyon', views: 538210, badge: '' },
  { username: 'riven', views: 472918, badge: 'premium' },
  { username: 'aether', views: 401284, badge: '' },
  { username: 'onyx-2', views: 358291, badge: 'verified' },
  { username: 'onyx', views: 312084, badge: '' },
];

const FAQ = [
  {
    q: 'what is lorn.lol?',
    a: 'lorn.lol is a fast, clean, fully customizable link-in-bio platform built for creators. one short URL holds every link, every release, every handle — with built-in image hosting, a tiny built-in music player, and a real dashboard you can actually edit.',
  },
  {
    q: 'is it actually free?',
    a: 'yes. the Free plan is free forever — full profile, unlimited links, image hosting, and the core customisation. Premium is a one-time payment of €7,99 that unlocks the advanced background engine, custom domains, audio, and analytics. pay once, keep it forever.',
  },
  {
    q: 'can i bring my own domain?',
    a: 'Premium users can point any domain they own to their lorn.lol profile with a single CNAME. DNS propagates inside an hour on most providers, and the dashboard walks you through it.',
  },
  {
    q: 'do i get analytics?',
    a: 'you get a real-time views counter on your public profile and a private analytics tile in the dashboard — page views, top social clicks, and a rolling seven-day sparkline. no third-party scripts, no cookies required.',
  },
  {
    q: 'can i host images and files?',
    a: 'yes. upload images, audio, and small files directly from the dashboard. files are served from a fast CDN, are automatically optimised, and live alongside your profile — no extra buckets, no extra bills.',
  },
  {
    q: 'how do i get the Premium badge?',
    a: 'upgrade to Premium from the pricing page. the badge is granted instantly, the elevated styling kicks in on the leaderboard, and you unlock the full background engine, audio player, and custom domain.',
  },
];

const COMPARISON = [
  { feature: 'custom lorn.lol/username', free: true, premium: true },
  { feature: 'unlimited links', free: true, premium: true },
  { feature: 'built-in image hosting', free: '5 GB', premium: 'unlimited' },
  { feature: 'social icons (8 included)', free: true, premium: true },
  { feature: 'animated gradient background', free: true, premium: true },
  { feature: 'image / video background', free: false, premium: true },
  { feature: 'particles / rain / snow effect', free: false, premium: true },
  { feature: 'built-in music player', free: false, premium: true },
  { feature: 'private analytics', free: 'basic', premium: 'full' },
  { feature: 'custom domain', free: false, premium: true },
  { feature: 'remove lorn.lol branding', free: false, premium: true },
  { feature: 'priority support', free: false, premium: true },
];

// ============================================================================
//  ICONS — all monochrome, original line art
// ============================================================================

const I = {
  discord: (p) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" {...p}>
      <path d="M7 8.5c2-1 4-1.5 5-1.5s3 .5 5 1.5c1 2.5 1.5 5 1.5 7.5-1 1-2.5 1.5-3.5 1.5l-.8-1.2c1-.3 1.8-.7 2.4-1.2-2.5 1.3-5 1.3-7.4 1.3s-4.9 0-7.4-1.3c.6.5 1.4.9 2.4 1.2L4 17.5c-1 0-2.5-.5-3.5-1.5 0-2.5.5-5 1.5-7.5Z" />
      <circle cx="9" cy="13" r="1" fill="currentColor" />
      <circle cx="15" cy="13" r="1" fill="currentColor" />
    </svg>
  ),
  x: (p) => (
    <svg viewBox="0 0 24 24" fill="currentColor" {...p}>
      <path d="M17.5 3h3l-6.5 7.5L22 21h-6l-4.7-6.2L5.8 21H2.8l7-8L2 3h6.1l4.3 5.7L17.5 3Zm-1 16h1.7L7.6 5H5.7l10.8 14Z" />
    </svg>
  ),
  instagram: (p) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" {...p}>
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="0.6" fill="currentColor" />
    </svg>
  ),
  tiktok: (p) => (
    <svg viewBox="0 0 24 24" fill="currentColor" {...p}>
      <path d="M14 3h2.5c.2 1.6 1.1 3 2.5 3.6V9c-1 0-1.9-.3-2.7-.8v6.6a5.2 5.2 0 1 1-5.2-5.2c.3 0 .6 0 .9.1v2.6a2.6 2.6 0 1 0 2 2.5V3Z" />
    </svg>
  ),
  github: (p) => (
    <svg viewBox="0 0 24 24" fill="currentColor" {...p}>
      <path d="M12 2a10 10 0 0 0-3.2 19.5c.5.1.7-.2.7-.5v-1.8c-2.8.6-3.4-1.4-3.4-1.4-.5-1.1-1.1-1.4-1.1-1.4-.9-.6.1-.6.1-.6 1 .1 1.5 1 1.5 1 .9 1.5 2.3 1.1 2.9.8.1-.7.4-1.1.6-1.4-2.2-.3-4.6-1.1-4.6-5 0-1.1.4-2 1-2.7-.1-.3-.4-1.3.1-2.7 0 0 .8-.3 2.7 1a9.4 9.4 0 0 1 5 0c1.9-1.3 2.7-1 2.7-1 .5 1.4.2 2.4.1 2.7.6.7 1 1.6 1 2.7 0 3.9-2.4 4.7-4.6 5 .4.3.7.9.7 1.8v2.7c0 .3.2.6.7.5A10 10 0 0 0 12 2Z" />
    </svg>
  ),
  youtube: (p) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" {...p}>
      <rect x="2.5" y="6" width="19" height="12" rx="3" />
      <path d="M10 9.5v5l4-2.5-4-2.5Z" fill="currentColor" stroke="none" />
    </svg>
  ),
  spotify: (p) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" {...p}>
      <circle cx="12" cy="12" r="9" />
      <path d="M7.5 10.5c3-1 6.5-1 9.5.5" />
      <path d="M7.5 13.5c2.5-.8 5.5-.8 8 .5" />
      <path d="M7.5 16.5c2-.6 4.5-.6 6.5.5" />
    </svg>
  ),
  website: (p) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" {...p}>
      <circle cx="12" cy="12" r="9" />
      <path d="M3 12h18" />
      <path d="M12 3a14 14 0 0 1 0 18" />
      <path d="M12 3a14 14 0 0 0 0 18" />
    </svg>
  ),
  twitch: (p) => (
    <svg viewBox="0 0 24 24" fill="currentColor" {...p}>
      <path d="M4 4v13h4v3l3-3h4l5-5V4H4Zm14 8-2 2h-4l-3 3v-3H6V6h12v6Zm-2-5h-1.5v4H16V7Zm-4 0H10v4h2V7Z" />
    </svg>
  ),
  reddit: (p) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" {...p}>
      <circle cx="12" cy="13" r="8" />
      <circle cx="9" cy="13" r="0.8" fill="currentColor" />
      <circle cx="15" cy="13" r="0.8" fill="currentColor" />
      <path d="M9.5 16c1.4 1 3.6 1 5 0" />
      <circle cx="18" cy="6" r="1.5" />
      <path d="M16.5 7.2 12.5 9" />
    </svg>
  ),
  linkedin: (p) => (
    <svg viewBox="0 0 24 24" fill="currentColor" {...p}>
      <path d="M5 3.5A1.5 1.5 0 1 1 5 6.5 1.5 1.5 0 0 1 5 3.5ZM3.5 8.5h3V21h-3V8.5Zm5 0h2.9v1.7c.5-.9 1.7-1.9 3.5-1.9 3.7 0 4.4 2.4 4.4 5.6V21h-3v-5.6c0-1.3 0-3-1.8-3-1.9 0-2.2 1.4-2.2 2.9V21h-3V8.5Z" />
    </svg>
  ),
  email: (p) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" {...p}>
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="m3 7 9 6 9-6" />
    </svg>
  ),
  verified: (p) => (
    <svg viewBox="0 0 24 24" fill="currentColor" {...p}>
      <path d="M12 1.5 14 4l3-.5L18 6.5l2.5 1.5L19 10.5l1 3-3 1-.5 3-3-.5-1.5 2.5L9 18l-2.5 1.5L5 17l-3-1 1-3-1.5-2.5L4 9l-.5-3 3 .5L9 4l3-2.5Z" opacity=".25" />
      <path d="m8.5 12 2.5 2.5 4.5-5" stroke="white" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" fill="none" />
    </svg>
  ),
  eye: (p) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" {...p}>
      <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  ),
  star: (p) => (
    <svg viewBox="0 0 24 24" fill="currentColor" {...p}>
      <path d="m12 3 2.6 5.6 6.1.6-4.6 4.2 1.3 6L12 16.6 6.6 19.4l1.3-6L3.3 9.2l6.1-.6L12 3Z" />
    </svg>
  ),
  shield: (p) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" {...p}>
      <path d="M12 3 4 6v6c0 4.5 3.4 8.4 8 9 4.6-.6 8-4.5 8-9V6l-8-3Z" />
      <path d="m9 12 2 2 4-4" />
    </svg>
  ),
  lock: (p) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" {...p}>
      <rect x="4" y="10" width="16" height="11" rx="2" />
      <path d="M8 10V7a4 4 0 0 1 8 0v3" />
    </svg>
  ),
  crown: (p) => (
    <svg viewBox="0 0 24 24" fill="currentColor" {...p}>
      <path d="m3 8 4 4 5-6 5 6 4-4-2 11H5L3 8Z" />
    </svg>
  ),
  check: (p) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...p}>
      <path d="m5 12 5 5 9-11" />
    </svg>
  ),
  xmark: (p) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" {...p}>
      <path d="M6 6l12 12M18 6 6 18" />
    </svg>
  ),
  chevron: (p) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" {...p}>
      <path d="m6 9 6 6 6-6" />
    </svg>
  ),
  arrow: (p) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" {...p}>
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  ),
  menu: (p) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" {...p}>
      <path d="M4 7h16M4 12h16M4 17h16" />
    </svg>
  ),
  play: (p) => (
    <svg viewBox="0 0 24 24" fill="currentColor" {...p}>
      <path d="M7 4v16l14-8L7 4Z" />
    </svg>
  ),
  pause: (p) => (
    <svg viewBox="0 0 24 24" fill="currentColor" {...p}>
      <rect x="6" y="4" width="4" height="16" rx="1" />
      <rect x="14" y="4" width="4" height="16" rx="1" />
    </svg>
  ),
  volume: (p) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" {...p}>
      <path d="M4 10v4h4l5 4V6L8 10H4Z" fill="currentColor" />
      <path d="M16 8c1.5 1 1.5 7 0 8" />
      <path d="M19 6c2.5 2 2.5 10 0 12" />
    </svg>
  ),
  mute: (p) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" {...p}>
      <path d="M4 10v4h4l5 4V6L8 10H4Z" fill="currentColor" />
      <path d="m16 9 5 6M21 9l-5 6" />
    </svg>
  ),
  globe: (p) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" {...p}>
      <circle cx="12" cy="12" r="9" />
      <path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18" />
    </svg>
  ),
  plus: (p) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" {...p}>
      <path d="M12 5v14M5 12h14" />
    </svg>
  ),
  trash: (p) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" {...p}>
      <path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v6M14 11v6" />
    </svg>
  ),
  link: (p) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" {...p}>
      <path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1" />
      <path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1" />
    </svg>
  ),
  bolt: (p) => (
    <svg viewBox="0 0 24 24" fill="currentColor" {...p}>
      <path d="M13 2 4 14h6l-1 8 9-12h-6l1-8Z" />
    </svg>
  ),
  spark: (p) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" {...p}>
      <path d="M3 17l4-4 4 4 4-6 6 8" />
    </svg>
  ),
};

const SocialIcon = ({ platform, className = 'w-5 h-5' }) => {
  const Comp = I[platform] || I.link;
  return <Comp className={className} />;
};

// ============================================================================
//  HOOKS
// ============================================================================

// In-memory router — pushes to history so back/forward buttons work.
function useRoute() {
  const [route, setRoute] = useState(() => parseRoute());
  useEffect(() => {
    const onPop = () => setRoute(parseRoute());
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);
  const navigate = useCallback((to, replace = false) => {
    const path = to.startsWith('/') ? to : `/${to}`;
    if (replace) window.history.replaceState({}, '', path);
    else window.history.pushState({}, '', path);
    setRoute(path);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);
  return [route, navigate];
}

function parseRoute() {
  const p = window.location.pathname || '/';
  if (p.startsWith('/lorn')) return '/lorn';
  if (p.startsWith('/dashboard')) return '/dashboard';
  if (p.startsWith('/pricing')) return '/pricing';
  if (p.startsWith('/leaderboard')) return '/leaderboard';
  if (p.startsWith('/login')) return '/login';
  if (p.startsWith('/register')) return '/register';
  return '/';
}

function useReducedMotion() {
  const [reduced, setReduced] = useState(() =>
    typeof window !== 'undefined' && window.matchMedia
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false
  );
  useEffect(() => {
    if (!window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const handler = (e) => setReduced(e.matches);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);
  return reduced;
}

function useScrollY() {
  const [y, setY] = useState(0);
  useEffect(() => {
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => setY(window.scrollY));
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => {
      window.removeEventListener('scroll', onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);
  return y;
}

// Animate 0 → value when the element scrolls into view.
function CountUp({ value, duration = 1800, className = '', prefix = '', suffix = '' }) {
  const [display, setDisplay] = useState(0);
  const ref = useRef(null);
  const startedRef = useRef(false);

  useEffect(() => {
    if (typeof value !== 'number') {
      setDisplay(value);
      return;
    }
    const node = ref.current;
    if (!node) return;
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting && !startedRef.current) {
            startedRef.current = true;
            const start = performance.now();
            const step = (now) => {
              const t = Math.min(1, (now - start) / duration);
              const eased = 1 - Math.pow(1 - t, 3);
              setDisplay(Math.floor(value * eased));
              if (t < 1) requestAnimationFrame(step);
            };
            requestAnimationFrame(step);
            observer.disconnect();
          }
        });
      },
      { threshold: 0.2 }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [value, duration]);

  const formatted = typeof display === 'number' ? display.toLocaleString('en-US') : display;
  return (
    <span ref={ref} className={className}>
      {prefix}
      {formatted}
      {suffix}
    </span>
  );
}

// Typewriter that cycles through a string list.
function Typewriter({ strings, className = '' }) {
  const [text, setText] = useState('');
  const [phase, setPhase] = useState('typing');
  const [index, setIndex] = useState(0);
  const reduced = useReducedMotion();

  useEffect(() => {
    if (reduced) {
      setText(strings[0] || '');
      return;
    }
    const current = strings[index % Math.max(1, strings.length)] || '';
    let delay = 70;
    let nextPhase = phase;
    let nextIndex = index;
    let nextText = text;

    if (phase === 'typing') {
      if (text.length < current.length) {
        nextText = current.slice(0, text.length + 1);
        delay = 55 + Math.random() * 45;
      } else {
        nextPhase = 'holding';
        delay = 1500;
      }
    } else if (phase === 'holding') {
      nextPhase = 'deleting';
      delay = 40;
    } else if (phase === 'deleting') {
      if (text.length > 0) {
        nextText = text.slice(0, -1);
        delay = 28;
      } else {
        nextPhase = 'typing';
        nextIndex = (index + 1) % Math.max(1, strings.length);
        delay = 220;
      }
    }
    const t = setTimeout(() => {
      setText(nextText);
      setPhase(nextPhase);
      setIndex(nextIndex);
    }, delay);
    return () => clearTimeout(t);
  }, [text, phase, index, strings, reduced]);

  return (
    <span className={className}>
      <span>{text}</span>
      <span
        className="ml-[2px] inline-block h-[1em] w-[2px] translate-y-[2px] bg-white/70 align-middle animate-pulse-soft"
        aria-hidden
      />
    </span>
  );
}

// Generic scroll-reveal wrapper.
function Reveal({ as: Tag = 'div', className = '', children, delay = 0 }) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const obs = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setVisible(true);
          obs.disconnect();
        }
      },
      { threshold: 0.12 }
    );
    obs.observe(node);
    return () => obs.disconnect();
  }, []);
  return (
    <Tag
      ref={ref}
      className={`${className} transition-all duration-[600ms] ease-soft ${
        visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-3'
      }`}
      style={{ transitionDelay: `${delay}ms` }}
    >
      {children}
    </Tag>
  );
}

// ============================================================================
//  PRIMITIVES
// ============================================================================

function Button({ children, variant = 'solid', size = 'md', className = '', as: Tag = 'button', ...rest }) {
  const base =
    'inline-flex items-center justify-center gap-2 font-medium tracking-tight rounded-full transition-all duration-200 ease-soft select-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-white/70 focus-visible:outline-offset-2';
  const sizes = {
    sm: 'h-9 px-4 text-sm',
    md: 'h-11 px-5 text-[15px]',
    lg: 'h-12 px-6 text-base',
  };
  const variants = {
    solid: 'bg-white text-black hover:bg-white/90 active:bg-white/80 shadow-[0_8px_24px_-12px_rgba(255,255,255,0.5)]',
    outline: 'border border-white/15 text-white hover:bg-white/5 hover:border-white/25 active:bg-white/10',
    ghost: 'text-white/80 hover:text-white hover:bg-white/5',
    dark: 'bg-white/5 border border-white/10 text-white hover:bg-white/10',
  };
  return (
    <Tag className={`${base} ${sizes[size]} ${variants[variant]} ${className}`} {...rest}>
      {children}
    </Tag>
  );
}

function Input({ label, className = '', ...rest }) {
  return (
    <label className={`block ${className}`}>
      {label && <span className="mb-1.5 block text-xs uppercase tracking-[0.18em] text-white/50">{label}</span>}
      <input
        className="w-full rounded-xl border border-white/10 bg-white/5 px-3.5 py-2.5 text-[15px] text-white placeholder-white/30 outline-none transition-all duration-200 ease-soft focus:border-white/30 focus:bg-white/[0.07]"
        {...rest}
      />
    </label>
  );
}

function Textarea({ label, className = '', rows = 3, ...rest }) {
  return (
    <label className={`block ${className}`}>
      {label && <span className="mb-1.5 block text-xs uppercase tracking-[0.18em] text-white/50">{label}</span>}
      <textarea
        rows={rows}
        className="w-full resize-none rounded-xl border border-white/10 bg-white/5 px-3.5 py-2.5 text-[15px] text-white placeholder-white/30 outline-none transition-all duration-200 ease-soft focus:border-white/30 focus:bg-white/[0.07]"
        {...rest}
      />
    </label>
  );
}

function Select({ label, className = '', children, ...rest }) {
  return (
    <label className={`block ${className}`}>
      {label && <span className="mb-1.5 block text-xs uppercase tracking-[0.18em] text-white/50">{label}</span>}
      <div className="relative">
        <select
          className="w-full appearance-none rounded-xl border border-white/10 bg-white/5 px-3.5 py-2.5 pr-10 text-[15px] text-white outline-none transition-all duration-200 ease-soft focus:border-white/30 focus:bg-white/[0.07]"
          {...rest}
        >
          {children}
        </select>
        <I.chevron className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-white/50" />
      </div>
    </label>
  );
}

function Toggle({ checked, onChange, label }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className="flex items-center gap-3 text-left"
    >
      <span
        className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full border transition-all duration-200 ease-soft ${
          checked ? 'border-white/40 bg-white' : 'border-white/10 bg-white/5'
        }`}
      >
        <span
          className={`inline-block h-4 w-4 transform rounded-full transition-transform duration-200 ease-soft ${
            checked ? 'translate-x-6 bg-black' : 'translate-x-1 bg-white/70'
          }`}
        />
      </span>
      {label && <span className="text-sm text-white/80">{label}</span>}
    </button>
  );
}

function Slider({ label, value, onChange, min = 0, max = 100, step = 1, suffix = '' }) {
  return (
    <div>
      <div className="mb-2 flex items-center justify-between text-xs uppercase tracking-[0.18em] text-white/50">
        <span>{label}</span>
        <span className="font-mono text-white/80">
          {value}
          {suffix}
        </span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
      />
    </div>
  );
}

function Accordion({ items }) {
  const [open, setOpen] = useState(0);
  return (
    <div className="divide-y divide-white/5 overflow-hidden rounded-2xl border border-white/10 bg-white/[0.02]">
      {items.map((it, i) => {
        const isOpen = open === i;
        return (
          <div key={i}>
            <button
              type="button"
              onClick={() => setOpen(isOpen ? -1 : i)}
              className="flex w-full items-center justify-between gap-6 px-5 py-4 text-left transition-colors duration-200 ease-soft hover:bg-white/[0.03]"
              aria-expanded={isOpen}
            >
              <span className="text-[15px] font-medium text-white">{it.q}</span>
              <I.chevron
                className={`h-4 w-4 shrink-0 text-white/60 transition-transform duration-300 ease-soft ${
                  isOpen ? 'rotate-180' : ''
                }`}
              />
            </button>
            <div
              className="grid transition-all duration-300 ease-soft"
              style={{ gridTemplateRows: isOpen ? '1fr' : '0fr' }}
            >
              <div className="overflow-hidden">
                <p className="px-5 pb-5 text-[15px] leading-relaxed text-white/65">{it.a}</p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

function GlassCard({ className = '', children, style, glow = false, ...rest }) {
  return (
    <div
      className={`relative rounded-3xl border border-white/10 bg-white/5 shadow-card backdrop-blur-xl ${
        glow ? 'ring-soft' : ''
      } ${className}`}
      style={style}
      {...rest}
    >
      {children}
    </div>
  );
}

function Pill({ icon: IconComp, label, tooltip, accent = false }) {
  return (
    <span
      title={tooltip}
      className={`group inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium uppercase tracking-[0.14em] transition-colors duration-200 ease-soft ${
        accent
          ? 'border-white/25 bg-white/10 text-white'
          : 'border-white/10 bg-white/5 text-white/70 hover:border-white/20 hover:text-white/90'
      }`}
    >
      {IconComp && <IconComp className="h-3 w-3" />}
      {label}
    </span>
  );
}

// ============================================================================
//  EFFECTS / DECORATIVE
// ============================================================================

// Canvas-based particle / rain / snow effect, monochrome, mouse-parallaxed.
function ParticlesCanvas({ effect, intensity, className = '' }) {
  const canvasRef = useRef(null);
  const mouseRef = useRef({ x: 0, y: 0 });
  const rafRef = useRef(0);
  const reduced = useReducedMotion();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(2, window.devicePixelRatio || 1);
    let w = 0;
    let h = 0;
    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      w = rect.width;
      h = rect.height;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.scale(dpr, dpr);
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    const onMove = (e) => {
      const rect = canvas.getBoundingClientRect();
      mouseRef.current.x = (e.clientX - rect.left) / rect.width - 0.5;
      mouseRef.current.y = (e.clientY - rect.top) / rect.height - 0.5;
    };
    window.addEventListener('mousemove', onMove);

    const count = Math.max(20, Math.floor(40 + (intensity / 100) * 80));
    const particles = Array.from({ length: count }, () => {
      const isRain = effect === 'rain';
      const isSnow = effect === 'snow';
      return {
        x: Math.random(),
        y: Math.random(),
        vx: isRain ? -0.0004 : isSnow ? (Math.random() - 0.5) * 0.0002 : (Math.random() - 0.5) * 0.0003,
        vy: isRain ? 0.0028 + Math.random() * 0.004 : isSnow ? 0.0004 + Math.random() * 0.0009 : (Math.random() - 0.5) * 0.0002,
        r: isRain ? 0.4 + Math.random() * 0.5 : 0.4 + Math.random() * 1.6,
        o: 0.08 + Math.random() * 0.45,
        len: isRain ? 6 + Math.random() * 16 : 0,
        drift: Math.random() * Math.PI * 2,
      };
    });

    let last = performance.now();
    const draw = (now) => {
      const dt = Math.min(40, now - last);
      last = now;
      ctx.clearRect(0, 0, w, h);
      const mx = mouseRef.current.x;
      const my = mouseRef.current.y;
      for (const p of particles) {
        p.drift += dt * 0.0005;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        if (p.x < -0.05) p.x = 1.05;
        if (p.x > 1.05) p.x = -0.05;
        if (p.y < -0.1) p.y = 1.1;
        if (p.y > 1.1) p.y = -0.1;
        const wobbleX = effect === 'snow' ? Math.sin(p.drift) * 0.0006 : 0;
        const px = (p.x + wobbleX) * w + mx * 22;
        const py = p.y * h + my * 22;
        if (effect === 'rain') {
          ctx.strokeStyle = `rgba(255,255,255,${p.o * 0.45})`;
          ctx.lineWidth = p.r;
          ctx.beginPath();
          ctx.moveTo(px, py);
          ctx.lineTo(px - 1, py + p.len);
          ctx.stroke();
        } else {
          ctx.fillStyle = `rgba(255,255,255,${p.o * 0.55})`;
          ctx.beginPath();
          ctx.arc(px, py, p.r, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      if (!reduced) rafRef.current = requestAnimationFrame(draw);
    };
    rafRef.current = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(rafRef.current);
      ro.disconnect();
      window.removeEventListener('mousemove', onMove);
    };
  }, [effect, intensity, reduced]);

  return <canvas ref={canvasRef} className={`pointer-events-none absolute inset-0 h-full w-full ${className}`} />;
}

// Configurable background: solid / gradient / image / video, with overlay + effect.
function BackgroundRenderer({ mode, url, effect, intensity, overlayDarkness, effectOn, drift = true }) {
  return (
    <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-black">
      {mode === 'gradient' && (
        <div className={`absolute inset-0 bg-animated-gradient ${drift ? 'animate-drift' : ''}`} />
      )}
      {mode === 'solid' && <div className="absolute inset-0 bg-black" />}
      {mode === 'image' && url && (
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{
            backgroundImage: `url(${url})`,
            filter: 'grayscale(100%) contrast(110%) brightness(0.9)',
          }}
        />
      )}
      {mode === 'video' && url && (
        <video
          src={url}
          autoPlay
          loop
          muted
          playsInline
          className="absolute inset-0 h-full w-full object-cover"
          style={{ filter: 'grayscale(100%) contrast(110%) brightness(0.9)' }}
        />
      )}
      <div className="absolute inset-0 grain opacity-60" />
      {overlayDarkness > 0 && (
        <div className="absolute inset-0 bg-black" style={{ opacity: overlayDarkness / 100 }} />
      )}
      {effectOn && effect !== 'none' && <ParticlesCanvas effect={effect} intensity={intensity} />}
      <div className="absolute inset-0 ring-soft opacity-40" />
    </div>
  );
}

// Slow-rotating conic gradient ring used around the avatar.
function ConicRing({ size = 110, thickness = 3 }) {
  return (
    <div
      className="pointer-events-none absolute rounded-full conic-ring animate-spin-slow"
      style={{ inset: -thickness, padding: thickness }}
    >
      <div className="h-full w-full rounded-full bg-black" style={{ margin: thickness }} />
    </div>
  );
}

// SVG-based monochrome avatar.
function Avatar({ name = 'L', size = 110, className = '' }) {
  const id = useId();
  return (
    <div className={`relative shrink-0 ${className}`} style={{ width: size, height: size }}>
      <ConicRing size={size} thickness={3} />
      <div
        className="relative h-full w-full overflow-hidden rounded-full ring-1 ring-white/20"
        style={{
          background:
            'radial-gradient(ellipse at 30% 25%, rgba(255,255,255,0.18) 0%, rgba(255,255,255,0.04) 55%, rgba(0,0,0,1) 100%), #0a0a0a',
        }}
      >
        <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full">
          <defs>
            <linearGradient id={`g-${id}`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="rgba(255,255,255,0.95)" />
              <stop offset="100%" stopColor="rgba(255,255,255,0.35)" />
            </linearGradient>
            <pattern id={`p-${id}`} width="6" height="6" patternUnits="userSpaceOnUse">
              <circle cx="1" cy="1" r="0.5" fill="rgba(255,255,255,0.04)" />
            </pattern>
          </defs>
          <rect width="100" height="100" fill={`url(#p-${id})`} />
          <text
            x="50"
            y="68"
            textAnchor="middle"
            fontFamily="Inter, sans-serif"
            fontSize="58"
            fontWeight="800"
            letterSpacing="-3"
            fill={`url(#g-${id})`}
          >
            {name.slice(0, 1).toUpperCase()}
          </text>
        </svg>
      </div>
    </div>
  );
}

function Sparkline({ data, height = 36, className = '' }) {
  const w = 100;
  const max = Math.max(...data);
  const min = Math.min(...data);
  const range = max - min || 1;
  const step = w / (data.length - 1);
  const points = data
    .map((v, i) => `${i * step},${height - 4 - ((v - min) / range) * (height - 8)}`)
    .join(' ');
  const area = `0,${height} ${points} ${w},${height}`;
  return (
    <svg viewBox={`0 0 ${w} ${height}`} preserveAspectRatio="none" className={`w-full ${className}`}>
      <polygon points={area} className="sparkline-fill" />
      <polyline points={points} className="sparkline" />
    </svg>
  );
}

// ============================================================================
//  SHARED LAYOUT
// ============================================================================

function LanguageDropdown({ value, onChange }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  useEffect(() => {
    const onDoc = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('mousedown', onDoc);
    return () => document.removeEventListener('mousedown', onDoc);
  }, []);
  const current = LANGS.find((l) => l.code === value) || LANGS[0];
  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="inline-flex h-9 items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.03] px-3 text-sm text-white/80 transition-colors duration-200 ease-soft hover:bg-white/[0.07] hover:text-white"
        aria-haspopup="listbox"
        aria-expanded={open}
      >
        <I.globe className="h-3.5 w-3.5" />
        <span>{current.code.toUpperCase()}</span>
        <I.chevron className={`h-3.5 w-3.5 transition-transform duration-200 ease-soft ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <div
          role="listbox"
          className="absolute right-0 top-11 z-50 min-w-[160px] overflow-hidden rounded-2xl border border-white/10 bg-black/85 p-1 shadow-card backdrop-blur-xl animate-fade-in"
        >
          {LANGS.map((l) => (
            <button
              key={l.code}
              type="button"
              role="option"
              aria-selected={l.code === value}
              onClick={() => {
                onChange(l.code);
                setOpen(false);
              }}
              className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-sm transition-colors duration-150 ease-soft ${
                l.code === value ? 'bg-white/10 text-white' : 'text-white/70 hover:bg-white/5 hover:text-white'
              }`}
            >
              <span>{l.label}</span>
              <span className="text-[10px] uppercase tracking-widest text-white/40">{l.code}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function Wordmark({ navigate, className = '' }) {
  return (
    <button
      type="button"
      onClick={() => navigate('/')}
      className={`group inline-flex items-center gap-2 ${className}`}
    >
      <span className="relative grid h-7 w-7 place-items-center rounded-lg border border-white/15 bg-white/[0.04] transition-colors duration-200 ease-soft group-hover:border-white/30">
        <span className="absolute inset-0 rounded-lg bg-white/[0.05] opacity-0 transition-opacity duration-200 group-hover:opacity-100" />
        <svg viewBox="0 0 24 24" className="relative h-3.5 w-3.5 text-white">
          <path d="M5 4h4v12h6v4H5V4Z" fill="currentColor" />
          <circle cx="17" cy="6" r="3" fill="currentColor" />
        </svg>
      </span>
      <span className="text-[15px] font-semibold tracking-tight text-white">
        lorn<span className="text-white/40">.lol</span>
      </span>
    </button>
  );
}

function Header({ navigate, route, lang, setLang }) {
  const y = useScrollY();
  const blurred = y > 8;
  const [mobileOpen, setMobileOpen] = useState(false);
  useEffect(() => {
    setMobileOpen(false);
  }, [route]);

  const navItems = [
    { label: 'Help Center', href: '#help' },
    { label: 'Discord', href: 'https://discord.gg' },
    { label: 'Leaderboard', to: '/leaderboard' },
    { label: 'Pricing', to: '/pricing' },
  ];

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 transition-all duration-300 ease-soft ${
        blurred
          ? 'border-b border-white/[0.08] bg-black/55 backdrop-blur-xl'
          : 'border-b border-transparent bg-transparent'
      }`}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-8">
          <Wordmark navigate={navigate} />
          <nav className="hidden items-center gap-1 md:flex">
            {navItems.map((it) =>
              it.to ? (
                <button
                  key={it.label}
                  type="button"
                  onClick={() => navigate(it.to)}
                  className="rounded-full px-3 py-1.5 text-sm text-white/70 transition-colors duration-200 ease-soft hover:bg-white/5 hover:text-white"
                >
                  {it.label}
                </button>
              ) : (
                <a
                  key={it.label}
                  href={it.href}
                  className="rounded-full px-3 py-1.5 text-sm text-white/70 transition-colors duration-200 ease-soft hover:bg-white/5 hover:text-white"
                >
                  {it.label}
                </a>
              )
            )}
          </nav>
        </div>
        <div className="hidden items-center gap-2 md:flex">
          <LanguageDropdown value={lang} onChange={setLang} />
          <Button variant="ghost" size="sm" onClick={() => navigate('/login')}>
            Login
          </Button>
          <Button variant="solid" size="sm" onClick={() => navigate('/register')}>
            Sign Up Free
          </Button>
        </div>
        <button
          type="button"
          onClick={() => setMobileOpen((o) => !o)}
          className="grid h-10 w-10 place-items-center rounded-full border border-white/10 bg-white/[0.03] text-white/80 transition-colors duration-200 ease-soft hover:bg-white/[0.07] md:hidden"
          aria-label="Toggle menu"
          aria-expanded={mobileOpen}
        >
          {mobileOpen ? <I.xmark className="h-5 w-5" /> : <I.menu className="h-5 w-5" />}
        </button>
      </div>
      {mobileOpen && (
        <div className="border-t border-white/[0.08] bg-black/90 backdrop-blur-xl md:hidden">
          <div className="mx-auto flex max-w-7xl flex-col gap-1 px-4 py-4">
            {navItems.map((it) =>
              it.to ? (
                <button
                  key={it.label}
                  type="button"
                  onClick={() => navigate(it.to)}
                  className="rounded-xl px-3 py-2.5 text-left text-base text-white/80 hover:bg-white/5"
                >
                  {it.label}
                </button>
              ) : (
                <a
                  key={it.label}
                  href={it.href}
                  className="rounded-xl px-3 py-2.5 text-left text-base text-white/80 hover:bg-white/5"
                >
                  {it.label}
                </a>
              )
            )}
            <div className="mt-2 flex items-center gap-2">
              <LanguageDropdown value={lang} onChange={setLang} />
              <Button variant="outline" size="sm" onClick={() => navigate('/login')} className="flex-1">
                Login
              </Button>
              <Button variant="solid" size="sm" onClick={() => navigate('/register')} className="flex-1">
                Sign Up
              </Button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}

function Footer({ navigate, lang, setLang }) {
  const cols = [
    {
      title: 'General',
      items: [
        { label: 'Home', to: '/' },
        { label: 'Pricing', to: '/pricing' },
        { label: 'Leaderboard', to: '/leaderboard' },
        { label: 'Login', to: '/login' },
        { label: 'Register', to: '/register' },
      ],
    },
    {
      title: 'Resources',
      items: [
        { label: 'Help Center', href: '#help' },
        { label: 'API Reference', href: '#api' },
        { label: 'Status', href: '#status' },
        { label: 'Changelog', href: '#changelog' },
        { label: 'Blog', href: '#blog' },
      ],
    },
    {
      title: 'Contact',
      items: [
        { label: 'Discord', href: '#discord' },
        { label: 'Email — hi@lorn.lol', href: 'mailto:hi@lorn.lol' },
        { label: 'Press Kit', href: '#press' },
        { label: 'Partnerships', href: '#partners' },
        { label: 'Report Abuse', href: '#abuse' },
      ],
    },
    {
      title: 'Legal',
      items: [
        { label: 'Terms of Service', href: '#tos' },
        { label: 'Privacy Policy', href: '#privacy' },
        { label: 'Cookies', href: '#cookies' },
        { label: 'DMCA', href: '#dmca' },
        { label: 'Imprint', href: '#imprint' },
      ],
    },
  ];
  return (
    <footer className="relative mt-20 border-t border-white/[0.06] bg-black">
      <div className="mx-auto max-w-7xl px-4 pb-12 pt-16 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 gap-10 md:grid-cols-6">
          <div className="col-span-2">
            <Wordmark navigate={navigate} />
            <p className="mt-3 max-w-xs text-sm leading-relaxed text-white/55">
              the cleanest link-in-bio on the internet. one page, every link, zero clutter.
            </p>
            <div className="mt-5 flex items-center gap-2">
              <LanguageDropdown value={lang} onChange={setLang} />
            </div>
          </div>
          {cols.map((c) => (
            <div key={c.title}>
              <h4 className="mb-3 text-xs uppercase tracking-[0.18em] text-white/45">{c.title}</h4>
              <ul className="space-y-2.5">
                {c.items.map((it) => (
                  <li key={it.label}>
                    {it.to ? (
                      <button
                        type="button"
                        onClick={() => navigate(it.to)}
                        className="text-sm text-white/70 transition-colors duration-200 hover:text-white"
                      >
                        {it.label}
                      </button>
                    ) : (
                      <a
                        href={it.href}
                        className="text-sm text-white/70 transition-colors duration-200 hover:text-white"
                      >
                        {it.label}
                      </a>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="mt-14 flex flex-col items-start justify-between gap-4 border-t border-white/[0.06] pt-6 sm:flex-row sm:items-center">
          <p className="text-xs text-white/40">© 2026 lorn.lol — all rights reserved.</p>
          <div className="flex items-center gap-2">
            {['discord', 'x', 'instagram', 'tiktok', 'github', 'youtube', 'spotify'].map((p) => (
              <a
                key={p}
                href="#"
                aria-label={p}
                className="grid h-9 w-9 place-items-center rounded-full border border-white/10 bg-white/[0.03] text-white/70 transition-all duration-200 ease-soft hover:scale-105 hover:border-white/25 hover:bg-white/[0.07] hover:text-white"
              >
                <SocialIcon platform={p} className="h-4 w-4" />
              </a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}

// ============================================================================
//  AUDIO BAR — pinned bottom of /lorn
// ============================================================================

function AudioBar({ audio, audioRef, onAudioUpdate }) {
  const [playing, setPlaying] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [duration, setDuration] = useState(0);
  const [muted, setMuted] = useState(false);
  const [error, setError] = useState(false);

  useEffect(() => {
    const el = audioRef.current;
    if (!el) return;
    el.volume = audio.volume;
    el.loop = true;
    const onTime = () => setElapsed(el.currentTime || 0);
    const onDur = () => setDuration(el.duration || 0);
    const onPlay = () => setPlaying(true);
    const onPause = () => setPlaying(false);
    const onErr = () => setError(true);
    el.addEventListener('timeupdate', onTime);
    el.addEventListener('loadedmetadata', onDur);
    el.addEventListener('play', onPlay);
    el.addEventListener('pause', onPause);
    el.addEventListener('error', onErr);
    return () => {
      el.removeEventListener('timeupdate', onTime);
      el.removeEventListener('loadedmetadata', onDur);
      el.removeEventListener('play', onPlay);
      el.removeEventListener('pause', onPause);
      el.removeEventListener('error', onErr);
    };
  }, [audioRef, audio.volume]);

  const toggle = () => {
    const el = audioRef.current;
    if (!el) return;
    if (el.paused) el.play().catch(() => setError(true));
    else el.pause();
  };
  const seek = (v) => {
    const el = audioRef.current;
    if (el) el.currentTime = v;
  };
  const setVol = (v) => {
    const el = audioRef.current;
    if (el) {
      el.volume = v;
      el.muted = v === 0;
    }
    onAudioUpdate({ ...audio, volume: v });
    setMuted(v === 0);
  };
  const fmt = (s) => {
    if (!isFinite(s) || s < 0) s = 0;
    const m = Math.floor(s / 60);
    const ss = Math.floor(s % 60);
    return `${m}:${String(ss).padStart(2, '0')}`;
  };

  return (
    <div className="pointer-events-auto fixed inset-x-0 bottom-0 z-30 px-3 pb-3 sm:px-6 sm:pb-6">
      <div className="glass-strong mx-auto flex max-w-3xl items-center gap-3 rounded-2xl px-3 py-2.5 sm:gap-4 sm:px-4 sm:py-3 animate-slide-up">
        <button
          type="button"
          onClick={toggle}
          disabled={error}
          aria-label={playing ? 'Pause' : 'Play'}
          className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-white text-black transition-transform duration-200 ease-soft hover:scale-105 active:scale-95 disabled:opacity-40"
        >
          {playing ? <I.pause className="h-4 w-4" /> : <I.play className="h-4 w-4 translate-x-[1px]" />}
        </button>
        <div className="flex min-w-0 flex-1 flex-col gap-1.5">
          <div className="flex items-center justify-between gap-3 text-xs">
            <div className="relative min-w-0 flex-1 overflow-hidden">
              <div className="flex gap-12 whitespace-nowrap animate-drift">
                <span className="font-medium text-white">{audio.title}</span>
                <span className="text-white/30">·</span>
                <span className="text-white/50">{audio.artist}</span>
                <span className="text-white/30">·</span>
                <span className="text-white/50">cc0 ambient loop</span>
                <span className="text-white/30">·</span>
                <span className="font-medium text-white">{audio.title}</span>
                <span className="text-white/30">·</span>
                <span className="text-white/50">{audio.artist}</span>
              </div>
            </div>
            <span className="shrink-0 font-mono tabular-nums text-white/60">
              {fmt(elapsed)} / {fmt(duration)}
            </span>
          </div>
          <input
            type="range"
            min={0}
            max={duration || 1}
            step={0.1}
            value={Math.min(elapsed, duration || 0)}
            onChange={(e) => seek(Number(e.target.value))}
            disabled={!duration}
            className="!h-[3px]"
          />
        </div>
        <div className="hidden w-32 items-center gap-2 sm:flex">
          <button
            type="button"
            onClick={() => setVol(muted || audio.volume === 0 ? 0.55 : 0)}
            aria-label="Toggle mute"
            className="text-white/70 transition-colors duration-200 hover:text-white"
          >
            {muted || audio.volume === 0 ? <I.mute className="h-4 w-4" /> : <I.volume className="h-4 w-4" />}
          </button>
          <input
            type="range"
            min={0}
            max={1}
            step={0.01}
            value={muted ? 0 : audio.volume}
            onChange={(e) => setVol(Number(e.target.value))}
            className="!h-[3px]"
          />
        </div>
        {error && <span className="hidden text-[11px] text-white/40 sm:inline">track unavailable</span>}
      </div>
    </div>
  );
}

// ============================================================================
//  PROFILE CARD — the centerpiece, used on /lorn and as dashboard preview
// ============================================================================

function BadgeRow({ badges }) {
  const items = [];
  if (badges.staff) items.push({ k: 'staff', icon: I.shield, label: 'Staff', tip: 'lorn.lol team member' });
  if (badges.og) items.push({ k: 'og', icon: I.lock, label: 'OG', tip: 'original early member' });
  if (badges.premium) items.push({ k: 'premium', icon: I.star, label: 'Premium', tip: 'lifetime subscriber' });
  if (badges.verified) items.push({ k: 'verified', icon: I.verified, label: 'Verified', tip: 'identity confirmed' });
  return (
    <div className="flex flex-wrap items-center justify-center gap-1.5">
      {items.map((b) => (
        <Pill key={b.k} icon={b.icon} label={b.label} tooltip={b.tip} accent={b.k === 'premium'} />
      ))}
    </div>
  );
}

function ProfileCard({ profile, card }) {
  return (
    <div className="relative w-full">
      <GlassCard
        glow={card.edgeGlow}
        className="relative mx-auto w-full max-w-[420px] animate-blur-in px-6 pb-7 pt-16 sm:px-8 sm:pb-8 sm:pt-20"
        style={{
          borderRadius: `${card.radius}px`,
          background: `rgba(255,255,255,${card.fillOpacity / 100})`,
          backdropFilter: `blur(${card.blur}px) saturate(140%)`,
          WebkitBackdropFilter: `blur(${card.blur}px) saturate(140%)`,
        }}
      >
        <div className="absolute -top-[55px] left-1/2 -translate-x-1/2">
          <Avatar name={profile.username} size={110} />
        </div>
        <div className="text-center">
          <div className="flex items-center justify-center gap-1.5 text-[26px] font-extrabold leading-none tracking-tightest text-white">
            <span>{profile.username}</span>
            {profile.badges.verified && <I.verified className="h-5 w-5 text-white/80" />}
            {profile.usernameEffect === 'shimmer' ? (
              <span
                className="ml-1 bg-gradient-to-r from-white/30 via-white to-white/30 bg-clip-text text-base font-medium tracking-tight text-transparent animate-shimmer"
                style={{ backgroundSize: '200% 100%' }}
              >
                {profile.typewriterStrings[0]}
              </span>
            ) : (
              profile.usernameEffect === 'typewriter' && (
                <span className="ml-1 text-base font-medium tracking-tight text-white/80">
                  <Typewriter strings={profile.typewriterStrings} />
                </span>
              )
            )}
          </div>
          <div className="mt-4">
            <BadgeRow badges={profile.badges} />
          </div>
          <p className="mx-auto mt-5 max-w-[320px] text-balance text-[15px] leading-relaxed text-white/70">
            {profile.bio}
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
            {profile.socials.map((s) => (
              <a
                key={s.id}
                href={s.url}
                aria-label={s.label}
                className="group grid h-11 w-11 place-items-center rounded-2xl border border-white/10 bg-white/[0.04] text-white/80 transition-all duration-300 ease-soft hover:-translate-y-0.5 hover:scale-105 hover:border-white/25 hover:bg-white/[0.09] hover:text-white"
              >
                <SocialIcon platform={s.platform} className="h-[18px] w-[18px]" />
              </a>
            ))}
          </div>
          <div className="mt-6 flex items-center justify-center gap-2 text-xs text-white/55">
            <I.eye className="h-3.5 w-3.5" />
            <span className="font-mono tabular-nums">
              <CountUp value={profile.viewCount} duration={2200} />
            </span>
            <span className="text-white/30">·</span>
            <span>{profile.location}</span>
            <span className="text-white/30">·</span>
            <span>joined {profile.joined}</span>
          </div>
        </div>
      </GlassCard>
    </div>
  );
}

// ============================================================================
//  PAGES
// ============================================================================

// ---------- HOME ----------

function ProductMockDashboard() {
  return (
    <div
      className="relative w-[280px] overflow-hidden rounded-2xl border border-white/10 bg-white/[0.03] p-3 shadow-card backdrop-blur-md sm:w-[320px]"
      style={{ transform: 'rotate(-3deg)' }}
    >
      <div className="mb-2 flex items-center gap-1.5">
        <span className="h-2 w-2 rounded-full bg-white/30" />
        <span className="h-2 w-2 rounded-full bg-white/20" />
        <span className="h-2 w-2 rounded-full bg-white/10" />
      </div>
      <div className="flex gap-2">
        <div className="w-16 shrink-0 space-y-1.5">
          <div className="h-2 rounded bg-white/30" />
          <div className="h-1.5 rounded bg-white/10" />
          <div className="h-1.5 rounded bg-white/10" />
          <div className="h-1.5 rounded bg-white/10" />
        </div>
        <div className="flex-1 space-y-1.5">
          <div className="rounded-md border border-white/10 bg-white/[0.03] p-2">
            <div className="mb-1 h-1.5 w-1/3 rounded bg-white/30" />
            <Sparkline data={[3, 5, 4, 7, 6, 9, 8, 12, 10, 14, 12, 18]} height={22} />
          </div>
          <div className="grid grid-cols-2 gap-1.5">
            <div className="rounded-md border border-white/10 bg-white/[0.03] p-2">
              <div className="h-1 w-1/2 rounded bg-white/20" />
              <div className="mt-1 text-[10px] font-mono text-white/70">1.28M</div>
            </div>
            <div className="rounded-md border border-white/10 bg-white/[0.03] p-2">
              <div className="h-1 w-1/2 rounded bg-white/20" />
              <div className="mt-1 text-[10px] font-mono text-white/70">49.8K</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function ProductMockProfile() {
  return (
    <div
      className="relative w-[260px] overflow-hidden rounded-2xl border border-white/10 bg-white/[0.04] p-4 pt-10 shadow-card backdrop-blur-md sm:w-[290px]"
      style={{ transform: 'rotate(2.5deg)' }}
    >
      <div className="absolute -top-7 left-1/2 -translate-x-1/2">
        <div className="grid h-14 w-14 place-items-center rounded-full border border-white/20 bg-white/[0.05] text-lg font-extrabold text-white">
          L
        </div>
      </div>
      <div className="text-center">
        <div className="text-base font-extrabold tracking-tight text-white">lorn</div>
        <div className="mx-auto mt-2 h-1.5 w-3/4 rounded bg-white/10" />
        <div className="mx-auto mt-1.5 h-1.5 w-1/2 rounded bg-white/10" />
        <div className="mt-3 flex justify-center gap-1">
          {['discord', 'x', 'github', 'spotify'].map((p) => (
            <div
              key={p}
              className="grid h-7 w-7 place-items-center rounded-lg border border-white/10 bg-white/[0.04] text-white/70"
            >
              <SocialIcon platform={p} className="h-3.5 w-3.5" />
            </div>
          ))}
        </div>
        <div className="mt-3 flex items-center justify-center gap-1 text-[10px] text-white/50">
          <span className="h-1.5 w-1.5 rounded-full bg-white/50" />
          <span className="font-mono">1,284,019</span>
        </div>
      </div>
    </div>
  );
}

function HomePage({ navigate }) {
  return (
    <div className="relative">
      {/* HERO */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-animated-gradient" aria-hidden />
        <div className="absolute inset-0 grain opacity-50" aria-hidden />
        <div className="relative mx-auto max-w-7xl px-4 pb-20 pt-36 sm:px-6 sm:pt-44 lg:px-8">
          <Reveal>
            <div className="mx-auto max-w-3xl text-center">
              <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-[11px] uppercase tracking-[0.2em] text-white/70">
                <span className="h-1.5 w-1.5 rounded-full bg-white animate-pulse-soft" />
                100% monochrome — built to last
              </span>
              <h1 className="mt-6 text-balance text-5xl font-extrabold leading-[0.95] tracking-tightest text-white sm:text-7xl lg:text-[88px]">
                one page, every link,
                <br className="hidden sm:block" /> zero clutter.
              </h1>
              <p className="mx-auto mt-6 max-w-xl text-balance text-lg leading-relaxed text-white/65">
                the cleanest link-in-bio on the internet. claim a username, drop your links, ship a profile in under a minute.
              </p>
              <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">
                <Button size="lg" onClick={() => navigate('/register')}>
                  Sign Up for Free
                  <I.arrow className="h-4 w-4" />
                </Button>
                <Button size="lg" variant="outline" onClick={() => navigate('/pricing')}>
                  View Pricing
                </Button>
              </div>
            </div>
          </Reveal>
          <Reveal delay={150}>
            <div className="relative mx-auto mt-16 flex h-[260px] max-w-3xl items-center justify-center sm:mt-24 sm:h-[320px]">
              <div className="absolute -left-2 top-2 sm:left-6 sm:top-6">
                <ProductMockDashboard />
              </div>
              <div className="absolute -right-2 bottom-2 sm:right-6 sm:bottom-6">
                <ProductMockProfile />
              </div>
              <div className="absolute inset-0 -z-10 mx-auto h-44 w-44 rounded-full bg-white/[0.04] blur-3xl" />
            </div>
          </Reveal>
        </div>
      </section>

      {/* STATS */}
      <section className="relative border-y border-white/[0.06] bg-black/40 py-14 backdrop-blur-sm">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal>
            <p className="text-center text-base text-white/70">
              over <span className="font-mono text-white"><CountUp value={1840000} duration={2000} /></span> people use lorn.lol
            </p>
          </Reveal>
          <div className="mt-10 grid grid-cols-2 gap-6 sm:grid-cols-4">
            {[
              { v: 72300000, label: 'Profile Views', suffix: '+' },
              { v: 1840000, label: 'Users', suffix: '+' },
              { v: 610000, label: 'File Uploads', suffix: '+' },
              { v: 49800, label: 'Subscribers', suffix: '+' },
            ].map((s, i) => (
              <Reveal key={s.label} delay={i * 80}>
                <div className="text-center">
                  <div className="text-3xl font-extrabold tracking-tightest text-white sm:text-5xl">
                    <CountUp value={s.v} duration={2200} suffix={s.suffix} />
                  </div>
                  <div className="mt-1 text-xs uppercase tracking-[0.18em] text-white/45">{s.label}</div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* CLAIM */}
      <section className="relative py-24 sm:py-32">
        <div className="mx-auto max-w-3xl px-4 text-center sm:px-6 lg:px-8">
          <Reveal>
            <h2 className="text-balance text-4xl font-extrabold tracking-tightest text-white sm:text-5xl">
              claim your profile in minutes.
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-base text-white/60">
              pick a name, drop a bio, paste a few links. that's it — your page is live.
            </p>
          </Reveal>
          <Reveal delay={120}>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                navigate('/register');
              }}
              className="mx-auto mt-9 flex max-w-xl flex-col items-stretch gap-2 sm:flex-row sm:items-center"
            >
              <div className="flex h-14 flex-1 items-center rounded-full border border-white/10 bg-white/[0.04] pl-5 pr-1 backdrop-blur-md transition-colors duration-200 focus-within:border-white/25">
                <span className="text-sm text-white/50">lorn.lol/</span>
                <input
                  type="text"
                  defaultValue="yourname"
                  className="min-w-0 flex-1 bg-transparent px-1.5 text-base text-white outline-none placeholder-white/30"
                  placeholder="yourname"
                />
                <Button type="submit" size="md">
                  Claim Now
                  <I.arrow className="h-4 w-4" />
                </Button>
              </div>
            </form>
            <p className="mt-3 text-xs text-white/40">free forever · no credit card required</p>
          </Reveal>
        </div>
      </section>

      {/* PRICING TEASER */}
      <section className="relative py-20 sm:py-24">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <Reveal>
            <div className="text-center">
              <h2 className="text-balance text-4xl font-extrabold tracking-tightest text-white sm:text-5xl">
                simple, honest pricing.
              </h2>
              <p className="mx-auto mt-4 max-w-xl text-base text-white/60">
                start free, upgrade once, keep it forever. no subscriptions, no surprises.
              </p>
            </div>
          </Reveal>
          <div className="mt-12 grid gap-5 md:grid-cols-2">
            <Reveal>
              <div className="glass relative h-full rounded-3xl p-7 sm:p-8">
                <div className="flex items-baseline justify-between">
                  <h3 className="text-xl font-semibold text-white">Free</h3>
                  <span className="rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-0.5 text-[10px] uppercase tracking-[0.18em] text-white/55">
                    forever
                  </span>
                </div>
                <div className="mt-5 flex items-baseline gap-1.5">
                  <span className="text-5xl font-extrabold tracking-tightest text-white">0€</span>
                  <span className="text-sm text-white/50">/ lifetime</span>
                </div>
                <ul className="mt-6 space-y-2.5">
                  {[
                    'custom lorn.lol/username',
                    'unlimited links',
                    'animated gradient background',
                    '5 GB image hosting',
                    '8 monochrome social icons',
                    'basic analytics',
                  ].map((f) => (
                    <li key={f} className="flex items-start gap-2.5 text-[15px] text-white/75">
                      <I.check className="mt-0.5 h-4 w-4 shrink-0 text-white/80" />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
                <Button variant="outline" className="mt-8 w-full" onClick={() => navigate('/register')}>
                  Get Started
                </Button>
              </div>
            </Reveal>
            <Reveal delay={100}>
              <div
                className="relative h-full rounded-3xl border border-white/20 bg-white/[0.06] p-7 shadow-card sm:p-8"
                style={{ boxShadow: '0 30px 80px -20px rgba(0,0,0,0.8), 0 0 60px -20px rgba(255,255,255,0.18)' }}
              >
                <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-black">
                    <I.star className="h-3 w-3" />
                    Most Popular
                  </span>
                </div>
                <div className="flex items-baseline justify-between">
                  <h3 className="text-xl font-semibold text-white">Premium</h3>
                  <span className="rounded-full border border-white/15 bg-white/[0.06] px-2.5 py-0.5 text-[10px] uppercase tracking-[0.18em] text-white/70">
                    lifetime
                  </span>
                </div>
                <div className="mt-5 flex items-baseline gap-1.5">
                  <span className="text-5xl font-extrabold tracking-tightest text-white">7,99€</span>
                  <span className="text-sm text-white/50">/ lifetime</span>
                </div>
                <p className="mt-2 text-sm text-white/55">pay once. keep it forever.</p>
                <ul className="mt-6 space-y-2.5">
                  {[
                    'everything in Free',
                    'image & video backgrounds',
                    'particles / rain / snow effects',
                    'built-in music player',
                    'unlimited image hosting',
                    'custom domain support',
                    'remove lorn.lol branding',
                    'priority support',
                  ].map((f) => (
                    <li key={f} className="flex items-start gap-2.5 text-[15px] text-white/85">
                      <I.check className="mt-0.5 h-4 w-4 shrink-0 text-white" />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
                <Button variant="solid" className="mt-8 w-full" onClick={() => navigate('/register')}>
                  Upgrade to Premium
                  <I.arrow className="h-4 w-4" />
                </Button>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="relative py-20 sm:py-24">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
          <Reveal>
            <div className="text-center">
              <h2 className="text-balance text-4xl font-extrabold tracking-tightest text-white sm:text-5xl">
                questions, answered.
              </h2>
              <p className="mx-auto mt-4 max-w-xl text-base text-white/60">
                if anything else is unclear, our help center is one click away.
              </p>
            </div>
          </Reveal>
          <Reveal delay={100}>
            <div className="mt-10">
              <Accordion items={FAQ} />
            </div>
          </Reveal>
        </div>
      </section>

      {/* FOOTER CTA BANNER */}
      <section className="relative">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <Reveal>
            <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-b from-white/[0.06] to-white/[0.02] p-10 text-center sm:p-16">
              <div className="absolute inset-0 grain opacity-50" aria-hidden />
              <div className="relative">
                <h3 className="text-balance text-3xl font-extrabold tracking-tightest text-white sm:text-5xl">
                  ready to claim lorn.lol/<span className="text-white/55">yourname</span>?
                </h3>
                <p className="mx-auto mt-4 max-w-lg text-base text-white/60">
                  two minutes to set up, free forever to use, premium is €7,99 once.
                </p>
                <div className="mt-7 flex flex-col items-center justify-center gap-3 sm:flex-row">
                  <Button size="lg" onClick={() => navigate('/register')}>
                    Get Started Free
                    <I.arrow className="h-4 w-4" />
                  </Button>
                  <Button size="lg" variant="outline" onClick={() => navigate('/lorn')}>
                    See a Live Profile
                  </Button>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  );
}

// ---------- LORN (PROFILE) ----------

function LornPage({ profile, background, card, audio, audioRef, navigate }) {
  const [entered, setEntered] = useState(false);
  const [transitioning, setTransitioning] = useState(false);

  const enter = () => {
    setTransitioning(true);
    setTimeout(() => {
      setEntered(true);
      const el = audioRef.current;
      if (el) {
        el.volume = audio.volume;
        el.play().catch(() => {});
      }
    }, 500);
  };

  return (
    <div className="relative min-h-screen">
      <BackgroundRenderer {...background} />

      {/* Entry gate */}
      {!entered && (
        <div
          className={`fixed inset-0 z-50 grid place-items-center bg-black transition-all duration-500 ease-soft ${
            transitioning ? 'pointer-events-none scale-105 opacity-0 blur-2xl' : 'opacity-100'
          }`}
        >
          <div className="pointer-events-none absolute inset-0 opacity-40">
            <ParticlesCanvas effect="particles" intensity={40} />
          </div>
          <div className="pointer-events-none absolute inset-0 bg-animated-gradient" />
          <button
            type="button"
            onClick={enter}
            className="group relative z-10 flex flex-col items-center gap-3 px-6 py-4 transition-transform duration-300 ease-soft active:scale-95"
          >
            <span className="text-[11px] uppercase tracking-[0.4em] text-white/40">lorn.lol</span>
            <span className="text-3xl font-light tracking-tightest text-white animate-pulse-slow sm:text-4xl">
              click to enter
            </span>
            <span className="text-xs text-white/40">audio starts on click</span>
          </button>
          <div className="absolute bottom-8 left-1/2 -translate-x-1/2 text-[10px] uppercase tracking-[0.3em] text-white/25">
            18+ recommended · headphones suggested
          </div>
        </div>
      )}

      {/* Profile content */}
      <div
        className={`relative mx-auto flex min-h-screen max-w-5xl flex-col items-center justify-center px-4 pb-32 pt-24 sm:px-6 lg:px-8 ${
          entered ? 'animate-fade-in' : 'opacity-0'
        }`}
      >
        <button
          type="button"
          onClick={() => navigate('/')}
          className="absolute left-4 top-5 z-10 inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5 text-xs text-white/70 backdrop-blur-md transition-colors duration-200 hover:bg-white/[0.08] hover:text-white sm:left-6 sm:top-6"
        >
          <I.arrow className="h-3 w-3 rotate-180" />
          back to lorn.lol
        </button>
        <ProfileCard profile={profile} card={card} />
      </div>

      {entered && <AudioBar audio={audio} audioRef={audioRef} onAudioUpdate={() => {}} />}
    </div>
  );
}

// ---------- DASHBOARD ----------

function DashboardPage({ profile, setProfile, background, setBackground, card, setCard, audio, setAudio, navigate }) {
  const [section, setSection] = useState('overview');
  const sections = [
    { id: 'overview', label: 'Overview', icon: I.spark },
    { id: 'profile', label: 'Profile', icon: I.eye },
    { id: 'background', label: 'Background', icon: I.bolt },
    { id: 'card', label: 'Card', icon: I.link },
    { id: 'audio', label: 'Audio', icon: I.volume },
    { id: 'socials', label: 'Socials', icon: I.globe },
  ];

  const resetAll = () => {
    setProfile(PROFILE_DEFAULTS);
    setBackground(BACKGROUND_DEFAULTS);
    setCard(CARD_DEFAULTS);
    setAudio(AUDIO_DEFAULTS);
  };

  return (
    <div className="relative mx-auto max-w-7xl px-4 pb-24 pt-24 sm:px-6 lg:px-8">
      <div className="grid gap-6 lg:grid-cols-[260px_1fr_360px]">
        {/* Sidebar */}
        <aside className="lg:sticky lg:top-24 lg:self-start">
          <div className="glass rounded-3xl p-3">
            <div className="px-3 py-2">
              <p className="text-[10px] uppercase tracking-[0.2em] text-white/40">dashboard</p>
              <p className="mt-1 text-sm font-semibold text-white">@lorn</p>
            </div>
            <nav className="mt-1 space-y-0.5">
              {sections.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setSection(s.id)}
                  className={`flex w-full items-center gap-2.5 rounded-2xl px-3 py-2 text-left text-sm transition-colors duration-200 ease-soft ${
                    section === s.id
                      ? 'bg-white/[0.08] text-white'
                      : 'text-white/65 hover:bg-white/[0.04] hover:text-white'
                  }`}
                >
                  <s.icon className="h-4 w-4" />
                  {s.label}
                </button>
              ))}
            </nav>
            <div className="mt-3 border-t border-white/[0.06] pt-3">
              <button
                type="button"
                onClick={resetAll}
                className="flex w-full items-center gap-2.5 rounded-2xl px-3 py-2 text-left text-sm text-white/65 transition-colors duration-200 ease-soft hover:bg-white/[0.04] hover:text-white"
              >
                <I.bolt className="h-4 w-4" />
                Reset to defaults
              </button>
              <button
                type="button"
                onClick={() => navigate('/lorn')}
                className="mt-1 flex w-full items-center gap-2.5 rounded-2xl bg-white/[0.06] px-3 py-2 text-left text-sm text-white transition-all duration-200 ease-soft hover:bg-white/[0.1]"
              >
                <I.eye className="h-4 w-4" />
                Open live profile
              </button>
            </div>
          </div>
        </aside>

        {/* Main panel */}
        <main className="glass min-h-[600px] rounded-3xl p-6 sm:p-8">
          {section === 'overview' && <DashOverview profile={profile} />}
          {section === 'profile' && <DashProfile profile={profile} setProfile={setProfile} />}
          {section === 'background' && <DashBackground background={background} setBackground={setBackground} />}
          {section === 'card' && <DashCard card={card} setCard={setCard} />}
          {section === 'audio' && <DashAudio audio={audio} setAudio={setAudio} />}
          {section === 'socials' && <DashSocials profile={profile} setProfile={setProfile} />}
        </main>

        {/* Live preview */}
        <aside className="lg:sticky lg:top-24 lg:self-start">
          <div className="mb-3 flex items-center justify-between px-1">
            <p className="text-[10px] uppercase tracking-[0.2em] text-white/40">live preview</p>
            <span className="flex items-center gap-1.5 text-[10px] uppercase tracking-[0.2em] text-white/40">
              <span className="h-1.5 w-1.5 animate-pulse-soft rounded-full bg-white" />
              updating
            </span>
          </div>
          <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-black/50 p-4">
            <BackgroundRenderer {...background} drift={false} />
            <div className="relative py-6">
              <ProfileCard profile={profile} card={card} />
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}

function DashOverview({ profile }) {
  const spark1 = [4, 6, 5, 8, 7, 10, 9, 12, 11, 14, 13, 18, 16, 22, 20, 26];
  const spark2 = [3, 4, 3, 5, 4, 6, 5, 7, 6, 8, 7, 9, 8, 10, 9, 11];
  return (
    <div>
      <h2 className="text-2xl font-bold tracking-tight text-white">Overview</h2>
      <p className="mt-1 text-sm text-white/55">last 7 days · private to you</p>
      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
          <div className="flex items-center justify-between text-xs uppercase tracking-[0.18em] text-white/45">
            <span>Profile Views</span>
            <I.eye className="h-3.5 w-3.5" />
          </div>
          <div className="mt-2 text-3xl font-extrabold tracking-tightest text-white">
            {profile.viewCount.toLocaleString()}
          </div>
          <div className="mt-1 text-xs text-white/45">+12.4% vs last week</div>
          <div className="mt-4">
            <Sparkline data={spark1} height={42} />
          </div>
        </div>
        <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
          <div className="flex items-center justify-between text-xs uppercase tracking-[0.18em] text-white/45">
            <span>Clicks</span>
            <I.link className="h-3.5 w-3.5" />
          </div>
          <div className="mt-2 text-3xl font-extrabold tracking-tightest text-white">28,491</div>
          <div className="mt-1 text-xs text-white/45">+6.1% vs last week</div>
          <div className="mt-4">
            <Sparkline data={spark2} height={42} />
          </div>
        </div>
      </div>
      <div className="mt-6 rounded-2xl border border-white/10 bg-white/[0.03] p-5">
        <h3 className="text-sm font-semibold text-white">Top socials</h3>
        <div className="mt-4 space-y-2">
          {[
            { p: 'discord', n: 9841 },
            { p: 'github', n: 4218 },
            { p: 'youtube', n: 3104 },
            { p: 'x', n: 2817 },
            { p: 'spotify', n: 1902 },
          ].map((r) => {
            const max = 9841;
            return (
              <div key={r.p} className="flex items-center gap-3">
                <div className="grid h-8 w-8 place-items-center rounded-lg border border-white/10 bg-white/[0.04] text-white/75">
                  <SocialIcon platform={r.p} className="h-4 w-4" />
                </div>
                <div className="flex-1">
                  <div className="mb-1 flex items-center justify-between text-xs">
                    <span className="capitalize text-white/80">{r.p}</span>
                    <span className="font-mono text-white/55">{r.n.toLocaleString()}</span>
                  </div>
                  <div className="h-1.5 overflow-hidden rounded-full bg-white/5">
                    <div
                      className="h-full rounded-full bg-white/70"
                      style={{ width: `${(r.n / max) * 100}%` }}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function DashProfile({ profile, setProfile }) {
  const update = (patch) => setProfile((p) => ({ ...p, ...patch }));
  const updateBadges = (k, v) => setProfile((p) => ({ ...p, badges: { ...p.badges, [k]: v } }));
  return (
    <div>
      <h2 className="text-2xl font-bold tracking-tight text-white">Profile</h2>
      <p className="mt-1 text-sm text-white/55">what visitors see on your public page.</p>
      <div className="mt-6 grid gap-5 sm:grid-cols-2">
        <Input
          label="Username"
          value={profile.username}
          onChange={(e) => update({ username: e.target.value.toLowerCase().replace(/[^a-z0-9_-]/g, '') })}
        />
        <Input
          label="Display name"
          value={profile.displayName}
          onChange={(e) => update({ displayName: e.target.value })}
        />
      </div>
      <div className="mt-5">
        <Textarea
          label="Bio"
          value={profile.bio}
          onChange={(e) => update({ bio: e.target.value })}
          rows={3}
        />
      </div>
      <div className="mt-5">
        <Select
          label="Username effect"
          value={profile.usernameEffect}
          onChange={(e) => update({ usernameEffect: e.target.value })}
        >
          <option value="none">None</option>
          <option value="typewriter">Typewriter (cycle phrases)</option>
          <option value="shimmer">Shimmer</option>
        </Select>
      </div>
      {profile.usernameEffect === 'typewriter' && (
        <div className="mt-5 rounded-2xl border border-white/10 bg-white/[0.03] p-4">
          <p className="mb-2 text-xs uppercase tracking-[0.18em] text-white/45">Cycling phrases</p>
          {profile.typewriterStrings.map((s, i) => (
            <div key={i} className="mb-2 flex items-center gap-2">
              <input
                value={s}
                onChange={(e) => {
                  const next = [...profile.typewriterStrings];
                  next[i] = e.target.value;
                  update({ typewriterStrings: next });
                }}
                className="flex-1 rounded-lg border border-white/10 bg-white/[0.04] px-3 py-1.5 text-sm text-white outline-none focus:border-white/25"
              />
              <button
                type="button"
                onClick={() =>
                  update({ typewriterStrings: profile.typewriterStrings.filter((_, j) => j !== i) })
                }
                className="grid h-8 w-8 place-items-center rounded-lg text-white/50 hover:bg-white/5 hover:text-white"
                aria-label="Remove phrase"
              >
                <I.trash className="h-4 w-4" />
              </button>
            </div>
          ))}
          <Button
            size="sm"
            variant="outline"
            onClick={() => update({ typewriterStrings: [...profile.typewriterStrings, 'new phrase'] })}
          >
            <I.plus className="h-3.5 w-3.5" /> Add phrase
          </Button>
        </div>
      )}
      <div className="mt-5 grid gap-3 sm:grid-cols-2">
        <Toggle checked={profile.badges.staff} onChange={(v) => updateBadges('staff', v)} label="Staff badge" />
        <Toggle checked={profile.badges.og} onChange={(v) => updateBadges('og', v)} label="OG badge" />
        <Toggle checked={profile.badges.premium} onChange={(v) => updateBadges('premium', v)} label="Premium badge" />
        <Toggle checked={profile.badges.verified} onChange={(v) => updateBadges('verified', v)} label="Verified badge" />
      </div>
    </div>
  );
}

function DashBackground({ background, setBackground }) {
  const update = (patch) => setBackground((b) => ({ ...b, ...patch }));
  return (
    <div>
      <h2 className="text-2xl font-bold tracking-tight text-white">Background</h2>
      <p className="mt-1 text-sm text-white/55">solid, animated, or bring your own image / video.</p>
      <div className="mt-6">
        <Select label="Mode" value={background.mode} onChange={(e) => update({ mode: e.target.value })}>
          <option value="solid">Solid black</option>
          <option value="gradient">Animated gradient</option>
          <option value="image">Image (URL)</option>
          <option value="video">Video (URL)</option>
        </Select>
      </div>
      {(background.mode === 'image' || background.mode === 'video') && (
        <div className="mt-5">
          <Input
            label={background.mode === 'image' ? 'Image URL' : 'Video URL'}
            placeholder="https://…"
            value={background.url}
            onChange={(e) => update({ url: e.target.value })}
          />
          <p className="mt-2 text-xs text-white/40">images and video are auto-desaturated and darkened.</p>
        </div>
      )}
      <div className="mt-5">
        <Select label="Effect" value={background.effect} onChange={(e) => update({ effect: e.target.value })}>
          <option value="none">None</option>
          <option value="particles">Particles</option>
          <option value="rain">Rain</option>
          <option value="snow">Snow</option>
        </Select>
      </div>
      <div className="mt-5 grid gap-5 sm:grid-cols-2">
        <Slider
          label="Effect intensity"
          value={background.intensity}
          onChange={(v) => update({ intensity: v })}
          suffix="%"
        />
        <Slider
          label="Overlay darkness"
          value={background.overlayDarkness}
          onChange={(v) => update({ overlayDarkness: v })}
          suffix="%"
        />
      </div>
      <div className="mt-5">
        <Toggle
          checked={background.effectOn}
          onChange={(v) => update({ effectOn: v })}
          label="Show effects layer"
        />
      </div>
    </div>
  );
}

function DashCard({ card, setCard }) {
  const update = (patch) => setCard((c) => ({ ...c, ...patch }));
  return (
    <div>
      <h2 className="text-2xl font-bold tracking-tight text-white">Card</h2>
      <p className="mt-1 text-sm text-white/55">the glass card your profile sits inside.</p>
      <div className="mt-6 grid gap-5 sm:grid-cols-2">
        <Slider label="Backdrop blur" value={card.blur} min={0} max={48} onChange={(v) => update({ blur: v })} suffix="px" />
        <Slider label="Fill opacity" value={card.fillOpacity} min={0} max={20} onChange={(v) => update({ fillOpacity: v })} suffix="%" />
        <Slider label="Corner radius" value={card.radius} min={8} max={36} onChange={(v) => update({ radius: v })} suffix="px" />
        <div className="flex items-end">
          <Toggle checked={card.edgeGlow} onChange={(v) => update({ edgeGlow: v })} label="Soft edge glow" />
        </div>
      </div>
    </div>
  );
}

function DashAudio({ audio, setAudio }) {
  const update = (patch) => setAudio((a) => ({ ...a, ...patch }));
  return (
    <div>
      <h2 className="text-2xl font-bold tracking-tight text-white">Audio</h2>
      <p className="mt-1 text-sm text-white/55">a tiny ambient player pinned to the bottom of your profile.</p>
      <div className="mt-6">
        <Input
          label="Track URL"
          value={audio.url}
          onChange={(e) => update({ url: e.target.value })}
        />
      </div>
      <div className="mt-5">
        <Input label="Title" value={audio.title} onChange={(e) => update({ title: e.target.value })} />
      </div>
      <div className="mt-5">
        <Input label="Artist / credit" value={audio.artist} onChange={(e) => update({ artist: e.target.value })} />
      </div>
      <div className="mt-5 grid gap-5 sm:grid-cols-2">
        <div className="flex items-end">
          <Toggle checked={audio.autoplay} onChange={(v) => update({ autoplay: v })} label="Autoplay on entry" />
        </div>
        <Slider
          label="Default volume"
          value={Math.round(audio.volume * 100)}
          min={0}
          max={100}
          onChange={(v) => update({ volume: v / 100 })}
          suffix="%"
        />
      </div>
      <p className="mt-4 text-xs text-white/40">
        audio only starts on user interaction (the entry click). no autoplay surprise.
      </p>
    </div>
  );
}

// ---------- PRICING ----------

function PricingPage({ navigate }) {
  return (
    <div className="relative">
      <section className="relative overflow-hidden pb-12 pt-32 sm:pt-40">
        <div className="absolute inset-0 bg-animated-gradient" aria-hidden />
        <div className="absolute inset-0 grain opacity-40" aria-hidden />
        <div className="relative mx-auto max-w-3xl px-4 text-center sm:px-6 lg:px-8">
          <Reveal>
            <h1 className="text-balance text-5xl font-extrabold leading-[0.95] tracking-tightest text-white sm:text-6xl">
              simple, honest pricing.
            </h1>
            <p className="mx-auto mt-5 max-w-xl text-base text-white/65">
              start free, upgrade once, keep it forever. no subscriptions, no renewals, no asterisks.
            </p>
          </Reveal>
        </div>
      </section>

      <section className="relative pb-12">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-5 md:grid-cols-2">
            <Reveal>
              <div className="glass h-full rounded-3xl p-8 sm:p-10">
                <h3 className="text-xl font-semibold text-white">Free</h3>
                <p className="mt-1 text-sm text-white/55">everything you need to launch.</p>
                <div className="mt-6 flex items-baseline gap-1.5">
                  <span className="text-6xl font-extrabold tracking-tightest text-white">0€</span>
                  <span className="text-base text-white/50">/ lifetime</span>
                </div>
                <Button variant="outline" className="mt-7 w-full" onClick={() => navigate('/register')}>
                  Get Started
                </Button>
                <ul className="mt-7 space-y-2.5">
                  {[
                    'custom lorn.lol/username',
                    'unlimited links',
                    'animated gradient background',
                    '5 GB image hosting',
                    '8 monochrome social icons',
                    'basic analytics',
                    'community support',
                  ].map((f) => (
                    <li key={f} className="flex items-start gap-2.5 text-[15px] text-white/75">
                      <I.check className="mt-0.5 h-4 w-4 shrink-0 text-white/80" />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </Reveal>
            <Reveal delay={100}>
              <div
                className="relative h-full rounded-3xl border border-white/20 bg-white/[0.06] p-8 sm:p-10"
                style={{ boxShadow: '0 30px 80px -20px rgba(0,0,0,0.8), 0 0 60px -20px rgba(255,255,255,0.2)' }}
              >
                <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-black">
                    <I.star className="h-3 w-3" />
                    Most Popular
                  </span>
                </div>
                <h3 className="text-xl font-semibold text-white">Premium</h3>
                <p className="mt-1 text-sm text-white/55">for creators who care about the details.</p>
                <div className="mt-6 flex items-baseline gap-1.5">
                  <span className="text-6xl font-extrabold tracking-tightest text-white">7,99€</span>
                  <span className="text-base text-white/50">/ lifetime</span>
                </div>
                <p className="mt-1 text-sm text-white/55">pay once. keep it forever.</p>
                <Button variant="solid" className="mt-7 w-full" onClick={() => navigate('/register')}>
                  Upgrade to Premium
                </Button>
                <ul className="mt-7 space-y-2.5">
                  {[
                    'everything in Free',
                    'image & video backgrounds',
                    'particles / rain / snow effects',
                    'built-in music player',
                    'unlimited image hosting',
                    'custom domain support',
                    'remove lorn.lol branding',
                    'full private analytics',
                    'priority support',
                  ].map((f) => (
                    <li key={f} className="flex items-start gap-2.5 text-[15px] text-white/85">
                      <I.check className="mt-0.5 h-4 w-4 shrink-0 text-white" />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      <section className="relative py-16">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <Reveal>
            <h2 className="text-center text-3xl font-extrabold tracking-tightest text-white sm:text-4xl">
              compare plans
            </h2>
          </Reveal>
          <Reveal delay={100}>
            <div className="mt-10 overflow-hidden rounded-3xl border border-white/10 bg-white/[0.02]">
              <div className="grid grid-cols-[1.5fr_1fr_1fr] items-center border-b border-white/[0.06] px-5 py-3 text-xs uppercase tracking-[0.18em] text-white/45">
                <span>Feature</span>
                <span className="text-center">Free</span>
                <span className="text-center">Premium</span>
              </div>
              {COMPARISON.map((row) => (
                <div
                  key={row.feature}
                  className="grid grid-cols-[1.5fr_1fr_1fr] items-center border-b border-white/[0.04] px-5 py-3.5 text-sm last:border-0"
                >
                  <span className="text-white/80">{row.feature}</span>
                  <span className="grid place-items-center text-white/70">
                    {row.free === true ? (
                      <I.check className="h-4 w-4 text-white" />
                    ) : row.free === false ? (
                      <I.xmark className="h-4 w-4 text-white/30" />
                    ) : (
                      <span className="text-xs">{row.free}</span>
                    )}
                  </span>
                  <span className="grid place-items-center text-white/85">
                    {row.premium === true ? (
                      <I.check className="h-4 w-4 text-white" />
                    ) : row.premium === false ? (
                      <I.xmark className="h-4 w-4 text-white/30" />
                    ) : (
                      <span className="text-xs">{row.premium}</span>
                    )}
                  </span>
                </div>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      <section className="relative py-12">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
          <Reveal>
            <h3 className="text-center text-3xl font-extrabold tracking-tightest text-white">questions</h3>
          </Reveal>
          <Reveal delay={100}>
            <div className="mt-8">
              <Accordion items={FAQ} />
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  );
}

function DashSocials({ profile, setProfile }) {
  const update = (patch) => setProfile((p) => ({ ...p, ...patch }));
  const move = (i, dir) => {
    const next = [...profile.socials];
    const j = i + dir;
    if (j < 0 || j >= next.length) return;
    [next[i], next[j]] = [next[j], next[i]];
    update({ socials: next });
  };
  const remove = (id) => update({ socials: profile.socials.filter((s) => s.id !== id) });
  const add = () => {
    const id = 's' + Math.random().toString(36).slice(2, 8);
    update({ socials: [...profile.socials, { id, platform: 'website', url: 'https://', label: 'website' }] });
  };
  return (
    <div>
      <h2 className="text-2xl font-bold tracking-tight text-white">Socials</h2>
      <p className="mt-1 text-sm text-white/55">add, remove, and reorder the icons on your profile.</p>
      <div className="mt-6 space-y-2">
        {profile.socials.map((s, i) => (
          <div
            key={s.id}
            className="flex items-center gap-2 rounded-2xl border border-white/10 bg-white/[0.03] p-2"
          >
            <div className="flex flex-col">
              <button
                type="button"
                onClick={() => move(i, -1)}
                disabled={i === 0}
                className="grid h-5 w-6 place-items-center rounded text-white/40 hover:bg-white/5 hover:text-white disabled:opacity-30"
                aria-label="Move up"
              >
                <I.chevron className="h-3 w-3 -rotate-90" />
              </button>
              <button
                type="button"
                onClick={() => move(i, 1)}
                disabled={i === profile.socials.length - 1}
                className="grid h-5 w-6 place-items-center rounded text-white/40 hover:bg-white/5 hover:text-white disabled:opacity-30"
                aria-label="Move down"
              >
                <I.chevron className="h-3 w-3 rotate-90" />
              </button>
            </div>
            <div className="grid h-9 w-9 shrink-0 place-items-center rounded-xl border border-white/10 bg-white/[0.04] text-white/75">
              <SocialIcon platform={s.platform} className="h-4 w-4" />
            </div>
            <Select
              value={s.platform}
              onChange={(e) => {
                const next = [...profile.socials];
                next[i] = { ...s, platform: e.target.value, label: e.target.value };
                update({ socials: next });
              }}
              className="!mb-0 w-36"
            >
              {PLATFORMS.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.label}
                </option>
              ))}
            </Select>
            <Input
              value={s.url}
              onChange={(e) => {
                const next = [...profile.socials];
                next[i] = { ...s, url: e.target.value };
                update({ socials: next });
              }}
              placeholder="https://"
              className="flex-1"
            />
            <button
              type="button"
              onClick={() => remove(s.id)}
              className="grid h-9 w-9 place-items-center rounded-xl text-white/50 hover:bg-white/5 hover:text-white"
              aria-label="Remove"
            >
              <I.trash className="h-4 w-4" />
            </button>
          </div>
        ))}
      </div>
      <div className="mt-4">
        <Button variant="outline" size="sm" onClick={add}>
          <I.plus className="h-3.5 w-3.5" /> Add social
        </Button>
      </div>
    </div>
  );
}

// ---------- LEADERBOARD ----------

function LeaderboardPage({ navigate }) {
  return (
    <div className="relative">
      <section className="relative overflow-hidden pb-10 pt-32 sm:pt-40">
        <div className="absolute inset-0 bg-animated-gradient" aria-hidden />
        <div className="absolute inset-0 grain opacity-40" aria-hidden />
        <div className="relative mx-auto max-w-3xl px-4 text-center sm:px-6 lg:px-8">
          <Reveal>
            <h1 className="text-balance text-5xl font-extrabold leading-[0.95] tracking-tightest text-white sm:text-6xl">
              the leaderboard.
            </h1>
            <p className="mx-auto mt-4 max-w-xl text-base text-white/60">
              the most-viewed profiles on lorn.lol. updated every hour. opt in by signing up.
            </p>
          </Reveal>
        </div>
      </section>

      <section className="relative pb-24">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
          <div className="glass overflow-hidden rounded-3xl">
            {LEADERBOARD.map((u, i) => {
              const rank = i + 1;
              const top = rank <= 3;
              return (
                <div
                  key={u.username}
                  className={`flex items-center gap-3 border-b border-white/[0.05] px-4 py-3 transition-colors duration-200 ease-soft last:border-0 hover:bg-white/[0.03] sm:gap-4 sm:px-5 sm:py-3.5 ${
                    u.self ? 'bg-white/[0.05]' : ''
                  }`}
                >
                  <div
                    className={`grid h-8 w-8 shrink-0 place-items-center rounded-full text-xs font-bold ${
                      top
                        ? 'bg-white text-black'
                        : 'border border-white/10 bg-white/[0.04] text-white/60'
                    }`}
                  >
                    {rank}
                  </div>
                  <div
                    className={`relative grid shrink-0 place-items-center rounded-full border border-white/15 bg-white/[0.05] font-extrabold text-white ${
                      top ? 'h-12 w-12 text-lg' : 'h-10 w-10'
                    }`}
                  >
                    {u.username.slice(0, 1).toUpperCase()}
                    {top && (
                      <span className="absolute -top-1 -right-1 grid h-4 w-4 place-items-center rounded-full bg-white text-black">
                        <I.crown className="h-2.5 w-2.5" />
                      </span>
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5 truncate">
                      <span className={`truncate font-semibold text-white ${top ? 'text-base' : 'text-sm'}`}>
                        @{u.username}
                      </span>
                      {u.self && (
                        <span className="rounded-full border border-white/20 bg-white/[0.06] px-1.5 py-0.5 text-[9px] uppercase tracking-wider text-white/70">
                          you
                        </span>
                      )}
                    </div>
                    <div className="mt-0.5 flex items-center gap-1.5">
                      {u.badge === 'premium' && <I.star className="h-3 w-3 text-white/70" />}
                      {u.badge === 'staff' && <I.shield className="h-3 w-3 text-white/70" />}
                      {u.badge === 'og' && <I.lock className="h-3 w-3 text-white/70" />}
                      {u.badge === 'verified' && <I.verified className="h-3 w-3 text-white/70" />}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className={`font-mono tabular-nums text-white ${top ? 'text-lg font-semibold' : 'text-sm'}`}>
                      {u.views.toLocaleString()}
                    </div>
                    <div className="text-[10px] uppercase tracking-[0.18em] text-white/40">views</div>
                  </div>
                </div>
              );
            })}
          </div>
          <div className="mt-8 text-center">
            <Button variant="outline" onClick={() => navigate('/register')}>
              Claim your spot
              <I.arrow className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}

// ---------- LOGIN / REGISTER ----------

function AuthCard({ title, subtitle, fields, cta, footer, navigate }) {
  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden px-4 py-24">
      <div className="absolute inset-0 bg-animated-gradient" aria-hidden />
      <div className="absolute inset-0 grain opacity-50" aria-hidden />
      <div className="relative w-full max-w-md animate-blur-in">
        <div className="mb-6 flex justify-center">
          <Wordmark navigate={navigate} />
        </div>
        <GlassCard className="p-7 sm:p-9">
          <h1 className="text-center text-2xl font-extrabold tracking-tightest text-white">{title}</h1>
          <p className="mx-auto mt-2 max-w-xs text-center text-sm text-white/55">{subtitle}</p>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              navigate('/dashboard');
            }}
            className="mt-7 space-y-4"
          >
            {fields}
            <Button type="submit" className="w-full" size="lg">
              {cta}
              <I.arrow className="h-4 w-4" />
            </Button>
          </form>
          <div className="mt-6 border-t border-white/[0.06] pt-5 text-center text-sm text-white/55">{footer}</div>
        </GlassCard>
        <p className="mt-6 text-center text-[11px] uppercase tracking-[0.2em] text-white/30">
          one page · every link · zero clutter
        </p>
      </div>
    </div>
  );
}

function LoginPage({ navigate }) {
  return (
    <AuthCard
      navigate={navigate}
      title="welcome back."
      subtitle="log in to manage your lorn.lol profile."
      fields={
        <>
          <Input label="Email or username" type="text" placeholder="you@lorn.lol" autoComplete="username" />
          <Input label="Password" type="password" placeholder="••••••••" autoComplete="current-password" />
          <div className="flex items-center justify-between text-sm">
            <Toggle checked={true} onChange={() => {}} label="Remember me" />
            <a href="#forgot" className="text-white/55 hover:text-white">
              forgot?
            </a>
          </div>
        </>
      }
      cta="Log In"
      footer={
        <>
          new here?{' '}
          <button type="button" onClick={() => navigate('/register')} className="text-white hover:underline">
            create an account
          </button>
        </>
      }
    />
  );
}

function RegisterPage({ navigate }) {
  return (
    <AuthCard
      navigate={navigate}
      title="claim your username."
      subtitle="lorn.lol/<your-name> — yours forever."
      fields={
        <>
          <div>
            <span className="mb-1.5 block text-xs uppercase tracking-[0.18em] text-white/50">Your URL</span>
            <div className="flex h-12 items-center rounded-xl border border-white/10 bg-white/5 pl-3.5 pr-1.5">
              <span className="text-sm text-white/55">lorn.lol/</span>
              <input
                type="text"
                placeholder="yourname"
                className="min-w-0 flex-1 bg-transparent px-1 text-[15px] text-white outline-none placeholder-white/30"
                defaultValue=""
              />
              <span className="text-[10px] uppercase tracking-wider text-white/30">available</span>
            </div>
          </div>
          <Input label="Email" type="email" placeholder="you@lorn.lol" autoComplete="email" />
          <Input label="Password" type="password" placeholder="••••••••" autoComplete="new-password" />
          <div className="flex items-center gap-2 text-xs text-white/50">
            <input type="checkbox" defaultChecked className="h-4 w-4 rounded border-white/20 bg-white/5" />
            <span>
              I agree to the{' '}
              <a href="#tos" className="text-white/80 hover:underline">
                terms
              </a>{' '}
              and{' '}
              <a href="#privacy" className="text-white/80 hover:underline">
                privacy policy
              </a>
              .
            </span>
          </div>
        </>
      }
      cta="Claim My Profile"
      footer={
        <>
          already have an account?{' '}
          <button type="button" onClick={() => navigate('/login')} className="text-white hover:underline">
            log in
          </button>
        </>
      }
    />
  );
}

// ============================================================================
//  ROOT
// ============================================================================

export default function App() {
  const [route, navigate] = useRoute();
  const [lang, setLang] = useState('en');
  const [profile, setProfile] = useState(PROFILE_DEFAULTS);
  const [background, setBackground] = useState(BACKGROUND_DEFAULTS);
  const [card, setCard] = useState(CARD_DEFAULTS);
  const [audio, setAudio] = useState(AUDIO_DEFAULTS);
  const audioRef = useRef(null);

  return (
    <div className="relative min-h-screen bg-black font-sans text-white antialiased">
      {/* Single, persistent <audio> element — controlled by /lorn gate + AudioBar. */}
      <audio ref={audioRef} src={audio.url} preload="metadata" />

      {route !== '/lorn' && <Header navigate={navigate} route={route} lang={lang} setLang={setLang} />}

      <main>
        {route === '/' && <HomePage navigate={navigate} />}
        {route === '/lorn' && (
          <LornPage
            navigate={navigate}
            profile={profile}
            background={background}
            card={card}
            audio={audio}
            audioRef={audioRef}
          />
        )}
        {route === '/dashboard' && (
          <DashboardPage
            navigate={navigate}
            profile={profile}
            setProfile={setProfile}
            background={background}
            setBackground={setBackground}
            card={card}
            setCard={setCard}
            audio={audio}
            setAudio={setAudio}
          />
        )}
        {route === '/pricing' && <PricingPage navigate={navigate} />}
        {route === '/leaderboard' && <LeaderboardPage navigate={navigate} />}
        {route === '/login' && <LoginPage navigate={navigate} />}
        {route === '/register' && <RegisterPage navigate={navigate} />}
      </main>

      {route !== '/lorn' && route !== '/login' && route !== '/register' && (
        <Footer navigate={navigate} lang={lang} setLang={setLang} />
      )}
    </div>
  );
}
