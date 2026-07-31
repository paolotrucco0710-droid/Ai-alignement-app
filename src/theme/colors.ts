export const colors = {
  bg: '#0B0C0E',
  bgElevated: '#12141A',
  surface: '#171A21',
  surfaceHover: '#1E222B',
  border: '#2A2F3A',
  borderSubtle: '#1F2430',

  text: '#ECEAE4',
  textSecondary: '#A8ADB8',
  textMuted: '#6F7582',

  accent: '#C9A227',
  accentSoft: 'rgba(201, 162, 39, 0.14)',
  accentMuted: '#8F7420',

  align: '#6F9B78',
  alignSoft: 'rgba(111, 155, 120, 0.14)',
  misalign: '#C4786A',
  misalignSoft: 'rgba(196, 120, 106, 0.14)',

  scoreLow: '#C4786A',
  scoreMid: '#C9A227',
  scoreHigh: '#6F9B78',

  danger: '#B85C4F',
  overlay: 'rgba(11, 12, 14, 0.72)',
} as const;

export function scoreColor(score: number): string {
  if (score < 40) return colors.scoreLow;
  if (score < 70) return colors.scoreMid;
  return colors.scoreHigh;
}
