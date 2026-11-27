import React, { useMemo } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { colors } from '../theme';

function mulberry(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Fondo estrellado estático. */
export function Stars({ count = 70, seed = 11 }: { count?: number; seed?: number }) {
  const { width, height } = useWindowDimensions();
  const stars = useMemo(() => {
    const r = mulberry(seed);
    return Array.from({ length: count }, () => ({
      x: r() * width,
      y: r() * height,
      r: 0.6 + r() * 1.6,
      o: 0.25 + r() * 0.7,
    }));
  }, [count, seed, width, height]);

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <Svg width={width} height={height}>
        {stars.map((s, i) => (
          <Circle key={i} cx={s.x} cy={s.y} r={s.r} fill={colors.white} opacity={s.o} />
        ))}
      </Svg>
    </View>
  );
}
