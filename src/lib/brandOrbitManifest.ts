export const BRAND_ORBIT_SOURCES = [
  { title: "SERENICA / BRAND & WEB", src: "https://lainagency.com/images/26624315_Serenica.webp" },
  { title: "NS / DIGITAL EXPERIENCE", src: "https://lainagency.com/images/27621487_NS-still.webp" },
  { title: "SYNTRA / PRODUCT DESIGN", src: "https://lainagency.com/images/27462147_Syntra.webp" },
  { title: "CIRA / BRAND SYSTEM", src: "https://lainagency.com/images/27594360_Cira-still.webp" },
  { title: "NH / IDENTITY", src: "https://lainagency.com/images/27119196_NH.webp" },
  { title: "NEURONEST / CAMPAIGN", src: "https://lainagency.com/images/26288457_NeuroNest-still.webp" },
  { title: "AERIUM / APP DESIGN", src: "https://lainagency.com/images/27017549_Aerium.webp" },
  { title: "VERION / WEBSITE", src: "https://lainagency.com/images/27782711_Verion-still.webp" },
  { title: "NIO / INTERFACE STUDY", src: "https://lainagency.com/images/26806967_NIO.webp" },
  { title: "LOIRE / BRAND & WEB", src: "https://lainagency.com/images/27673404_Loire.webp" },
] as const;

export const BRAND_ORBIT_REEL_SRC = "https://lainagency.com/media/lain-reel.mp4";

export const PRELOAD_BRAND_ORBIT_EVENT = "portfolio:preload-brand-orbit";
export const BRAND_ORBIT_READY_EVENT = "portfolio:brand-orbit-ready";

export type BrandOrbitPanel = {
  id: number;
  row: number;
  column: number;
  sourceIndex: number;
  title: string;
  src: string;
  angle: number;
  y: number;
};

export const BRAND_ORBIT_PANEL_COUNT = 100;
export const BRAND_ORBIT_ROWS = 10;
export const BRAND_ORBIT_COLUMNS = 10;
export const BRAND_ORBIT_REEL_PANEL = 44;
export const BRAND_ORBIT_PANELS: readonly BrandOrbitPanel[] = Array.from(
  { length: BRAND_ORBIT_PANEL_COUNT },
  (_, id) => {
    const row = Math.floor(id / BRAND_ORBIT_COLUMNS);
    const column = id % BRAND_ORBIT_COLUMNS;
    const sourceIndex = (row * 3 + column) % BRAND_ORBIT_SOURCES.length;
    const source = BRAND_ORBIT_SOURCES[sourceIndex];

    return {
      id,
      row,
      column,
      sourceIndex,
      title: source.title,
      src: source.src,
      angle: -180 + ((column + 0.5) / BRAND_ORBIT_COLUMNS) * 360,
      y: (BRAND_ORBIT_ROWS - 1) / 2 - row,
    };
  },
);
