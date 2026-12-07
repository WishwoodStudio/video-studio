// Paper kit, part 2: animated explainer pieces (strike, timer, bar, icon grid, months strip,
// line chart, typed quote, wind-tower diagram, media underlay).
import React from 'react';
import {AbsoluteFill, Img, OffthreadVideo, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig, Easing} from 'remotion';
import {C, FONT, Icon} from './kit';
import {ICONS} from './icons';

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const col = (c?: string) => (c && (C as any)[c]) || c;
const useSpring = (delay: number, damping = 14) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  return spring({frame: f - delay, fps, config: {damping}});
};

// Photo or video under the scene (instead of black paper), optionally darkened and slowly pushed in
export const Under: React.FC<{src: string; from?: number; dim?: number; filter?: string; push?: number; focus?: [number, number]}> = ({src, from = 0, dim = 0.25, filter, push = 0.06, focus = [0.5, 0.5]}) => {
  const f = useCurrentFrame();
  const {durationInFrames, fps} = useVideoConfig();
  const s = interpolate(f, [0, durationInFrames], [1, 1 + push]);
  const isVid = /\.(mp4|mov|webm)$/i.test(src);
  const st: React.CSSProperties = {width: '100%', height: '100%', objectFit: 'cover', objectPosition: `${focus[0] * 100}% ${focus[1] * 100}%`, filter};
  return (
    <AbsoluteFill style={{background: '#000', transform: `scale(${s})`}}>
      {isVid ? <OffthreadVideo src={staticFile(src)} startFrom={Math.round(from * fps)} muted style={st} /> : <Img src={staticFile(src)} style={st} />}
      <AbsoluteFill style={{background: `rgba(0,0,0,${dim})`}} />
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at center, transparent 50%, rgba(0,0,0,0.6))'}} />
    </AbsoluteFill>
  );
};

// Red cross drawn over something (two strokes)
export const Strike: React.FC<{x: number; y: number; w: number; h: number; delay?: number; color?: string; width?: number}> = ({x, y, w, h, delay = 0, color = '#e0312b', width = 22}) => {
  const f = useCurrentFrame();
  const a = interpolate(f - delay, [0, 6], [0, 1], clamp);
  const b = interpolate(f - delay, [5, 11], [0, 1], clamp);
  return (
    <svg width={1920} height={1080} style={{position: 'absolute', left: 0, top: 0}}>
      <g stroke={color} strokeWidth={width} strokeLinecap="round" style={{filter: 'drop-shadow(4px 6px 0 #111)'}}>
        <line x1={x} y1={y} x2={x + w * a} y2={y + h * a} opacity={a > 0 ? 1 : 0} />
        <line x1={x + w} y1={y} x2={x + w - w * b} y2={y + h * b} opacity={b > 0 ? 1 : 0} />
      </g>
    </svg>
  );
};

// m:ss counter with a ring, e.g. breath-hold time
export const Timer: React.FC<{x: number; y: number; from: number; to: number; delay?: number; dur?: number; size?: number; color?: string; warnAt?: number}> = ({x, y, from, to, delay = 0, dur = 3, size = 260, color = C.ice, warnAt}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const v = interpolate(f - delay, [0, dur * fps], [from, to], clamp);
  const sec = Math.floor(v);
  const txt = `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`;
  const warn = warnAt !== undefined && v >= warnAt;
  const c = warn ? '#e0312b' : col(color);
  const op = interpolate(f - delay, [-6, 0], [0, 1], clamp);
  const r = size * 0.42;
  const frac = (v % 60) / 60;
  const pulse = warn ? 1 + 0.04 * Math.sin(f / 3) : 1;
  return (
    <div style={{position: 'absolute', left: x, top: y, width: size, height: size, opacity: op, transform: `scale(${pulse})`}}>
      <svg width={size} height={size} style={{position: 'absolute'}}>
        <circle cx={size / 2} cy={size / 2} r={r} fill="rgba(0,0,0,0.55)" stroke="#f4f1ea" strokeWidth={6} opacity={0.5} />
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={c} strokeWidth={14} strokeDasharray={`${2 * Math.PI * r * frac} 9999`} transform={`rotate(-90 ${size / 2} ${size / 2})`} />
      </svg>
      <div style={{position: 'absolute', width: size, top: size * 0.31, textAlign: 'center', fontFamily: FONT, fontWeight: 700, fontSize: size * 0.3, color: '#f4f1ea', textShadow: '4px 4px 0 #111'}}>{txt}</div>
    </div>
  );
};

// Horizontal bar filling to a percentage
export const Bar: React.FC<{x: number; y: number; w?: number; h?: number; to: number; delay?: number; color?: string; label?: string; icon?: string}> = ({x, y, w = 1100, h = 90, to, delay = 0, color = C.fire, label, icon}) => {
  const f = useCurrentFrame();
  const v = interpolate(f - delay, [0, 30], [0, to], {...clamp, easing: Easing.out(Easing.cubic)});
  const op = interpolate(f - delay, [-8, 0], [0, 1], clamp);
  return (
    <div style={{position: 'absolute', left: x, top: y, opacity: op}}>
      <div style={{width: w, height: h, background: 'rgba(244,241,234,0.15)', border: '5px solid #f4f1ea', position: 'relative'}}>
        <div style={{width: `${v}%`, height: '100%', background: col(color)}} />
      </div>
      <div style={{position: 'absolute', left: w + 30, top: -h * 0.35, fontFamily: FONT, fontWeight: 700, fontSize: h * 1.5, color: '#f4f1ea', textShadow: '6px 6px 0 #111'}}>{Math.round(v)}%</div>
      {label && <div style={{marginTop: 16, fontFamily: FONT, fontWeight: 500, fontSize: 44, color: '#f4f1ea', textTransform: 'uppercase'}}>{label}</div>}
    </div>
  );
};

// Grid of icons appearing one by one (n items, `every` frames apart); `lit` switches each to `litName` after appearing
export const IconGrid: React.FC<{x: number; y: number; n: number; cols: number; size?: number; gap?: number; name: string; litName?: string; delay?: number; every?: number; color?: string; fadeFrom?: number; fadeEvery?: number}> = ({x, y, n, cols, size = 90, gap = 14, name, litName, delay = 0, every = 3, color = C.ice, fadeFrom, fadeEvery = 3}) => {
  const f = useCurrentFrame();
  return (
    <>
      {Array.from({length: n}).map((_, i) => {
        const d = delay + i * every;
        const fade = fadeFrom !== undefined ? interpolate(f - fadeFrom - (n - 1 - i) * fadeEvery, [0, 8], [1, 0.12], clamp) : 1;
        const nm = litName && f > d + 8 ? litName : name;
        return (
          <div key={i} style={{opacity: fade}}>
            <Icon x={x + (i % cols) * (size + gap)} y={y + Math.floor(i / cols) * (size + gap)} size={size} delay={d} color={col(color)}>{ICONS[nm]}</Icon>
          </div>
        );
      })}
    </>
  );
};

// Twelve-month strip; months in `hi` (1-12) light up one by one
const MON = ['J', 'F', 'M', 'A', 'M', 'J', 'J', 'A', 'S', 'O', 'N', 'D'];
export const Months: React.FC<{x: number; y: number; hi: number[]; delay?: number; every?: number; color?: string; cell?: number; icons?: Record<string, string>}> = ({x, y, hi, delay = 0, every = 5, color = C.fire, cell = 120, icons}) => {
  const f = useCurrentFrame();
  const appear = interpolate(f, [0, 10], [0, 1], clamp);
  return (
    <div style={{position: 'absolute', left: x, top: y, display: 'flex', gap: 10, opacity: appear}}>
      {MON.map((m, i) => {
        const k = hi.indexOf(i + 1);
        const on = k >= 0 ? interpolate(f - delay - k * every, [0, 6], [0, 1], clamp) : 0;
        return (
          <div key={i} style={{width: cell, height: cell * 1.25, border: '5px solid #f4f1ea', background: on ? col(color) : 'rgba(244,241,234,0.08)', transform: `translateY(${-on * 14}px)`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontFamily: FONT, fontWeight: 700, fontSize: cell * 0.5, color: on ? '#111' : '#f4f1ea'}}>
            {m}
            {icons && icons[String(i + 1)] && on > 0.5 && <svg viewBox="0 0 200 200" width={cell * 0.55} height={cell * 0.55}><g stroke="#1b1b1b" strokeWidth={8} fill="#f4f1ea">{ICONS[icons[String(i + 1)]]}</g></svg>}
          </div>
        );
      })}
    </div>
  );
};

// Line chart that draws itself; points are [0..1, 0..1] (y up). ticks: [{at: 0..1, text}]; dot: {at: 0..1, label, delay}
export const Chart: React.FC<{x: number; y: number; w: number; h: number; points: number[][]; delay?: number; dur?: number; color?: string; ticks?: {at: number; text: string}[]; dot?: {at: number; label: string; delay: number}; ylabel?: string}> = ({x, y, w, h, points, delay = 0, dur = 40, color = C.fire, ticks = [], dot, ylabel}) => {
  const f = useCurrentFrame();
  const p = interpolate(f - delay, [0, dur], [0, 1], {...clamp, easing: Easing.inOut(Easing.quad)});
  const P = points.map(([a, b]) => [x + a * w, y + h - b * h]);
  const d = 'M' + P.map((q) => q.join(',')).join(' L');
  const at = (u: number) => {
    for (let i = 1; i < points.length; i++) if (points[i][0] >= u) {
      const [a0, b0] = points[i - 1], [a1, b1] = points[i];
      const t = (u - a0) / (a1 - a0 || 1);
      return [x + u * w, y + h - (b0 + (b1 - b0) * t) * h];
    }
    return P[P.length - 1];
  };
  const dp = dot ? interpolate(f - dot.delay, [0, 8], [0, 1], clamp) : 0;
  const axis = interpolate(f, [0, 10], [0, 1], clamp);
  return (
    <>
      <svg width={1920} height={1080} style={{position: 'absolute', left: 0, top: 0}}>
        <path d={`M${x},${y - 20} V${y + h} H${x + w + 20}`} stroke="#f4f1ea" strokeWidth={5} fill="none" opacity={axis} />
        <path d={d} stroke="#111" strokeWidth={18} fill="none" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - p} transform="translate(5,7)" strokeLinejoin="round" strokeLinecap="round" />
        <path d={d} stroke={col(color)} strokeWidth={12} fill="none" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - p} strokeLinejoin="round" strokeLinecap="round" />
        {dot && dp > 0 && (() => { const [cx, cy] = at(dot.at); return <g><line x1={cx} y1={cy} x2={cx} y2={y + h} stroke="#f4f1ea" strokeWidth={3} strokeDasharray="8 8" opacity={dp} /><circle cx={cx} cy={cy} r={22 * dp} fill="#f4f1ea" stroke="#111" strokeWidth={6} /></g>; })()}
      </svg>
      {ticks.map((t, i) => <div key={i} style={{position: 'absolute', left: x + t.at * w - 100, width: 200, textAlign: 'center', top: y + h + 18, fontFamily: FONT, fontWeight: 500, fontSize: 40, color: '#f4f1ea', opacity: axis}}>{t.text}</div>)}
      {ylabel && <div style={{position: 'absolute', left: x + 20, top: y - 70, fontFamily: FONT, fontWeight: 500, fontSize: 40, color: '#f4f1ea', textTransform: 'uppercase', opacity: axis}}>{ylabel}</div>}
      {dot && dp > 0 && (() => { const [cx, cy] = at(dot.at); return <div style={{position: 'absolute', left: cx + 30, top: cy - 90, background: '#f4f1ea', color: '#111', fontFamily: FONT, fontWeight: 700, fontSize: 52, padding: '2px 16px', opacity: dp}}>{dot.label}</div>; })()}
    </>
  );
};

// Quote typed out on an old paper slip
export const Quote: React.FC<{x: number; y: number; w?: number; text: string; who?: string; delay?: number; cps?: number; size?: number}> = ({x, y, w = 1300, text, who, delay = 0, cps = 22, size = 64}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const s = useSpring(0, 16);
  const n = Math.max(0, Math.floor(((f - delay) / fps) * cps));
  const shown = text.slice(0, n);
  const caret = n < text.length && Math.floor(f / 8) % 2 === 0;
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, transform: `rotate(-1.2deg) scale(${0.9 + 0.1 * s})`, opacity: s, background: C.paper, padding: '50px 60px', boxShadow: '0 20px 50px rgba(0,0,0,0.7), inset 0 0 60px rgba(90,70,30,0.5)'}}>
      <div style={{fontFamily: '"Courier New", monospace', fontWeight: 700, fontSize: size, lineHeight: 1.25, color: '#1d1a14', minHeight: size * 2.5}}>“{shown}{caret ? '▌' : ''}{n >= text.length ? '”' : ''}</div>
      {who && <div style={{marginTop: 26, fontFamily: FONT, fontWeight: 500, fontSize: 40, color: '#3a3328', textTransform: 'uppercase', letterSpacing: 1}}>— {who}</div>}
    </div>
  );
};

// Wind tower (barjeel) explainer. mode: top (4 open sides, wind from all sides) | section (partition, down + up flow) | chimney (all air up)
// tWalls / tDown / tUp: frames when partitions / down-flow / up-flow appear
const Flow: React.FC<{d: string; color: string; start: number; dir?: 1 | -1}> = ({d, color, start, dir = 1}) => {
  const f = useCurrentFrame();
  const op = interpolate(f - start, [0, 8], [0, 1], clamp);
  return (
    <g opacity={op}>
      <path d={d} stroke="#111" strokeWidth={22} fill="none" strokeDasharray="34 22" strokeDashoffset={-dir * (f - start) * 3} strokeLinecap="round" transform="translate(4,6)" />
      <path d={d} stroke={color} strokeWidth={14} fill="none" strokeDasharray="34 22" strokeDashoffset={-dir * (f - start) * 3} strokeLinecap="round" />
    </g>
  );
};

export const Barjeel: React.FC<{x?: number; y?: number; mode?: string; tWalls?: number; tDown?: number; tUp?: number; tCloth?: number}> = ({x = 560, y = 60, mode = 'section', tWalls = 0, tDown = 20, tUp = 60, tCloth}) => {
  const f = useCurrentFrame();
  const wall = interpolate(f - tWalls, [0, 14], [0, 1], clamp);
  const ICE = C.ice, FIRE = C.fire;
  if (mode === 'top') {
    // plan view: square shaft with 4 openings, wind arrows arriving from 4 sides in turn
    const cx = 960, cy = 540, r = 170;
    const dirs = [[-1, 0], [0, -1], [1, 0], [0, 1]];
    return (
      <svg width={1920} height={1080} style={{position: 'absolute', left: 0, top: 0}}>
        <rect x={cx - r} y={cy - r} width={2 * r} height={2 * r} fill={C.paper} stroke="#111" strokeWidth={10} />
        {[0, 1, 2, 3].map((k) => <line key={k} x1={cx} y1={cy} x2={cx + dirs[k][0] * r * 1.0} y2={cy + dirs[k][1] * r * 1.0} stroke="#111" strokeWidth={10} opacity={wall} transform={`rotate(45 ${cx} ${cy})`} />)}
        {dirs.map(([dx, dy], k) => {
          const st = tDown + k * 18;
          const op = interpolate(f - st, [0, 8], [0, 1], clamp);
          const x0 = cx + dx * 620, y0 = cy + dy * 420, x1 = cx + dx * (r + 30), y1 = cy + dy * (r + 30);
          return <g key={k} opacity={op}>
            <Flow d={`M${x0},${y0} L${x1},${y1}`} color={ICE} start={st} />
          </g>;
        })}
        {[[-1, 0], [0, -1], [1, 0], [0, 1]].map(([dx, dy], k) => <rect key={'o' + k} x={cx + dx * r - (dy ? 90 : 10)} y={cy + dy * r - (dx ? 90 : 10)} width={dy ? 180 : 20} height={dx ? 180 : 20} fill={C.bg} />)}
      </svg>
    );
  }
  // section view: room at the bottom, tower above split by a partition
  const ox = x, oy = y;
  const room = `M${ox},${oy + 560} H${ox + 800} V${oy + 940} H${ox} Z`;
  const shaftL = ox + 250, shaftR = ox + 550, top = oy + 40;
  return (
    <svg width={1920} height={1080} style={{position: 'absolute', left: 0, top: 0}}>
      <path d={room} fill={C.paper} stroke="#111" strokeWidth={10} />
      <rect x={shaftL} y={top} width={shaftR - shaftL} height={oy + 560 - top} fill={C.paper} stroke="#111" strokeWidth={10} />
      <rect x={shaftL - 4} y={top + 40} width={14} height={170} fill={C.bg} />
      <rect x={shaftR - 10} y={top + 40} width={14} height={170} fill={C.bg} />
      <line x1={(shaftL + shaftR) / 2} y1={top} x2={(shaftL + shaftR) / 2} y2={top + (oy + 560 - top) * wall} stroke="#111" strokeWidth={12} />
      <rect x={shaftL + 20} y={oy + 556} width={shaftR - shaftL - 40} height={10} fill={C.bg} />
      <rect x={ox + 300} y={oy + 860} width={200} height={40} rx={8} fill={C.grey} stroke="#111" strokeWidth={6} />
      {mode === 'section' && <>
        <Flow d={`M${shaftL - 260},${top + 120} H${shaftL + 70} V${oy + 700} H${ox + 420}`} color={ICE} start={tDown} />
        <Flow d={`M${ox + 520},${oy + 760} H${shaftR - 75} V${top + 120} H${shaftR + 260}`} color={FIRE} start={tUp} />
      </>}
      {mode === 'chimney' && <>
        <Flow d={`M${ox - 220},${oy + 760} H${ox + 330}`} color={ICE} start={tDown} />
        <Flow d={`M${shaftL + 75},${oy + 700} V${top - 120}`} color={FIRE} start={tUp} />
        <Flow d={`M${shaftR - 75},${oy + 700} V${top - 120}`} color={FIRE} start={tUp + 6} />
        <rect x={ox - 6} y={oy + 700} width={20} height={120} fill={C.bg} />
      </>}
      {tCloth !== undefined && (() => {
        const op = interpolate(f - tCloth, [0, 10], [0, 1], clamp);
        const sw = Math.sin(f / 6) * 8;
        return <path d={`M${shaftL - 2},${top + 40} q ${-30 + sw},90 0,170`} stroke={ICE} strokeWidth={16} fill="none" opacity={op} />;
      })()}
    </svg>
  );
};
