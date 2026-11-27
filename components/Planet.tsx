import React from 'react';
import Svg, { Circle, Ellipse, G, Path, Rect } from 'react-native-svg';
import { colors } from '../theme';

/**
 * Planetita con un astronauta de dibujo original. Cada noche cumplida de la racha
 * hace brotar una flor nueva (hasta 7).
 */
export function Planet({ width = 300, flowers = 0 }: { width?: number; flowers?: number }) {
  const h = width * 0.78;
  const petals = ['#F6B8E0', '#FFD9A0', '#CFE8FF', '#E8C4FF', '#FFC8C8', '#C9F2D8', '#FFF0A8'];
  const spots = [
    [70, 232],
    [105, 214],
    [195, 214],
    [232, 232],
    [150, 226],
    [52, 262],
    [250, 262],
  ];
  return (
    <Svg width={width} height={h} viewBox="0 0 300 234">
      {/* planeta */}
      <Circle cx={150} cy={330} r={170} fill="#8E73C9" opacity={0.55} />
      <Circle cx={150} cy={340} r={170} fill="#B79CE8" opacity={0.75} />
      <Ellipse cx={110} cy={196} rx={40} ry={6} fill="#CDB8F2" opacity={0.6} />
      <Ellipse cx={205} cy={206} rx={30} ry={5} fill="#CDB8F2" opacity={0.5} />

      {/* flores */}
      {spots.slice(0, Math.min(7, flowers)).map(([x, y], i) => (
        <G key={i} transform={`translate(${x - 150 + 150}, ${Math.min(y, 228) - 12})`}>
          <Rect x={-0.8} y={0} width={1.6} height={11} fill="#7FD1A0" />
          {[0, 72, 144, 216, 288].map((a) => (
            <Circle
              key={a}
              cx={Math.cos((a * Math.PI) / 180) * 4}
              cy={Math.sin((a * Math.PI) / 180) * 4}
              r={3}
              fill={petals[i % petals.length]}
            />
          ))}
          <Circle cx={0} cy={0} r={2} fill="#FFE27A" />
        </G>
      ))}

      {/* astronauta */}
      <G transform="translate(150 150)">
        <Path d="M-12 8 q12 -4 24 0 l-3 32 h-18 z" fill="#F1EAFB" />
        <Rect x={-9} y={38} width={7} height={13} rx={3} fill="#E3D7F7" />
        <Rect x={2} y={38} width={7} height={13} rx={3} fill="#E3D7F7" />
        <Circle cx={0} cy={-6} r={17} fill="#F1EAFB" />
        <Circle cx={0} cy={-6} r={12} fill="#2B2058" />
        <Path d="M-6 -10 q6 -5 12 0" stroke="#8FD3FF" strokeWidth={2} fill="none" strokeLinecap="round" />
        <Circle cx={-4} cy={-5} r={1.4} fill="#F1EAFB" />
        <Circle cx={4} cy={-5} r={1.4} fill="#F1EAFB" />
        <Path d="M-14 10 q-10 2 -22 -8 q8 14 22 12 z" fill="#FFB6A0" />
        <Path d="M-36 2 q-6 -2 -9 4 q5 3 9 2 z" fill="#FF9C86" />
      </G>

      {/* detalles */}
      <Circle cx={40} cy={40} r={2} fill={colors.white} opacity={0.8} />
      <Circle cx={262} cy={70} r={1.6} fill={colors.white} opacity={0.7} />
    </Svg>
  );
}
