import React from 'react';
import Svg, { Line, Rect, Text as SvgText } from 'react-native-svg';
import { colors } from '../theme';
import type { SleepSession, StageName } from '../services/types';
import { formatTime } from '../services/schedule';

const LEVELS: { key: StageName[]; label: string; color: string }[] = [
  { key: ['awake', 'out', 'unknown'], label: 'Despierto', color: '#F2C879' },
  { key: ['rem'], label: 'REM', color: '#8FD3FF' },
  { key: ['light', 'sleeping'], label: 'Ligero', color: '#B79CE8' },
  { key: ['deep'], label: 'Profundo', color: '#6E4FD1' },
];

/** Gráfica de fases del sueño (hipnograma). */
export function Hypnogram({ session, width = 320, height = 150 }: { session: SleepSession; width?: number; height?: number }) {
  const start = new Date(session.start).getTime();
  const end = new Date(session.end).getTime();
  const total = Math.max(1, end - start);
  const padL = 58;
  const padB = 20;
  const innerW = width - padL - 8;
  const rowH = (height - padB) / LEVELS.length;

  const stages = session.stages ?? [];
  if (!stages.length) {
    return (
      <Svg width={width} height={60}>
        <SvgText x={width / 2} y={34} fill={colors.textDim} fontSize={12} textAnchor="middle">
          Sin fases (esta noche no hay datos de la pulsera)
        </SvgText>
      </Svg>
    );
  }

  return (
    <Svg width={width} height={height}>
      {LEVELS.map((l, i) => (
        <React.Fragment key={l.label}>
          <Line
            x1={padL}
            x2={width - 8}
            y1={i * rowH + rowH / 2}
            y2={i * rowH + rowH / 2}
            stroke="rgba(183,156,232,0.15)"
          />
          <SvgText x={4} y={i * rowH + rowH / 2 + 4} fill={colors.textDim} fontSize={10}>
            {l.label}
          </SvgText>
        </React.Fragment>
      ))}
      {stages.map((st, i) => {
        const idx = LEVELS.findIndex((l) => l.key.includes(st.stage));
        if (idx < 0) return null;
        const x = padL + ((new Date(st.start).getTime() - start) / total) * innerW;
        const w = Math.max(1.5, ((new Date(st.end).getTime() - new Date(st.start).getTime()) / total) * innerW);
        return (
          <Rect
            key={i}
            x={x}
            y={idx * rowH + 4}
            width={w}
            height={rowH - 8}
            rx={3}
            fill={LEVELS[idx].color}
          />
        );
      })}
      <SvgText x={padL} y={height - 4} fill={colors.textDim} fontSize={10}>
        {formatTime(session.start)}
      </SvgText>
      <SvgText x={width - 8} y={height - 4} fill={colors.textDim} fontSize={10} textAnchor="end">
        {formatTime(session.end)}
      </SvgText>
    </Svg>
  );
}
