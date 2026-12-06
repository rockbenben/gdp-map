/**
 * 双主题配色真相源。
 *
 * 页面 CSS 变量、SVG 地图/地球/方形图/擂台、以及导出的分享卡/高清图/GIF 共用同一套色板。
 * 这样切换昼/夜主题时，屏幕上看到的地图和导出的分享卡始终一致，文字对比度也都满足 WCAG AA。
 */

export type Theme = 'light' | 'dark';

export interface ThemePalette {
  // 页面基础语义色
  bg: string;
  bgPanel: string;
  bgCard: string;
  bgElevated: string;
  line: string;
  lineSoft: string;
  text: string;
  textDim: string;
  textMute: string;
  accent: string;
  accentBtnBg: string;
  accentBtnText: string;
  accent2: string;
  source: string;
  source2: string;

  // 导出画布背景梯度与分隔线
  exportBgTop: string;
  exportBgMid: string;
  exportBgBottom: string;
  exportDivider: string;
  gifPlateBg: string;
  gifTitle: string;
  gifSub: string;
  gifFootBg: string;
  gifFootText: string;
  gifTrack: string;

  // 地图 / 地球 / 方形图 / 擂台 SVG 色板
  oceanStart: string;
  oceanEnd: string;
  sphereStroke: string;
  graticule: string;
  land: string;
  landStroke: string;
  matchedLow: string;
  matchedHigh: string;
  subdivisionStroke: string;
  mapLabelStroke: string;
  insetBg: string;
  insetBorder: string;
  insetLand: string;
  insetStroke: string;
  seaLand: string;
  seaStroke: string;

  // 地球仪专属
  globeOcean0: string;
  globeOcean1: string;
  globeOcean2: string;
  globeLand: string;
  globeLandStroke: string;
  globeGraticule: string;
  globeGlow: string;
  globeShadow: string;
  globeStarAlpha: number;

  // 方形图专属
  squareFootprint: string;
  squareUnmatchedStart: string;
  squareUnmatchedEnd: string;
  squareBorder: string;
  squareTextMatched: string;
  squareTextUnmatched: string;

  // 擂台 / 剪影
  bracketEdgeWin: string;
  bracketEdgeLose: string;
  bracketNodeBg: string;
  bracketNodeStroke: string;
  bracketText: string;
  silhouetteStroke: string;
  rankOtherBar: string;
}

export const THEME_PALETTES: Record<Theme, ThemePalette> = {
  light: {
    bg: '#EBF1F6',
    bgPanel: '#FFFFFF',
    bgCard: '#F4F7FA',
    bgElevated: '#FFFFFF',
    line: '#D4DFE9',
    lineSoft: '#E3ECF3',
    text: '#0F2030',
    textDim: '#465B70',
    textMute: '#5B7085',
    accent: '#D97706',
    accentBtnBg: '#F59E0B',
    accentBtnText: '#14100A',
    accent2: '#DC3F28',
    source: '#0D9488',
    source2: '#6D28D9',

    exportBgTop: '#F5F9FC',
    exportBgMid: '#EBF1F6',
    exportBgBottom: '#E4ECF3',
    exportDivider: 'rgba(15, 32, 48, 0.14)',
    gifPlateBg: 'rgba(255, 255, 255, 0.88)',
    gifTitle: '#B45309',
    gifSub: '#0F2030',
    gifFootBg: 'rgba(244, 247, 250, 0.92)',
    gifFootText: '#465B70',
    gifTrack: 'rgba(15, 32, 48, 0.14)',

    oceanStart: '#E3EDF5',
    oceanEnd: '#CCDCEB',
    sphereStroke: '#B5C7D9',
    graticule: '#C1D3E3',
    land: '#F7FAFC',
    landStroke: '#B5C7D9',
    matchedLow: '#F5B041',
    matchedHigh: '#DF4B33',
    subdivisionStroke: 'rgba(70, 91, 112, 0.28)',
    mapLabelStroke: 'rgba(255, 255, 255, 0.94)',
    insetBg: 'rgba(255, 255, 255, 0.88)',
    insetBorder: '#C2D1DF',
    insetLand: '#E5EEF5',
    insetStroke: '#B5C7D9',
    seaLand: '#C2D1DF',
    seaStroke: '#8EA5BA',

    globeOcean0: '#4B84B4',
    globeOcean1: '#295682',
    globeOcean2: '#173454',
    globeLand: '#EFF5FA',
    globeLandStroke: 'rgba(23, 52, 84, 0.32)',
    globeGraticule: 'rgba(255, 255, 255, 0.22)',
    globeGlow: 'rgba(125, 180, 235, 0.26)',
    globeShadow: 'rgba(15, 32, 48, 0.24)',
    globeStarAlpha: 0.12,

    squareFootprint: '#D8E3ED',
    squareUnmatchedStart: '#CBD7E5',
    squareUnmatchedEnd: '#AEBFCF',
    squareBorder: 'rgba(15, 32, 48, 0.18)',
    squareTextMatched: '#0F1A26',
    squareTextUnmatched: '#1E2F42',

    bracketEdgeWin: 'rgba(70, 91, 112, 0.48)',
    bracketEdgeLose: 'rgba(70, 91, 112, 0.18)',
    bracketNodeBg: '#E3EDF5',
    bracketNodeStroke: 'rgba(70, 91, 112, 0.45)',
    bracketText: '#1E2F42',
    silhouetteStroke: '#FFFFFF',
    rankOtherBar: '#94AEC6'
  },
  dark: {
    bg: '#080E1A',
    bgPanel: '#0F1729',
    bgCard: '#152038',
    bgElevated: '#131D33',
    line: '#243454',
    lineSoft: '#1B2842',
    text: '#ECF1FA',
    textDim: '#9BAAC7',
    textMute: '#8293B5',
    accent: '#F6C453',
    accentBtnBg: '#F6C453',
    accentBtnText: '#17110A',
    accent2: '#EF5350',
    source: '#3FD0C9',
    source2: '#A78BFA',

    exportBgTop: '#0E1729',
    exportBgMid: '#080E1A',
    exportBgBottom: '#0B1323',
    exportDivider: 'rgba(130, 147, 181, 0.24)',
    gifPlateBg: 'rgba(8, 14, 26, 0.78)',
    gifTitle: '#F6C453',
    gifSub: '#ECF1FA',
    gifFootBg: 'rgba(8, 14, 26, 0.86)',
    gifFootText: '#9BAAC7',
    gifTrack: 'rgba(130, 147, 181, 0.25)',

    oceanStart: '#13203A',
    oceanEnd: '#09101E',
    sphereStroke: '#243454',
    graticule: '#1C2B4A',
    land: '#213254',
    landStroke: '#334870',
    matchedLow: '#F6C453',
    matchedHigh: '#EF5350',
    subdivisionStroke: 'rgba(130, 155, 205, 0.35)',
    mapLabelStroke: 'rgba(8, 14, 26, 0.92)',
    insetBg: 'rgba(10, 16, 30, 0.72)',
    insetBorder: 'rgba(90, 120, 180, 0.36)',
    insetLand: 'rgba(33, 50, 84, 0.92)',
    insetStroke: '#334870',
    seaLand: 'rgba(130, 150, 190, 0.5)',
    seaStroke: 'rgba(150, 170, 210, 0.75)',

    globeOcean0: '#1B2A4C',
    globeOcean1: '#101A33',
    globeOcean2: '#060A14',
    globeLand: '#2A3A5E',
    globeLandStroke: 'rgba(6, 10, 20, 0.6)',
    globeGraticule: 'rgba(150, 190, 255, 0.19)',
    globeGlow: 'rgba(120, 180, 255, 0.30)',
    globeShadow: '#050810',
    globeStarAlpha: 1,

    squareFootprint: '#080D1A',
    squareUnmatchedStart: '#3B4E79',
    squareUnmatchedEnd: '#23314E',
    squareBorder: 'rgba(10, 16, 30, 0.75)',
    squareTextMatched: '#12182A',
    squareTextUnmatched: '#B8C6E3',

    bracketEdgeWin: 'rgba(150, 175, 225, 0.42)',
    bracketEdgeLose: 'rgba(120, 140, 180, 0.18)',
    bracketNodeBg: '#2A3550',
    bracketNodeStroke: 'rgba(150, 175, 225, 0.5)',
    bracketText: '#C3CDEA',
    silhouetteStroke: '#0A1120',
    rankOtherBar: '#3A5F9E'
  }
};

const THEME_STORAGE_KEY = 'gdp-theme';

export function getThemePalette(theme: Theme = 'light'): ThemePalette {
  return THEME_PALETTES[theme];
}

export function loadTheme(): Theme {
  try {
    const saved = localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === 'dark' || saved === 'light') return saved;
  } catch {
    // 隐私模式或无 storage 时使用默认昼间图鉴风
  }
  return 'light';
}

export function saveTheme(theme: Theme): void {
  try {
    localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // 忽略写入失败
  }
}
