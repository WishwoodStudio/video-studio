// Flat icon library on a 200x200 grid. Drawn white with dark outline by <Icon>.
import React from 'react';
import {C} from './kit';

export const ICONS: Record<string, React.ReactNode> = {
  thermometer: (<>
    <path d="M85 30 a15 15 0 0 1 30 0 v95 a32 32 0 1 1 -30 0 z" />
    <circle cx="100" cy="150" r="20" fill={C.ice} />
    <rect x="94" y="70" width="12" height="70" rx="6" fill={C.ice} />
    <path d="M125 50 h20 M125 75 h14 M125 100 h20" fill="none" />
  </>),
  snowflake: (<>
    <path d="M100 20 V180 M30 60 L170 140 M30 140 L170 60" fill="none" strokeWidth={14} />
    <path d="M100 20 V180 M30 60 L170 140 M30 140 L170 60" fill="none" stroke={C.white} strokeWidth={6} />
    <path d="M80 40 L100 58 L120 40 M80 160 L100 142 L120 160" fill="none" />
  </>),
  fire: (<>
    <path d="M100 185 C 50 185, 35 140, 55 105 C 65 125, 75 128, 80 120 C 70 85, 90 50, 115 25 C 112 60, 140 75, 150 105 C 165 145, 145 185, 100 185 Z" />
    <path d="M100 175 C 80 175, 72 155, 82 138 C 92 150, 98 145, 98 135 C 112 145, 125 160, 118 170 C 113 175, 108 175, 100 175 Z" fill={C.fire} />
  </>),
  cow: (<>
    <path d="M40 80 Q 40 60 62 60 H140 Q 158 60 160 78 L 160 128 H 146 V 160 H 132 V 130 H 70 V 160 H 56 V 130 Q 40 126 40 108 Z" />
    <path d="M150 70 L 168 52 Q 186 46 192 62 L 196 94 Q 196 104 186 104 H 170 Z" />
    <path d="M168 52 Q 160 36 150 34 M186 50 Q 196 36 204 38" fill="none" />
    <circle cx="98" cy="96" r="12" fill="#1b1b1b" stroke="none" />
  </>),
  house: (<>
    <path d="M30 100 L100 40 L170 100 V170 H30 Z" />
    <rect x="85" y="120" width="30" height="50" fill={C.grey} />
    <rect x="45" y="110" width="25" height="22" fill={C.ice} />
  </>),
  camel: (<>
    <path d="M30 120 Q 40 80 70 90 Q 85 50 105 85 Q 125 55 140 90 L 160 70 Q 175 60 182 75 L 180 90 L 165 92 L 150 125 L 150 170 H 138 V 130 H 60 V 170 H 48 V 128 Q 32 128 30 120 Z" />
  </>),
  drop: (<>
    <path d="M100 25 C 130 75, 155 105, 155 135 A 55 55 0 0 1 45 135 C 45 105, 70 75, 100 25 Z" />
    <path d="M75 135 A 25 25 0 0 0 100 160" fill="none" stroke={C.ice} strokeWidth={8} />
  </>),
  sun: (<>
    <circle cx="100" cy="100" r="40" fill={C.fire} />
    <path d="M100 20 V45 M100 155 V180 M20 100 H45 M155 100 H180 M43 43 L61 61 M139 139 L157 157 M43 157 L61 139 M139 61 L157 43" fill="none" strokeWidth={10} />
  </>),
  fan: (<>
    <circle cx="100" cy="100" r="78" />
    <path d="M100 100 C 80 70, 85 35, 108 30 C 125 45, 118 80, 100 100 Z M100 100 C 135 95, 165 110, 160 135 C 140 148, 110 128, 100 100 Z M100 100 C 85 130, 60 155, 42 138 C 40 115, 70 100, 100 100 Z" fill={C.ice} />
    <circle cx="100" cy="100" r="12" />
  </>),
  ice: (<>
    <path d="M100 30 L165 62 L165 135 L100 168 L35 135 L35 62 Z" />
    <path d="M35 62 L100 95 L165 62 M100 95 V168" fill="none" />
    <path d="M100 30 L165 62 L100 95 L35 62 Z" fill={C.ice} />
  </>),
  bulb: (<>
    <path d="M100 25 C 60 25, 42 58, 50 88 C 56 110, 75 118, 76 140 H124 C 125 118, 144 110, 150 88 C 158 58, 140 25, 100 25 Z" />
    <rect x="76" y="140" width="48" height="16" />
    <rect x="80" y="156" width="40" height="14" />
    <path d="M86 172 H114" fill="none" />
    <path d="M88 120 L94 85 L100 100 L106 85 L112 120" fill="none" strokeWidth={5} />
  </>),
  bulbon: (<>
    <path d="M100 25 C 60 25, 42 58, 50 88 C 56 110, 75 118, 76 140 H124 C 125 118, 144 110, 150 88 C 158 58, 140 25, 100 25 Z" fill="#ffd36b" />
    <rect x="76" y="140" width="48" height="16" />
    <rect x="80" y="156" width="40" height="14" />
    <path d="M88 120 L94 85 L100 100 L106 85 L112 120" fill="none" strokeWidth={5} />
  </>),
  boat: (<>
    <path d="M20 128 H180 L160 162 H45 Z" />
    <path d="M98 128 V30" fill="none" strokeWidth={8} />
    <path d="M98 34 C 140 60, 160 95, 165 120 L 60 120 C 80 95, 92 60, 98 34 Z" fill={C.paper} />
    <path d="M10 178 Q 30 168 50 178 T 90 178 T 130 178 T 170 178 T 200 178" fill="none" stroke={C.ice} strokeWidth={6} />
  </>),
  pearl: (<>
    <path d="M22 118 C 30 170, 170 170, 178 118 Z" fill={C.paper} />
    <path d="M45 132 L55 155 M75 136 L80 162 M100 137 V164 M125 136 L120 162 M155 132 L145 155" fill="none" strokeWidth={4} />
    <path d="M22 118 C 20 60, 80 30, 160 40 C 170 70, 175 95, 178 118" fill={C.paper} />
    <path d="M50 95 C 80 60, 120 50, 150 55 M60 108 C 90 80, 130 72, 165 78" fill="none" strokeWidth={4} />
    <circle cx="100" cy="122" r="30" fill="#ffffff" />
    <circle cx="90" cy="112" r="8" fill="#ffffff" stroke="none" />
    <circle cx="100" cy="122" r="30" fill="none" stroke={C.ice} strokeWidth={4} opacity={0.6} />
  </>),
  coins: (<>
    <ellipse cx="100" cy="150" rx="60" ry="18" fill="#ffd36b" />
    <path d="M40 150 V128 M160 150 V128" fill="none" />
    <ellipse cx="100" cy="128" rx="60" ry="18" fill="#ffd36b" />
    <path d="M40 128 V106 M160 128 V106" fill="none" />
    <ellipse cx="100" cy="106" rx="60" ry="18" fill="#ffd36b" />
    <path d="M40 106 V84 M160 106 V84" fill="none" />
    <ellipse cx="100" cy="84" rx="60" ry="18" fill="#ffd36b" />
  </>),
  check: (<>
    <path d="M30 105 L80 155 L172 50" fill="none" strokeWidth={30} />
    <path d="M30 105 L80 155 L172 50" fill="none" stroke="#7bd88f" strokeWidth={18} />
  </>),
  person: (<>
    <circle cx="100" cy="52" r="26" />
    <path d="M58 180 V120 C 58 95, 75 86, 100 86 C 125 86, 142 95, 142 120 V180 Z" />
  </>),
  boy: (<>
    <circle cx="100" cy="72" r="22" />
    <path d="M68 180 V132 C 68 112, 82 104, 100 104 C 118 104, 132 112, 132 132 V180 Z" />
  </>),
  diver: (<>
    <circle cx="100" cy="150" r="20" />
    <path d="M80 135 L70 60 M120 135 L130 60 M100 130 V40" fill="none" strokeWidth={10} />
    <path d="M100 20 V40" fill="none" stroke={C.ice} strokeWidth={6} strokeDasharray="6 6" />
    <rect x="80" y="168" width="40" height="22" rx="4" fill={C.grey} />
  </>),
  note: (<>
    <path d="M70 150 V50 L150 35 V130" fill="none" strokeWidth={10} />
    <ellipse cx="55" cy="152" rx="24" ry="18" />
    <ellipse cx="135" cy="132" rx="24" ry="18" />
  </>),
  cannon: (<>
    <path d="M30 100 L150 60 L160 88 L42 128 Z" />
    <circle cx="90" cy="135" r="30" />
    <circle cx="90" cy="135" r="8" fill={C.grey} />
    <path d="M160 60 Q 180 50 190 30 M165 80 Q 190 80 198 66" fill="none" stroke={C.fire} strokeWidth={6} />
  </>),
  sack: (<>
    <path d="M70 50 L130 50 L120 70 C 160 90, 170 170, 100 175 C 30 170, 40 90, 80 70 Z" />
    <path d="M78 62 H122" fill="none" stroke={C.fire} strokeWidth={8} />
  </>),
  waterskin: (<>
    <path d="M60 60 C 40 90, 35 160, 100 170 C 165 160, 160 90, 140 60 Z" />
    <path d="M85 60 V35 H115 V60" />
    <path d="M70 120 Q 100 135 130 120" fill="none" stroke={C.ice} strokeWidth={8} />
  </>),
  compass: (<>
    <circle cx="100" cy="100" r="72" />
    <path d="M100 40 L115 100 L100 160 L85 100 Z" fill={C.fire} />
    <path d="M100 100 L115 100 L100 160 L85 100 Z" fill={C.white} />
    <circle cx="100" cy="100" r="8" fill="#1b1b1b" />
  </>),
  pin: (<>
    <path d="M100 180 C 70 130, 50 105, 50 78 A 50 50 0 0 1 150 78 C 150 105, 130 130, 100 180 Z" fill={C.fire} />
    <circle cx="100" cy="78" r="20" fill={C.white} />
  </>),
  tower: (<>
    <path d="M30 180 V110 H170 V180 Z" />
    <path d="M60 110 V30 H140 V110 Z" />
    <path d="M75 40 V95 M92 40 V95 M108 40 V95 M125 40 V95" fill="none" strokeWidth={5} />
    <path d="M55 30 H145" fill="none" strokeWidth={9} />
    <rect x="88" y="140" width="24" height="40" fill={C.grey} />
  </>),
  hut: (<>
    <path d="M25 95 L100 35 L175 95 Z" fill={C.paper} />
    <path d="M40 95 V172 H160 V95" />
    <path d="M55 105 V165 M70 105 V165 M85 105 V165 M115 105 V165 M130 105 V165 M145 105 V165" fill="none" strokeWidth={4} />
    <path d="M50 80 L100 45 M150 80 L100 45 M70 88 L100 62 M130 88 L100 62" fill="none" strokeWidth={4} />
  </>),
  wave: (<>
    <path d="M15 80 Q 40 55 65 80 T 115 80 T 165 80 T 200 75" fill="none" stroke={C.ice} strokeWidth={12} />
    <path d="M15 115 Q 40 90 65 115 T 115 115 T 165 115 T 200 110" fill="none" stroke={C.ice} strokeWidth={12} />
    <path d="M15 150 Q 40 125 65 150 T 115 150 T 165 150 T 200 145" fill="none" stroke={C.ice} strokeWidth={12} />
  </>),
  moon: (<>
    <path d="M130 30 A 75 75 0 1 0 170 140 A 60 60 0 1 1 130 30 Z" fill="#ffd36b" />
  </>),
  bath: (<>
    <path d="M20 95 H180 V115 C 180 150, 150 165, 100 165 C 50 165, 20 150, 20 115 Z" />
    <path d="M40 95 V45 C 40 30, 65 30, 65 45" fill="none" />
    <path d="M60 170 L52 185 M140 170 L148 185" fill="none" />
    <path d="M70 75 Q 78 60 70 45 M100 75 Q 108 60 100 45 M130 75 Q 138 60 130 45" fill="none" stroke={C.fire} strokeWidth={6} />
  </>),
  plug: (<>
    <path d="M60 70 H140 V110 C 140 135, 120 150, 100 150 C 80 150, 60 135, 60 110 Z" />
    <path d="M80 70 V35 M120 70 V35" fill="none" strokeWidth={12} />
    <path d="M100 150 V185" fill="none" strokeWidth={10} />
  </>),
  car: (<>
    <path d="M20 130 V100 L45 60 H140 L165 95 H185 V130 Z" />
    <path d="M55 70 H95 V95 H40 Z M105 70 H135 L152 95 H105 Z" fill={C.ice} />
    <circle cx="60" cy="135" r="20" fill={C.grey} />
    <circle cx="150" cy="135" r="20" fill={C.grey} />
    <rect x="50" y="40" width="80" height="14" fill={C.paper} />
  </>),
  hotel: (<>
    <rect x="45" y="30" width="110" height="150" />
    <path d="M70 55 V95 M70 75 H95 M95 55 V95" fill="none" strokeWidth={8} stroke={C.fire} />
    <path d="M115 55 H135 M115 75 H135 M115 95 H135 M65 120 H85 M115 120 H135 M65 145 H85 M115 145 H135" fill="none" />
    <rect x="88" y="150" width="24" height="30" fill={C.grey} />
  </>),
  comment: (<>
    <path d="M25 40 H175 V135 H85 L50 170 V135 H25 Z" />
    <path d="M50 70 H150 M50 100 H120" fill="none" stroke={C.fire} strokeWidth={10} />
  </>),
  factory: (<>
    <path d="M20 180 V100 L60 75 V100 L100 75 V100 L140 75 V180 Z" />
    <path d="M145 180 V40 H170 V180" />
    <path d="M155 30 Q 165 15 155 2" fill="none" stroke={C.grey} strokeWidth={8} />
    <rect x="40" y="125" width="18" height="18" fill={C.ice} /><rect x="80" y="125" width="18" height="18" fill={C.ice} /><rect x="115" y="125" width="18" height="18" fill={C.ice} />
  </>),
  oil: (<>
    <path d="M100 25 C 130 75, 155 105, 155 135 A 55 55 0 0 1 45 135 C 45 105, 70 75, 100 25 Z" fill="#2a2a2a" stroke={C.white} />
    <path d="M75 135 A 25 25 0 0 0 100 160" fill="none" stroke={C.fire} strokeWidth={8} />
  </>),
  mat: (<>
    <rect x="20" y="110" width="160" height="40" rx="8" fill={C.paper} />
    <path d="M40 110 V150 M60 110 V150 M80 110 V150 M100 110 V150 M120 110 V150 M140 110 V150 M160 110 V150" fill="none" strokeWidth={4} />
    <ellipse cx="55" cy="100" rx="28" ry="14" />
  </>),
  globe: (<>
    <circle cx="100" cy="100" r="75" fill={C.ice} />
    <path d="M25 100 H175 M100 25 C 60 60, 60 140, 100 175 M100 25 C 140 60, 140 140, 100 175" fill="none" />
  </>),
  loop: (<>
    <path d="M150 100 A 50 50 0 1 1 135 64" fill="none" strokeWidth={14} />
    <path d="M150 100 A 50 50 0 1 1 135 64" fill="none" stroke={C.fire} strokeWidth={7} />
    <path d="M120 40 L150 58 L128 85" fill="none" strokeWidth={10} />
  </>),
  question: (<>
    <path d="M65 70 C 65 35, 135 35, 135 72 C 135 100, 100 100, 100 130" fill="none" strokeWidth={26} />
    <path d="M65 70 C 65 35, 135 35, 135 72 C 135 100, 100 100, 100 130" fill="none" stroke={C.fire} strokeWidth={14} />
    <circle cx="100" cy="165" r="13" fill={C.fire} />
  </>),
  clock: (<>
    <circle cx="100" cy="100" r="70" />
    <path d="M100 55 V100 L130 120" fill="none" stroke={C.fire} strokeWidth={9} />
  </>),
};
