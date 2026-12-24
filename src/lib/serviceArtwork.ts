export const SERVICE_ARTWORK_ORIGIN = "https://lainagency.com";

export type ServiceArtwork = {
  service: number;
  title: string;
  image: string;
  imageAlt: string;
};

export const SERVICE_ARTWORKS: readonly ServiceArtwork[] = [
  { service: 0, title: "Website visual 01", image: "/images/works/creagen-hayes-p-1080.webp", imageAlt: "Temporary website service reference image" },
  { service: 0, title: "Website visual 02", image: "/images/works/arcmail-p-1080.webp", imageAlt: "Temporary website service reference image" },
  { service: 1, title: "Brand visual 01", image: "/images/works/outverge-p-1080.webp", imageAlt: "Temporary branding service reference image" },
  { service: 1, title: "Brand visual 02", image: "/images/27569879_UN.webp", imageAlt: "Temporary brand collateral reference image" },
  { service: 2, title: "App visual 01", image: "/images/27005176_Aerium.webp", imageAlt: "Temporary app design service reference image" },
  { service: 2, title: "App visual 02", image: "/images/26427853_Omni.webp", imageAlt: "Temporary app design service reference image" },
  { service: 3, title: "Social visual 01", image: "/images/26421725_NeuroNest.webp", imageAlt: "Temporary social media service reference image" },
  { service: 3, title: "Social visual 02", image: "/images/27275535_Monolith.webp", imageAlt: "Temporary social media service reference image" },
  { service: 4, title: "Graphic visual 01", image: "/images/25690037_Archivr.webp", imageAlt: "Temporary graphic design service reference image" },
  { service: 4, title: "Graphic visual 02", image: "/images/27569879_UN.webp", imageAlt: "Temporary graphic design service reference image" },
];

export const HELIX_BRAND_VISUAL_2_PATH = SERVICE_ARTWORKS[3].image;
export const HELIX_BRAND_VISUAL_2_URL = `${SERVICE_ARTWORK_ORIGIN}${HELIX_BRAND_VISUAL_2_PATH}`;
