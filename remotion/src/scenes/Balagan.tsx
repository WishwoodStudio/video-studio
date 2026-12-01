import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {C, FONT, PaperBg, Plaque, DashArrow, Counter, Icon} from '../kit';

const Flame: React.FC = () => {
  const f = useCurrentFrame();
  const k = 1 + Math.sin(f / 3) * 0.06;
  return <g transform={`translate(860 640) scale(1 ${k}) translate(-860 -640)`}>
    <path d="M830 640 C 820 590, 860 570, 850 530 C 890 560, 900 600, 890 640 Z" fill={C.fire} stroke="#1b1b1b" strokeWidth={6} />
    <path d="M848 640 C 845 615, 865 600, 862 580 C 880 600, 882 620, 875 640 Z" fill="#ffd27a" />
  </g>;
};

const Cow = () => (<>
  <path d="M40 80 Q 40 60 62 60 H140 Q 158 60 160 78 L 160 128 H 146 V 160 H 132 V 130 H 70 V 160 H 56 V 130 Q 40 126 40 108 Z" />
  <path d="M150 70 L 168 52 Q 186 46 192 62 L 196 94 Q 196 104 186 104 H 170 Z" />
  <path d="M168 52 Q 160 36 150 34 M186 50 Q 196 36 204 38" fill="none" />
  <circle cx="98" cy="96" r="12" fill="#1b1b1b" stroke="none" /><circle cx="128" cy="84" r="8" fill="#1b1b1b" stroke="none" />
  <path d="M40 80 Q 26 90 30 116" fill="none" />
</>);

export const SceneBalagan: React.FC = () => {
  const f = useCurrentFrame();
  const draw = interpolate(f, [0, 30], [0, 1], {extrapolateRight: 'clamp'});
  const smoke = interpolate(f, [0, 210], [0, -60]);
  return (
    <AbsoluteFill>
      <PaperBg tint={C.ice} />
      <svg width={1920} height={1080} style={{position: 'absolute', opacity: draw}}>
        {/* frozen ground */}
        <rect x="0" y="760" width="1920" height="320" fill="#2a2a2a" />
        <path d="M0 760 H1920" stroke={C.white} strokeWidth={6} />
        {/* balagan: sloped log walls, earth roof */}
        <path d="M560 760 L610 420 H1110 L1160 760 Z" fill="#3b342c" stroke="#1b1b1b" strokeWidth={8} />
        {Array.from({length: 9}).map((_, i) => <path key={i} d={`M${585 + i * 0} ${450 + i * 34} H${1135}`} stroke="#5a4d3d" strokeWidth={4} />)}
        <path d="M570 420 H1150 L1120 370 H600 Z" fill="#6b5a44" stroke="#1b1b1b" strokeWidth={8} />
        <path d="M600 370 Q 860 330 1120 370" fill="#7a6a52" stroke="#1b1b1b" strokeWidth={6} />
        {/* interior cut */}
        <path d="M640 740 L675 460 H1045 L1080 740 Z" fill="#1d1a17" stroke="#8c7a62" strokeWidth={4} />
        {/* ice window */}
        <rect x="960" y="500" width="70" height="60" fill={C.ice} opacity={0.85} stroke="#1b1b1b" strokeWidth={5} />
        {/* chuval chimney + fire */}
        <path d="M830 740 V650 H900 V740 Z" fill="#9c8f7c" stroke="#1b1b1b" strokeWidth={6} />
        <path d="M845 650 L855 330 H880 L885 650" fill="#9c8f7c" stroke="#1b1b1b" strokeWidth={6} />
        <Flame />
        <path d={`M868 ${320 + smoke} c -20 -30, 30 -50, 0 -90 c 30 -20, -10 -60, 20 -90`} stroke="#bbbbbb" strokeWidth={10} fill="none" opacity={0.5} />
        {/* khoton barn attached */}
        <path d="M1160 760 L1190 540 H1500 L1520 760 Z" fill="#332d26" stroke="#1b1b1b" strokeWidth={8} />
        <path d="M1180 540 H1510 L1490 505 H1200 Z" fill="#6b5a44" stroke="#1b1b1b" strokeWidth={6} />
        {/* heat arrows from barn to house */}
        <path d="M1240 650 C 1200 640, 1180 640, 1130 650" stroke={C.fire} strokeWidth={6} fill="none" strokeDasharray="10 8" />
      </svg>
      <Icon x={1240} y={540} size={210} color={C.fire} delay={40}><Cow /></Icon>
      <Plaque text="Балаган" x={90} y={70} size={96} delay={5} />
      <div style={{position: 'absolute', left: 95, top: 190, fontFamily: FONT, fontWeight: 500, fontSize: 40, color: C.white, opacity: draw}}>ЗИМНЕЕ ЖИЛИЩЕ ЯКУТОВ, XIX ВЕК</div>
      <DashArrow d="M380 470 C 470 470, 560 500, 650 560" label={'стены: брёвна,\nглина с навозом'} lx={90} ly={380} delay={45} />
      <DashArrow d="M1250 330 C 1150 360, 1080 420, 1020 495" label={'льдина\nвместо стекла'} lx={1200} ly={250} delay={70} color={C.ice} />
      <DashArrow d="M520 880 C 640 880, 760 820, 830 700" label={'камелёк горит\nвесь день'} lx={150} ly={850} delay={95} color={C.fire} />
      <DashArrow d="M1560 880 C 1500 860, 1430 800, 1380 760" label={'хотон: коровы\nгреют дом'} lx={1520} ly={890} delay={120} color={C.fire} />
      <Counter from={0} to={-46} suffix="°" x={1600} y={70} size={150} delay={20} color={C.ice} />
      <div style={{position: 'absolute', left: 1610, top: 230, fontFamily: FONT, fontWeight: 500, fontSize: 36, color: C.white}}>СНАРУЖИ</div>
    </AbsoluteFill>
  );
};
