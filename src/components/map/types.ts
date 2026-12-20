export type MapPoint = {
  id: string;
  lat: number;
  lon: number;
  name: string;
  kind: string;
  kindLabel: string;
  country?: string;
  elevation?: number | null;
  href?: string;
  articleTitle?: string;
  articleHref?: string;
  taxa?: { id: string; name: string }[];
  isDemo?: boolean;
};
export type MapLine = { id: string; name: string; coords: [number, number][]; href?: string };

export const KIND_COLORS: Record<string, string> = {
  TYPE_LOCALITY: "#a8863a",
  SAMPLING_SITE: "#2c5a39",
  RECORD: "#3c6a86",
  EXPEDITION: "#9b3326",
  STUDY_AREA: "#87683f",
};
