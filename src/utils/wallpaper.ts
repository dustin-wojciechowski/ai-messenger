/**
 * Chat wallpaper engine — generates unique subtle SVG patterns
 * from an agent's avatar seed. Each agent gets a distinctive but
 * non-distracting chat background.
 */

/**
 * Simple hash function — deterministic number from a string.
 */
function hashSeed(seed: string): number {
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = ((hash << 5) - hash + seed.charCodeAt(i)) | 0;
  }
  return Math.abs(hash);
}

const LIGHT_PATTERNS: string[] = [
  // Dots
  'radial-gradient(circle, COLOR 1px, transparent 1px)',
  // Diagonal lines
  'repeating-linear-gradient(ANGLE, COLOR 0px, COLOR 1px, transparent 1px, transparent GAP)',
  // Cross-hatch
  'repeating-linear-gradient(0deg, COLOR 0px, COLOR 1px, transparent 1px, transparent GAP), repeating-linear-gradient(90deg, COLOR 0px, COLOR 1px, transparent 1px, transparent GAP)',
  // Circles
  'radial-gradient(circle GAP at center, transparent GAP, COLOR 0)',
];

const SOFT_COLORS_LIGHT = [
  'rgba(0,0,0,0.03)',
  'rgba(59,130,246,0.04)',
  'rgba(16,185,129,0.04)',
  'rgba(245,158,11,0.03)',
  'rgba(139,92,246,0.04)',
  'rgba(236,72,153,0.03)',
];

const SOFT_COLORS_DARK = [
  'rgba(255,255,255,0.02)',
  'rgba(59,130,246,0.03)',
  'rgba(16,185,129,0.03)',
  'rgba(245,158,11,0.02)',
  'rgba(139,92,246,0.03)',
  'rgba(236,72,153,0.02)',
];

export interface WallpaperStyle {
  backgroundImage: string;
  backgroundSize: string;
}

/**
 * Generate a CSS background style for a chat wallpaper
 * based on the agent's avatar seed.
 */
export function getWallpaper(seed: string, isDark: boolean): WallpaperStyle {
  const h = hashSeed(seed);
  const patternIdx = h % LIGHT_PATTERNS.length;
  const colorIdx = h % (isDark ? SOFT_COLORS_DARK : SOFT_COLORS_LIGHT).length;
  const colors = isDark ? SOFT_COLORS_DARK : SOFT_COLORS_LIGHT;

  const gap = 16 + (h % 20); // 16-35px
  const angle = 30 + (h % 30); // 30-59 degrees
  const color = colors[colorIdx] ?? colors[0] ?? 'rgba(0,0,0,0.03)';

  let pattern: string = LIGHT_PATTERNS[patternIdx] ?? LIGHT_PATTERNS[0] ?? '';
  pattern = pattern.replace(/COLOR/g, color);
  pattern = pattern.replace(/GAP/g, `${gap}px`);
  pattern = pattern.replace(/ANGLE/g, `${angle}deg`);

  const size = patternIdx === 0 ? `${gap}px ${gap}px` : `${gap}px ${gap}px`;

  return {
    backgroundImage: pattern,
    backgroundSize: size,
  };
}
