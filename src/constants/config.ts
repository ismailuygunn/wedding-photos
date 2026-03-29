export const WEDDING = {
  groomName: "Oğuzhan",
  brideName: "Tuğçe Nur",
  couple: "Oğuzhan & Tuğçe Nur",
  hashtag: "#OğuzhanTuğçeNur",
} as const;

export const CATEGORIES = [
  { id: "aile", label: "Aile", emoji: "👨‍👩‍👧‍👦" },
  { id: "dans", label: "Dans", emoji: "💃" },
  { id: "dis-cekim", label: "Dış Çekim", emoji: "🌳" },
  { id: "dugun-salonu", label: "Düğün Salonu", emoji: "🏰" },
  { id: "dostlar", label: "Dostlar", emoji: "🥂" },
] as const;

export type CategoryId = (typeof CATEGORIES)[number]["id"];

export const COLORS = {
  coral: "#FF6B6B",
  turquoise: "#4ECDC4",
  yellow: "#FFE66D",
  dark: "#2C3E50",
  light: "#FFF8F0",
  pink: "#FF8A80",
} as const;

export const UPLOAD_LIMITS = {
  maxFiles: 10,
  maxFileSizeMB: 10,
  maxFileSizeBytes: 10 * 1024 * 1024,
  allowedTypes: ["image/jpeg", "image/png", "image/heic", "image/webp"],
} as const;

export const COMPRESSION = {
  maxDimension: 2400,
  quality: 85,
  thumbnailSize: 400,
  thumbnailQuality: 65,
  concurrentUploads: 3,
} as const;
