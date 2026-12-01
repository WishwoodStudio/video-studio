// Animated map in the paper-archive style. Borders: Natural Earth 1:50m (public domain),
// drawn with d3-geo on an orthographic globe, so zooms from a continent to a village stay undistorted.
// Driven by props from a `map` shot in shots.yaml (see docs/map.md). Times are in seconds from shot start.
import React, {useMemo} from 'react';
import {AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {geoDistance, geoGraticule10, geoInterpolate, geoOrthographic, geoPath, geoCentroid} from 'd3-geo';
import {C, FONT, PaperBg, Plaque} from '../kit';
import {FEATURES, findFeatures, GeoFeature} from './geo';

const W = 1920, H = 1080;
type LL = [number, number];
export type Cam = {lon: number; lat: number; span: number};
export type CamMove = Cam | {from: Cam; to: Cam; t0?: number; dur?: number; ease?: string} | {keys: (Cam & {t: number})[]; ease?: string};
export type MapEl = {type: string; t0?: number; [k: string]: any};
export type MapProps = {dur: number; cam: CamMove; tint?: string; drift?: number; provinces?: string[]; rivers?: boolean; elements?: MapEl[]};

const col = (c?: string, d: string = C.ice) => (c ? (C as any)[c] ?? c : d);
const EASE: Record<string, (t: number) => number> = {
  linear: (t) => t, in: Easing.in(Easing.cubic), out: Easing.out(Easing.cubic), inOut: Easing.inOut(Easing.cubic),
};
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

// Span (degrees of longitude across the frame) -> orthographic scale. Above 180 deg the whole globe shrinks into view.
const scaleFor = (span: number) => {
  if (span <= 180) return W / (2 * Math.sin((Math.max(span, 0.05) * Math.PI) / 360));
  return (W / 2) * Math.pow(0.5, (span - 180) / 180) * 1.0;
};

const lerpCam = (a: Cam, b: Cam, p: number): Cam => {
  // great-circle path for the centre, log scale for the zoom: big jumps stay smooth
  const c = geoInterpolate([a.lon, a.lat], [b.lon, b.lat])(p);
  return {lon: c[0], lat: c[1], span: Math.exp(Math.log(a.span) + (Math.log(b.span) - Math.log(a.span)) * p)};
};

export const camAt = (m: CamMove, t: number): Cam => {
  if ('keys' in m) {
    const k = m.keys;
    if (t <= k[0].t) return k[0];
    for (let i = 1; i < k.length; i++) {
      if (t <= k[i].t) {
        const p = (EASE[m.ease ?? 'inOut'])((t - k[i - 1].t) / (k[i].t - k[i - 1].t));
        return lerpCam(k[i - 1], k[i], p);
      }
    }
    return k[k.length - 1];
  }
  if ('from' in m) {
    const t0 = m.t0 ?? 0, d = m.dur ?? 2;
    const p = (EASE[m.ease ?? 'inOut'])(Math.min(Math.max((t - t0) / d, 0), 1));
    return lerpCam(m.from, m.to, p);
  }
  return m;
};

// 0..1 entrance progress of an element that starts at t0 (s) and takes dur (s)
const useT = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  return f / fps;
};
const prog = (t: number, t0 = 0, dur = 0.6, ease = EASE.out) => ease(Math.min(Math.max((t - t0) / dur, 0), 1));

export const MapScene: React.FC<MapProps> = ({dur, cam, tint = 'ice', drift = 0.06, provinces = [], rivers = false, elements = []}) => {
  const t = useT();
  const accent = col(tint);
  const base = camAt(cam, t);
  // slow push-in while the camera is otherwise still, so held shots never freeze
  const c = {...base, span: base.span * (1 - drift * (t / Math.max(dur, 0.1)))};
  const proj = geoOrthographic().rotate([-c.lon, -c.lat]).scale(scaleFor(c.span)).translate([W / 2, H / 2]).clipAngle(90).precision(0.3);
  const path = geoPath(proj);
  const visible = (ll: LL) => geoDistance(ll, [c.lon, c.lat]) < Math.PI / 2 - 0.02;
  const pt = (ll: LL) => proj(ll) as [number, number];
  const join = (fs: GeoFeature[]) => fs.map((f) => path(f) || '').join(' ');
  const land = join(FEATURES.countries);

  const provFeats = useMemo(() => FEATURES.provinces.filter((f) => provinces.includes(f.properties.country)), [provinces.join()]);
  const regionSets = useMemo(() => elements.map((e) => (e.type === 'region' ? findFeatures(e.set ?? 'countries', e.names ?? []) : [])), [JSON.stringify(elements)]);
  const riverSets = useMemo(() => elements.map((e) => (e.type === 'river' ? findFeatures('rivers', e.names ?? []) : [])), [JSON.stringify(elements)]);

  // spotlight: darken everything outside the regions that ask for it
  const spot = elements.reduce((acc, e, i) => (e.type === 'region' && e.spotlight ? Math.max(acc, (e.spotlight as number) * prog(t, e.t0, 0.8)) : acc), 0);
  const spotPaths = elements.flatMap((e, i) => (e.type === 'region' && e.spotlight ? regionSets[i].map((f) => path(f) || '') : []));

  return (
    <AbsoluteFill>
      <PaperBg tint={accent} />
      <svg width={W} height={H} style={{position: 'absolute'}}>
        <defs>
          <filter id="mapGrain"><feTurbulence type="fractalNoise" baseFrequency="0.75" numOctaves="2" seed="7" /><feColorMatrix values="0 0 0 0 0.25  0 0 0 0 0.2  0 0 0 0 0.12  0 0 0 0.35 0" /><feComposite in2="SourceGraphic" operator="in" /></filter>
          <filter id="glow" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="10" /></filter>
          <pattern id="hatch" width="14" height="14" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="14" height="14" fill={accent} fillOpacity={0.35} /><line x1="0" y1="0" x2="0" y2="14" stroke={accent} strokeWidth="6" /></pattern>
          <mask id="spot"><rect width={W} height={H} fill="white" />{spotPaths.map((d, i) => <path key={i} d={d} fill="black" />)}</mask>
          <radialGradient id="sea" cx="50%" cy="50%" r="50%"><stop offset="0%" stopColor="#23292c" /><stop offset="100%" stopColor="#15191b" /></radialGradient>
        </defs>
        {/* sea + graticule */}
        <path d={path({type: 'Sphere'}) || ''} fill="url(#sea)" stroke={C.paper} strokeOpacity={0.25} strokeWidth={2} />
        <path d={path(geoGraticule10()) || ''} fill="none" stroke={C.paper} strokeOpacity={0.08} strokeWidth={1} />
        {/* land: aged paper with print grain */}
        <g>
          <path d={land} fill={C.paper} />
          <path d={land} fill={C.paper} filter="url(#mapGrain)" />
          <path d={join(FEATURES.lakes)} fill="#2a3134" />
          {rivers && <path d={join(FEATURES.rivers)} fill="none" stroke="#6f8590" strokeOpacity={0.55} strokeWidth={1.2} />}
          {provFeats.length > 0 && <path d={join(provFeats)} fill="none" stroke={C.ink} strokeOpacity={0.3} strokeWidth={1} strokeDasharray="4 3" />}
          <path d={land} fill="none" stroke={C.ink} strokeOpacity={0.55} strokeWidth={1.4} />
        </g>
        {/* regions under everything else */}
        {elements.map((e, i) => (e.type === 'region' ? <Region key={i} e={e} feats={regionSets[i]} path={path} t={t} accent={accent} /> : null))}
        {spot > 0 && <rect width={W} height={H} fill="#0b0b0b" opacity={spot} mask="url(#spot)" />}
        {elements.map((e, i) => (e.type === 'river' ? <River key={i} e={e} feats={riverSets[i]} path={path} t={t} /> : null))}
        {elements.map((e, i) => (e.type === 'route' ? <Route key={i} e={e} path={path} t={t} accent={accent} /> : null))}
      </svg>
      {/* screen-space overlays that follow the map */}
      {elements.map((e, i) => {
        switch (e.type) {
          case 'region': {
            if (!e.label) return null;
            const ll = (e.labelAt as LL) ?? (regionSets[i][0] ? (geoCentroid(regionSets[i][0]) as LL) : null);
            return ll && visible(ll) ? <MapLabel key={i} xy={pt(ll)} text={e.label} t={t} t0={(e.t0 ?? 0) + 0.3} size={e.size ?? 64} color={col(e.labelColor, C.white)} /> : null;
          }
          case 'pin': return visible([e.lon, e.lat]) ? <Pin key={i} xy={pt([e.lon, e.lat])} e={e} t={t} accent={accent} /> : null;
          case 'label': return visible([e.lon, e.lat]) ? <MapLabel key={i} xy={pt([e.lon, e.lat])} text={e.text} t={t} t0={e.t0 ?? 0} size={e.size ?? 48} color={col(e.color, C.white)} dx={e.dx} dy={e.dy} italic={e.italic} /> : null;
          case 'temp': {
            const xy: [number, number] = e.lon !== undefined ? pt([e.lon, e.lat]) : [e.x, e.y];
            return <Temp key={i} xy={xy} e={e} t={t} accent={accent} />;
          }
          case 'plaque': return <Plaque key={i} text={e.text} x={e.x} y={e.y} size={e.size ?? 60} color={col(e.color, accent)} delay={Math.round((e.t0 ?? 0) * 30)} />;
          default: return null;
        }
      })}
    </AbsoluteFill>
  );
};

// ---------- elements ----------

const Region: React.FC<{e: MapEl; feats: GeoFeature[]; path: any; t: number; accent: string}> = ({e, feats, path, t, accent}) => {
  const p = prog(t, e.t0, e.dur ?? 0.7);
  const out = e.t1 !== undefined ? 1 - prog(t, e.t1, 0.5) : 1;
  const a = p * out;
  if (a <= 0) return null;
  const color = col(e.color, accent);
  const style = e.style ?? 'fill';
  const d = feats.map((f) => path(f) || '').join(' ');
  return (
    <g opacity={a}>
      {/* soft glow pulses once when the region lands */}
      <path d={d} fill={color} opacity={0.55 * (1 - prog(t, (e.t0 ?? 0) + 0.2, 1.2)) + (style === 'glow' ? 0.35 : 0)} filter="url(#glow)" />
      <path d={d} fill={style === 'hatch' ? 'url(#hatch)' : color} fillOpacity={style === 'outline' ? 0 : style === 'hatch' ? 1 : 0.72} />
      <path d={d} fill="none" stroke={C.white} strokeWidth={style === 'outline' ? 5 : 3} strokeLinejoin="round" />
    </g>
  );
};

const River: React.FC<{e: MapEl; feats: GeoFeature[]; path: any; t: number}> = ({e, feats, path, t}) => {
  const p = prog(t, e.t0, e.dur ?? 1.5, EASE.inOut);
  if (p <= 0) return null;
  const color = col(e.color, '#1d5f8f');
  return (
    <g>
      {feats.map((f, i) => {
        const d = path(f) || '';
        return (
          <g key={i}>
            <path d={d} fill="none" stroke={C.white} strokeWidth={(e.width ?? 5) + 6} strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - p} />
            <path d={d} fill="none" stroke={color} strokeWidth={e.width ?? 5} strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - p} />
          </g>
        );
      })}
    </g>
  );
};

const Route: React.FC<{e: MapEl; path: any; t: number; accent: string}> = ({e, path, t, accent}) => {
  const p = prog(t, e.t0, e.dur ?? 2, EASE.inOut);
  if (p <= 0) return null;
  const color = col(e.color, C.fire);
  const line = {type: 'LineString', coordinates: e.points};
  const d = path(line) || '';
  // travelling head: position along the great-circle polyline
  return (
    <g>
      <path d={d} fill="none" stroke={color} strokeWidth={22} strokeOpacity={0.45} filter="url(#glow)" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - p} />
      <mask id={`rm${e.t0}`}><path d={d} fill="none" stroke="white" strokeWidth={30} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - p} /></mask>
      <path d={d} fill="none" stroke={color} strokeWidth={e.width ?? 7} strokeLinecap="round" strokeDasharray={e.dashed === false ? undefined : '18 12'} mask={`url(#rm${e.t0})`} />
    </g>
  );
};

const MapLabel: React.FC<{xy: [number, number]; text: string; t: number; t0: number; size: number; color: string; dx?: number; dy?: number; italic?: boolean}> = ({xy, text, t, t0, size, color, dx = 0, dy = 0, italic}) => {
  const p = prog(t, t0, 0.5);
  if (p <= 0) return null;
  return (
    <div style={{position: 'absolute', left: xy[0] + dx, top: xy[1] + dy, transform: `translate(-50%, -50%) translateY(${(1 - p) * 14}px)`, opacity: p,
      fontFamily: FONT, fontWeight: 700, fontSize: size, color, textTransform: 'uppercase', letterSpacing: 2, whiteSpace: 'pre', textAlign: 'center', lineHeight: 1.05,
      fontStyle: italic ? 'italic' : undefined, textShadow: `0 0 12px rgba(0,0,0,.8), 4px 4px 0 ${C.ink}`}}>{text}</div>
  );
};

const Pin: React.FC<{xy: [number, number]; e: MapEl; t: number; accent: string}> = ({xy, e, t, accent}) => {
  const t0 = e.t0 ?? 0;
  const s = interpolate(t - t0, [0, 0.18, 0.32], [0, 1.25, 1], clamp);
  if (s <= 0) return null;
  const color = col(e.color, C.white);
  const ring = ((t - t0) % 1.4) / 1.4; // sonar ring, repeats
  const r = e.size ?? 16;
  const side = e.side ?? 'right';
  return (
    <>
      <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0}}>
        <circle cx={xy[0]} cy={xy[1]} r={r + ring * 70} fill="none" stroke={color} strokeWidth={4} opacity={(1 - ring) * 0.9} />
        <circle cx={xy[0]} cy={xy[1]} r={r * s} fill={color} stroke={C.ink} strokeWidth={5} />
        <circle cx={xy[0]} cy={xy[1]} r={r * 0.35 * s} fill={C.ink} />
      </svg>
      {e.label && (
        <div style={{position: 'absolute', top: xy[1] - 34, left: side === 'right' ? xy[0] + r + 22 : undefined, right: side === 'left' ? W - xy[0] + r + 22 : undefined,
          clipPath: `inset(0 ${(1 - prog(t, t0 + 0.15, 0.45)) * 100}% 0 0)`}}>
          <div style={{background: color, color: C.ink, fontFamily: FONT, fontWeight: 700, fontSize: e.labelSize ?? 52, lineHeight: 1.05, padding: '2px 14px 6px', textTransform: 'uppercase', letterSpacing: 1, whiteSpace: 'pre', boxShadow: `6px 6px 0 ${C.ink}`}}>{e.label}</div>
        </div>
      )}
    </>
  );
};

const Temp: React.FC<{xy: [number, number]; e: MapEl; t: number; accent: string}> = ({xy, e, t, accent}) => {
  const t0 = e.t0 ?? 0;
  const s = interpolate(t - t0, [0, 0.2, 0.35], [0, 1.15, 1], clamp);
  if (s <= 0) return null;
  const v = interpolate(t - t0, [0, e.count ?? 1.3], [e.from ?? 0, e.to], {...clamp, easing: Easing.out(Easing.cubic)});
  return (
    <div style={{position: 'absolute', left: xy[0] + (e.dx ?? 0), top: xy[1] + (e.dy ?? 0), transform: `translate(-50%, -50%) scale(${s})`,
      fontFamily: FONT, fontWeight: 700, fontSize: e.size ?? 170, color: col(e.color, C.white), lineHeight: 1, textShadow: `8px 8px 0 ${C.ink}, 0 0 30px ${accent}88`}}>
      {v < 0 ? '−' : ''}{Math.abs(Math.round(v))}{e.suffix ?? '°C'}
    </div>
  );
};
