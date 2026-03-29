"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";

const CATEGORIES = [
  { id: "all", label: "Tümü", emoji: "✨" },
  { id: "aile", label: "Aile", emoji: "👨‍👩‍👧‍👦" },
  { id: "dans", label: "Dans", emoji: "💃" },
  { id: "dis-cekim", label: "Dış Çekim", emoji: "🌳" },
  { id: "dugun-salonu", label: "Düğün Salonu", emoji: "🏰" },
  { id: "dostlar", label: "Dostlar", emoji: "🥂" },
] as const;

interface Photo {
  id: string;
  thumbnailUrl: string;
  r2Url: string;
  category: string;
  uploaderName: string | null;
  createdAt: string;
  width: number | null;
  height: number | null;
}

interface PhotosResponse {
  photos: Photo[];
  total: number;
  hasMore: boolean;
}

function getCategoryDisplay(categoryId: string): { label: string; emoji: string } {
  const found = CATEGORIES.find((c) => c.id === categoryId);
  if (found) return found;
  return { label: categoryId, emoji: "📷" };
}

function formatRelativeTime(dateStr: string): string {
  const date = new Date(dateStr);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMin = Math.floor(diffMs / 60_000);

  if (diffMin < 1) return "Az once";
  if (diffMin < 60) return `${diffMin} dk once`;

  const diffHours = Math.floor(diffMin / 60);
  if (diffHours < 24) return `${diffHours} saat once`;

  const diffDays = Math.floor(diffHours / 24);
  if (diffDays < 7) return `${diffDays} gun once`;

  return date.toLocaleDateString("tr-TR", {
    day: "numeric",
    month: "short",
  });
}

export default function GalleryPage() {
  const [activeCategory, setActiveCategory] = useState("all");
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [total, setTotal] = useState(0);
  const [hasMore, setHasMore] = useState(false);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [selectedPhoto, setSelectedPhoto] = useState<Photo | null>(null);

  const fetchPhotos = useCallback(
    async (pageNum: number, append: boolean) => {
      if (append) {
        setLoadingMore(true);
      } else {
        setLoading(true);
      }

      try {
        const params = new URLSearchParams({
          page: String(pageNum),
          limit: "20",
        });
        if (activeCategory !== "all") {
          params.set("category", activeCategory);
        }

        const res = await fetch(`/api/photos?${params}`);
        if (!res.ok) throw new Error("Yüklenemedi");

        const data: PhotosResponse = await res.json();

        if (append) {
          setPhotos((prev) => [...prev, ...data.photos]);
        } else {
          setPhotos(data.photos);
        }
        setTotal(data.total);
        setHasMore(data.hasMore);
      } catch {
        // Silently handle - empty state will show
      } finally {
        setLoading(false);
        setLoadingMore(false);
      }
    },
    [activeCategory]
  );

  useEffect(() => {
    setPage(1);
    fetchPhotos(1, false);
  }, [fetchPhotos]);

  const loadMore = useCallback(() => {
    const nextPage = page + 1;
    setPage(nextPage);
    fetchPhotos(nextPage, true);
  }, [page, fetchPhotos]);

  return (
    <main className="min-h-dvh flex flex-col bg-light">
      {/* Header */}
      <header className="sticky top-0 z-20 bg-light/80 backdrop-blur-md border-b border-turquoise/10 px-4 py-3">
        <div className="max-w-4xl mx-auto flex items-center gap-3">
          <Link
            href="/"
            className="text-turquoise font-bold text-lg hover:opacity-70 transition-opacity"
            aria-label="Ana sayfaya don"
          >
            ←
          </Link>
          <h1 className="text-xl font-bold flex items-center gap-2">
            🖼️ Fotoğraf Galerisi
            {total > 0 && (
              <span className="text-xs bg-turquoise text-white rounded-full px-2.5 py-0.5 font-bold">
                {total}
              </span>
            )}
          </h1>
        </div>
      </header>

      {/* Welcome Banner */}
      <div className="max-w-4xl mx-auto px-4 pt-4">
        <div className="text-center bg-gradient-to-r from-turquoise/5 via-yellow/5 to-coral/5 rounded-2xl p-4 border border-turquoise/10">
          <p className="text-sm font-bold text-dark/70">
            ✨ <span className="text-turquoise">Oğuzhan</span> &{" "}
            <span className="text-coral">Tuğçe Nur</span> düğün albümü ✨
          </p>
          <p className="text-xs text-dark/40 mt-0.5">
            Misafirlerin gözünden en güzel anlar — 05 Nisan 2026
          </p>
        </div>
      </div>

      {/* Category Filter */}
      <div className="sticky top-[53px] z-10 bg-light/80 backdrop-blur-md border-b border-dark/5 px-4 py-2">
        <div className="max-w-4xl mx-auto flex gap-2 overflow-x-auto pb-1 scrollbar-none">
          {CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setActiveCategory(cat.id)}
              className={`flex-shrink-0 flex items-center gap-1.5 rounded-full px-3.5 py-2 text-sm font-bold transition-all active:scale-95 ${
                activeCategory === cat.id
                  ? "bg-gradient-turquoise text-white shadow-md"
                  : "bg-white text-dark border border-dark/10 hover:border-turquoise/40"
              }`}
            >
              <span aria-hidden="true">{cat.emoji}</span>
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 max-w-4xl mx-auto w-full px-4 py-4">
        {loading ? (
          /* Loading skeleton */
          <div className="columns-2 sm:columns-3 lg:columns-4 gap-3 space-y-3">
            {Array.from({ length: 8 }).map((_, i) => (
              <div
                key={i}
                className="break-inside-avoid rounded-2xl bg-dark/5 animate-pulse"
                style={{ height: 150 + Math.random() * 120 }}
              />
            ))}
          </div>
        ) : photos.length === 0 ? (
          /* Empty State */
          <div className="flex flex-col items-center justify-center gap-4 py-20 text-center">
            <div className="text-6xl">📷</div>
            <h2 className="text-xl font-bold text-dark">
              Henüz fotoğraf yok
            </h2>
            <p className="text-dark-light font-medium">
              İlk yükleyen sen ol!
            </p>
            <Link
              href="/upload"
              className="rounded-2xl bg-gradient-coral px-6 py-3 text-white font-bold shadow-md hover:shadow-lg transition-all active:scale-95"
            >
              Fotoğraf Yükle 📸
            </Link>
          </div>
        ) : (
          <>
            {/* Photo Grid (Masonry) */}
            <div className="columns-2 sm:columns-3 lg:columns-4 gap-3 space-y-3">
              {photos.map((photo) => (
                <button
                  key={photo.id}
                  type="button"
                  onClick={() => setSelectedPhoto(photo)}
                  className="break-inside-avoid block w-full rounded-2xl overflow-hidden shadow-md hover:shadow-xl transition-all hover:scale-[1.02] active:scale-[0.98] focus:outline-none focus:ring-2 focus:ring-turquoise/50"
                >
                  <img
                    src={photo.thumbnailUrl}
                    alt={`Düğün fotoğrafı - ${getCategoryDisplay(photo.category).label}`}
                    className="w-full h-auto object-cover"
                    loading="lazy"
                    decoding="async"
                    width={photo.width ?? 400}
                    height={photo.height ?? 400}
                  />
                </button>
              ))}
            </div>

            {/* Load More */}
            {hasMore && (
              <div className="flex justify-center py-8">
                <button
                  type="button"
                  onClick={loadMore}
                  disabled={loadingMore}
                  className="rounded-2xl bg-white border-2 border-turquoise/30 px-6 py-3 text-turquoise font-bold hover:bg-turquoise/5 transition-all active:scale-95 disabled:opacity-50"
                >
                  {loadingMore ? "Yükleniyor..." : "Daha Fazla Göster"}
                </button>
              </div>
            )}
          </>
        )}
      </div>

      {/* Upload CTA */}
      <div className="sticky bottom-0 p-4 bg-light/80 backdrop-blur-md border-t border-dark/5">
        <div className="max-w-4xl mx-auto">
          <Link
            href="/upload"
            className="block w-full rounded-2xl bg-gradient-coral px-6 py-3.5 text-white text-center font-bold shadow-md hover:shadow-lg transition-all active:scale-[0.98]"
          >
            Daha Fazla Yükle 📸
          </Link>
        </div>
      </div>

      {/* Full-Screen Modal */}
      {selectedPhoto && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4"
          onClick={() => setSelectedPhoto(null)}
          role="dialog"
          aria-modal="true"
          aria-label="Fotoğraf önizleme"
        >
          <div
            className="relative max-w-3xl max-h-[90dvh] w-full flex flex-col items-center"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Close button */}
            <button
              type="button"
              onClick={() => setSelectedPhoto(null)}
              className="absolute -top-2 -right-2 z-10 w-10 h-10 rounded-full bg-white text-dark flex items-center justify-center text-xl font-bold shadow-lg hover:bg-coral hover:text-white transition-colors"
              aria-label="Kapat"
            >
              ×
            </button>

            {/* Image */}
            <img
              src={selectedPhoto.r2Url}
              alt="Düğün fotoğrafı tam boyut"
              className="max-h-[80dvh] w-auto rounded-2xl shadow-2xl object-contain"
            />

            {/* Info bar */}
            <div className="mt-3 flex items-center gap-3 bg-white/10 backdrop-blur-sm rounded-full px-4 py-2 text-white text-sm">
              <span className="bg-turquoise/90 rounded-full px-2.5 py-0.5 font-bold text-xs">
                {getCategoryDisplay(selectedPhoto.category).emoji}{" "}
                {getCategoryDisplay(selectedPhoto.category).label}
              </span>
              {selectedPhoto.uploaderName && (
                <span className="font-medium">
                  {selectedPhoto.uploaderName}
                </span>
              )}
              <span className="opacity-70">
                {formatRelativeTime(selectedPhoto.createdAt)}
              </span>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
