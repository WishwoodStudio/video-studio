// Generic "paper archive" scene driven entirely by props (see docs/shots.md).
import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, FONT, PaperBg, PhotoCard, Plaque, Icon, Counter, DashArrow, CutEdge} from './kit';
import {ICONS} from './icons';
import {Under, Strike, Timer, Bar, IconGrid, Months, Chart, Quote, Barjeel} from './kit2';

export type El = {type: string; [k: string]: any};
export type PaperProps = {dur: number; tint?: string; push?: number; under?: {src: string; from?: number; dim?: number; filter?: string; push?: number; focus?: [number, number]}; elements: El[]};

const col = (c?: string) => (c && (C as any)[c]) || c;

export const Paper: React.FC<PaperProps> = ({tint, push = 0.04, under, elements}) => {
  const f = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  const s = interpolate(f, [0, durationInFrames], [1, 1 + push]);
  return (
    <AbsoluteFill>
      {under ? <Under {...under} /> : <PaperBg tint={col(tint)} />}
      <AbsoluteFill style={{transform: `scale(${s})`}}>
        {elements.map((e, i) => {
          switch (e.type) {
            case 'photo': return <PhotoCard key={i} src={e.src} x={e.x} y={e.y} w={e.w} rot={e.rot ?? 0} delay={e.delay ?? 0} bw={e.bw} caption={e.caption} />;
            case 'plaque': return <Plaque key={i} text={e.text} x={e.x} y={e.y} size={e.size} color={col(e.color) ?? C.ice} delay={e.delay ?? 0} />;
            case 'icon': return <Icon key={i} x={e.x} y={e.y} size={e.size ?? 260} color={col(e.color) ?? C.ice} delay={e.delay ?? 0}>{ICONS[e.name]}</Icon>;
            case 'counter': return <Counter key={i} from={e.from ?? 0} to={e.to} suffix={e.suffix ?? ''} x={e.x} y={e.y} size={e.size} color={col(e.color) ?? C.white} delay={e.delay ?? 0} sep={e.sep} />;
            case 'arrow': return <DashArrow key={i} d={e.d} label={e.label} lx={e.lx} ly={e.ly} delay={e.delay ?? 0} color={col(e.color) ?? C.white} />;
            case 'text': return <div key={i} style={{position: 'absolute', left: e.x, top: e.y, fontFamily: FONT, fontWeight: 500, fontSize: e.size ?? 40, color: col(e.color) ?? C.white, textTransform: 'uppercase', whiteSpace: 'pre', opacity: interpolate(f - (e.delay ?? 0), [0, 12], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})}}>{e.text}</div>;
            case 'strike': return <Strike key={i} x={e.x} y={e.y} w={e.w} h={e.h} delay={e.delay ?? 0} color={col(e.color)} />;
            case 'timer': return <Timer key={i} x={e.x} y={e.y} from={e.from} to={e.to} delay={e.delay ?? 0} dur={e.dur} size={e.size} color={e.color} warnAt={e.warnAt} />;
            case 'bar': return <Bar key={i} x={e.x} y={e.y} w={e.w} h={e.h} to={e.to} delay={e.delay ?? 0} color={e.color} label={e.label} />;
            case 'grid': return <IconGrid key={i} {...(e as any)} />;
            case 'months': return <Months key={i} {...(e as any)} />;
            case 'chart': return <Chart key={i} {...(e as any)} />;
            case 'quote': return <Quote key={i} {...(e as any)} />;
            case 'barjeel': return <Barjeel key={i} {...(e as any)} />;
            case 'big': return <div key={i} style={{position: 'absolute', left: e.x, top: e.y, fontFamily: FONT, fontWeight: 700, fontSize: e.size ?? 200, color: col(e.color) ?? C.white, lineHeight: 1, textShadow: `8px 8px 0 ${C.ink}`, opacity: interpolate(f - (e.delay ?? 0), [0, 6], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}), transform: `scale(${interpolate(f - (e.delay ?? 0), [0, 6], [1.3, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})})`, transformOrigin: 'left top'}}>{e.text}</div>;
            case 'edge': return <CutEdge key={i} top={e.top} color={col(e.color) ?? C.white} seed={e.seed ?? 3} />;
            default: return null;
          }
        })}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
