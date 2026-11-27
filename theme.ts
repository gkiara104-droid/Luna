export const colors = {
  bg: '#1B1340',
  bgDeep: '#120C2E',
  card: '#2B2058',
  cardSoft: '#3A2D6E',
  accent: '#B79CE8',
  accentSoft: '#8E73C9',
  text: '#F2ECFF',
  textDim: '#A99BD0',
  good: '#8BE0B0',
  warn: '#F2C879',
  bad: '#F29B9B',
  white: '#FFFFFF',
};

export const radius = { s: 12, m: 20, l: 28 };

export const fonts = {
  title: { fontSize: 22, fontWeight: '700' as const, color: colors.text },
  big: { fontSize: 56, fontWeight: '200' as const, color: colors.text },
  body: { fontSize: 15, color: colors.text },
  dim: { fontSize: 13, color: colors.textDim },
};
