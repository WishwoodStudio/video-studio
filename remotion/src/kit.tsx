// Impossible Everyday "paper archive" kit: reusable pieces for archive-style scenes.
import React from 'react';
import {AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import '@fontsource/oswald/cyrillic-700.css';
import '@fontsource/oswald/latin-700.css';
import '@fontsource/oswald/cyrillic-500.css';
import '@fontsource/oswald/latin-500.css';

export const C = {
  bg: '#141414',
  paper: '#d8d0bb',
  ink: '#111111',
  white: '#f4f1ea',
  ice: '#8fd6ff',   // accent for cold episodes
  fire: '#ff7a2f',  // accent for heat / fire
  grey: '#5b5b5b',
};
export const FONT = 'Oswald, sans-serif';

const useIn = (delay: number, damping = 14) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  return spring({frame: f - delay, fps, config: {damping}});
};

// Black paper with grain + soft blotches
export const PaperBg: React.FC<{tint?: string}> = ({tint}) => (
  <AbsoluteFill style={{background: C.bg}}>
    <svg width="100%" height="100%" style={{position: 'absolute'}}>
      <filter id="grain"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="3" stitchTiles="stitch" /><feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 0.10 0" /></filter>
      <filter id="blot"><feTurbulence type="fractalNoise" baseFrequency="0.012" numOctaves="2" seed="4" /><feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 0.09 -0.02" /></filter>
      <rect width="100%" height="100%" filter="url(#blot)" />
      <rect width="100%" height="100%" filter="url(#grain)" />
    </svg>
    {tint && <AbsoluteFill style={{background: `radial-gradient(ellipse at 50% 0%, ${tint}33, transparent 60%)`}} />}
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at center, transparent 55%, rgba(0,0,0,0.65))'}} />
  </AbsoluteFill>
);

// Archive photo printed on an old card, tilted, drops in with a spring
export const PhotoCard: React.FC<{src: string; x: number; y: number; w: number; rot: number; delay?: number; bw?: boolean; caption?: string}> = ({src, x, y, w, rot, delay = 0, bw, caption}) => {
  const s = useIn(delay, 13);
  const f = useCurrentFrame();
  const drift = interpolate(f, [0, 300], [0, -10]);
  return (
    <div style={{position: 'absolute', left: x, top: y + drift, width: w, transform: `rotate(${rot + (1 - s) * 6}deg) scale(${0.85 + 0.15 * s})`, opacity: s,
      background: C.paper, padding: 18, paddingBottom: caption ? 54 : 18, borderRadius: 6,
      boxShadow: '0 18px 40px rgba(0,0,0,0.7), inset 0 0 40px rgba(90,70,30,0.45)'}}>
      <Img src={staticFile(src)} style={{width: '100%', display: 'block', filter: bw ? 'grayscale(1) contrast(1.1) sepia(0.15)' : 'contrast(1.05) saturate(0.85)', boxShadow: 'inset 0 0 30px rgba(0,0,0,.5)'}} />
      {caption && <div style={{position: 'absolute', bottom: 12, left: 22, fontFamily: '"Courier New", monospace', fontSize: 24, color: '#3a3328'}}>{caption}</div>}
    </div>
  );
};

// Accent bar with black caps text (like a stamped label)
export const Plaque: React.FC<{text: string; x: number; y: number; size?: number; color?: string; delay?: number}> = ({text, x, y, size = 72, color = C.ice, delay = 0}) => {
  const s = useIn(delay, 18);
  return (
    <div style={{position: 'absolute', left: x, top: y, clipPath: `inset(0 ${(1 - s) * 100}% 0 0)`}}>
      {text.split('\n').map((l, i) => (
        <div key={i} style={{display: 'table', background: color, color: C.ink, fontFamily: FONT, fontWeight: 700, fontSize: size, lineHeight: 1.05, padding: '2px 16px 6px', marginBottom: 6, textTransform: 'uppercase', letterSpacing: 1}}>{l}</div>
      ))}
    </div>
  );
};

// Flat white icon with dark outline and offset accent shadow; children = SVG paths on a 200x200 grid
export const Icon: React.FC<{x: number; y: number; size: number; color?: string; delay?: number; children: React.ReactNode}> = ({x, y, size, color = C.ice, delay = 0, children}) => {
  const s = useIn(delay, 10);
  return (
    <svg viewBox="0 0 200 200" width={size} height={size} style={{position: 'absolute', left: x, top: y, transform: `scale(${s})`, filter: `drop-shadow(8px 8px 0 ${color}) drop-shadow(0 12px 18px rgba(0,0,0,.6))`}}>
      <g stroke="#1b1b1b" strokeWidth={7} strokeLinejoin="round" strokeLinecap="round" fill={C.white}>{children}</g>
    </svg>
  );
};

// Dashed arrow that draws itself, with a caps label
export const DashArrow: React.FC<{d: string; label?: string; lx?: number; ly?: number; delay?: number; color?: string}> = ({d, label, lx = 0, ly = 0, delay = 0, color = C.white}) => {
  const f = useCurrentFrame();
  const p = interpolate(f - delay, [0, 25], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <AbsoluteFill>
      <svg width={1920} height={1080} style={{position: 'absolute'}}>
        <defs><mask id={`m${delay}`}><path d={d} stroke="white" strokeWidth={30} fill="none" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - p} /></mask>
          <marker id={`h${delay}`} markerUnits="userSpaceOnUse" markerWidth="28" markerHeight="28" refX="14" refY="14" orient="auto"><path d="M2,4 L26,14 L2,24 L8,14 z" fill={color} /></marker></defs>
        <path d={d} stroke={color} strokeWidth={5} strokeDasharray="14 12" fill="none" mask={`url(#m${delay})`} markerEnd={p > 0.95 ? `url(#h${delay})` : undefined} />
      </svg>
      {label && <div style={{position: 'absolute', left: lx, top: ly, opacity: p, fontFamily: FONT, fontWeight: 500, fontSize: 46, color, textTransform: 'uppercase', lineHeight: 1.05, whiteSpace: 'pre'}}>{label}</div>}
    </AbsoluteFill>
  );
};

// Count-up number
export const Counter: React.FC<{from: number; to: number; x: number; y: number; suffix?: string; delay?: number; size?: number; color?: string; sep?: boolean}> = ({from, to, x, y, suffix = '', delay = 0, size = 220, color = C.white, sep}) => {
  const f = useCurrentFrame();
  const v = interpolate(f - delay, [0, 40], [from, to], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: (t) => 1 - Math.pow(1 - t, 3)});
  return <div style={{position: 'absolute', left: x, top: y, fontFamily: FONT, fontWeight: 700, fontSize: size, color, lineHeight: 1, textShadow: `8px 8px 0 ${C.ink}`}}>{v < 0 ? '−' : ''}{sep ? Math.abs(Math.round(v)).toLocaleString('en-US') : Math.abs(Math.round(v))}{suffix}</div>;
};

// Paper-cut snow drift / grass silhouette along the bottom or top edge
export const CutEdge: React.FC<{top?: boolean; color?: string; seed?: number}> = ({top, color = C.white, seed = 3}) => {
  const pts: string[] = [];
  let r = seed;
  const rnd = () => ((r = (r * 9301 + 49297) % 233280) / 233280);
  for (let x = 0; x <= 1920; x += 40) pts.push(`${x},${60 + rnd() * 50 - (x % 160 === 0 ? 40 : 0)}`);
  const d = `M0,200 L${pts.join(' L')} L1920,200 Z`;
  return (
    <svg width={1920} height={200} viewBox="0 0 1920 200" style={{position: 'absolute', left: 0, [top ? 'top' : 'bottom']: -10, transform: top ? 'scaleY(-1)' : undefined}}>
      <path d={d} fill={color} />
    </svg>
  );
};
