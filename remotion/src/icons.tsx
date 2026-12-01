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
  clock: (<>
    <circle cx="100" cy="100" r="70" />
    <path d="M100 55 V100 L130 120" fill="none" stroke={C.fire} strokeWidth={9} />
  </>),
};
