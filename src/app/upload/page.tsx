"use client";

import Link from "next/link";
import { useCallback, useRef, useState } from "react";

const CATEGORIES = [
  { id: "aile", label: "Aile", emoji: "👨‍👩‍👧‍👦" },
  { id: "dans", label: "Dans", emoji: "💃" },
  { id: "dis-cekim", label: "Dış Çekim", emoji: "🌳" },
  { id: "dugun-salonu", label: "Düğün Salonu", emoji: "🏰" },
  { id: "dostlar", label: "Dostlar", emoji: "🥂" },
] as const;

type Category = (typeof CATEGORIES)[number]["id"];

interface FilePreview {
  file: File;
  url: string;
  id: string;
}

type UploadStatus = "idle" | "uploading" | "success" | "error";

const CONFETTI_PIECES = Array.from({ length: 30 }, (_, i) => ({
  id: i,
  left: Math.random() * 100,
  delay: Math.random() * 2,
  duration: Math.random() * 2 + 2,
  color: ["#FF6B6B", "#4ECDC4", "#FFE66D", "#FF8A80", "#6ED9D2"][i % 5],
  size: Math.random() * 8 + 4,
}));

export default function UploadPage() {
  const [category, setCategory] = useState<Category | null>(null);
  const [name, setName] = useState("");
  const [files, setFiles] = useState<FilePreview[]>([]);
  const [status, setStatus] = useState<UploadStatus>("idle");
  const [progress, setProgress] = useState(0);
  const [uploadedCount, setUploadedCount] = useState(0);
  const [errorMessage, setErrorMessage] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const selected = e.target.files;
      if (!selected) return;

      const newFiles: FilePreview[] = [];
      const maxFiles = 10 - files.length;

      for (let i = 0; i < Math.min(selected.length, maxFiles); i++) {
        const file = selected[i];
        newFiles.push({
          file,
          url: URL.createObjectURL(file),
          id: `${Date.now()}-${i}`,
        });
      }

      setFiles((prev) => [...prev, ...newFiles]);

      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    },
    [files.length]
  );

  const removeFile = useCallback((id: string) => {
    setFiles((prev) => {
      const file = prev.find((f) => f.id === id);
      if (file) URL.revokeObjectURL(file.url);
      return prev.filter((f) => f.id !== id);
    });
  }, []);

  const handleUpload = useCallback(async () => {
    if (!category || files.length === 0) return;

    setStatus("uploading");
    setProgress(0);
    setErrorMessage("");

    try {
      // Send ALL files in a single request (backend processes in parallel)
      const formData = new FormData();
      for (const filePreview of files) {
        formData.append("files", filePreview.file);
      }
      formData.append("category", category);
      if (name.trim()) {
        formData.append("uploaderName", name.trim());
      }

      setProgress(20); // Show immediate progress

      const response = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });

      setProgress(80);

      if (!response.ok) {
        const data = await response.json().catch(() => null);
        throw new Error(
          data?.error ?? `Yükleme hatası (${response.status})`
        );
      }

      const result = await response.json();
      setProgress(100);
      setUploadedCount(result.success ?? files.length);
      setStatus("success");
      setFiles([]);
      setCategory(null);
    } catch (err) {
      setStatus("error");
      setErrorMessage(
        err instanceof Error ? err.message : "Bilinmeyen bir hata oluştu"
      );
    }
  }, [category, files, name]);

  const resetForm = useCallback(() => {
    setStatus("idle");
    setProgress(0);
    setUploadedCount(0);
    setErrorMessage("");
  }, []);

  const canUpload = category !== null && files.length > 0;

  // --- Success State ---
  if (status === "success") {
    return (
      <main className="relative min-h-dvh flex flex-col items-center justify-center px-4 py-8 overflow-hidden">
        {/* Confetti */}
        <div
          className="pointer-events-none fixed inset-0 overflow-hidden"
          aria-hidden="true"
        >
          {CONFETTI_PIECES.map((piece) => (
            <div
              key={piece.id}
              className="absolute rounded-sm animate-confetti"
              style={{
                width: piece.size,
                height: piece.size * 1.5,
                left: `${piece.left}%`,
                top: -20,
                backgroundColor: piece.color,
                animationDelay: `${piece.delay}s`,
                animationDuration: `${piece.duration}s`,
              }}
            />
          ))}
        </div>

        <div className="relative z-10 flex flex-col items-center gap-6 text-center animate-bounce-in">
          <div className="text-7xl">🎉</div>
          <h1 className="text-3xl font-black text-gradient-coral-turquoise">
            Harika!
          </h1>
          <p className="text-lg font-semibold text-dark">
            {uploadedCount} fotoğraf yüklendi!
          </p>
          <div className="flex flex-col sm:flex-row gap-3 w-full max-w-xs">
            <button
              type="button"
              onClick={resetForm}
              className="flex-1 rounded-2xl bg-gradient-coral px-6 py-3 text-white font-bold shadow-md hover:shadow-lg transition-all active:scale-95"
            >
              Daha Fazla Yükle 📸
            </button>
            <Link
              href="/gallery"
              className="flex-1 rounded-2xl bg-gradient-turquoise px-6 py-3 text-white font-bold shadow-md hover:shadow-lg transition-all active:scale-95 text-center"
            >
              Galeriyi Gör 🖼️
            </Link>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-dvh flex flex-col bg-light">
      {/* Header */}
      <header className="sticky top-0 z-20 bg-light/80 backdrop-blur-md border-b border-coral/10 px-4 py-3">
        <div className="max-w-lg mx-auto flex items-center gap-3">
          <Link
            href="/"
            className="text-coral font-bold text-lg hover:opacity-70 transition-opacity"
            aria-label="Ana sayfaya don"
          >
            ←
          </Link>
          <h1 className="text-xl font-bold">📸 Fotoğraf Paylaş</h1>
        </div>
      </header>

      <div className="flex-1 max-w-lg mx-auto w-full px-4 py-6 flex flex-col gap-6">
        {/* Welcome Message */}
        <div className="text-center bg-gradient-to-r from-coral/5 via-turquoise/5 to-yellow/10 rounded-3xl p-5 border border-coral/10">
          <p className="text-2xl mb-1">🎉🥂✨</p>
          <h2 className="text-lg font-extrabold text-dark">
            Hoş geldin düğünümüze!
          </h2>
          <p className="text-sm text-dark/60 mt-1 leading-relaxed">
            Bu gece <span className="font-bold text-coral">Oğuzhan</span> &{" "}
            <span className="font-bold text-turquoise">Tuğçe Nur</span> evleniyor!
            <br />
            En güzel anları yakala, bize hediye et 📸
          </p>
        </div>

        {/* Category Picker */}
        <section>
          <label className="block text-sm font-bold text-dark-light mb-2">
            Kategori Seç <span className="text-coral">*</span>
          </label>
          <div className="flex gap-2 overflow-x-auto pb-2 -mx-1 px-1 scrollbar-none">
            {CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setCategory(cat.id)}
                className={`flex-shrink-0 flex items-center gap-1.5 rounded-full px-4 py-2.5 text-sm font-bold transition-all active:scale-95 ${
                  category === cat.id
                    ? "bg-gradient-coral text-white shadow-md scale-105"
                    : "bg-white text-dark border-2 border-dark/10 hover:border-coral/40"
                }`}
              >
                <span aria-hidden="true">{cat.emoji}</span>
                {cat.label}
              </button>
            ))}
          </div>
        </section>

        {/* Name Input */}
        <section>
          <label
            htmlFor="uploader-name"
            className="block text-sm font-bold text-dark-light mb-2"
          >
            Adınız
          </label>
          <input
            id="uploader-name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Adınız (isteğe bağlı)"
            maxLength={50}
            className="w-full rounded-2xl border-2 border-dark/10 bg-white px-4 py-3 text-dark placeholder:text-dark-light/50 focus:border-coral focus:outline-none focus:ring-2 focus:ring-coral/20 transition-all"
          />
        </section>

        {/* File Input */}
        <section>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/heic,image/webp"
            multiple
            onChange={handleFileSelect}
            className="hidden"
            id="file-input"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={files.length >= 10}
            className="w-full rounded-2xl bg-gradient-coral px-6 py-4 text-white text-lg font-bold shadow-md hover:shadow-lg transition-all active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {files.length >= 10
              ? "Maksimum 10 fotoğraf"
              : "Fotoğraf Seç 📷"}
          </button>
          {files.length > 0 && (
            <p className="text-sm text-dark-light mt-2 text-center">
              {files.length}/10 fotoğraf seçildi
            </p>
          )}
        </section>

        {/* File Previews */}
        {files.length > 0 && (
          <section className="grid grid-cols-3 gap-2">
            {files.map((fp) => (
              <div key={fp.id} className="relative aspect-square group">
                <img
                  src={fp.url}
                  alt="Seçilen fotoğraf önizlemesi"
                  className="w-full h-full object-cover rounded-xl"
                />
                <button
                  type="button"
                  onClick={() => removeFile(fp.id)}
                  className="absolute top-1 right-1 w-7 h-7 rounded-full bg-coral text-white flex items-center justify-center text-sm font-bold shadow-md opacity-80 group-hover:opacity-100 transition-opacity"
                  aria-label="Fotoğrafı kaldır"
                >
                  ×
                </button>
              </div>
            ))}
          </section>
        )}

        {/* Error Message */}
        {status === "error" && (
          <div
            className="rounded-2xl bg-coral/10 border-2 border-coral/30 px-4 py-3 text-coral font-semibold text-sm"
            role="alert"
          >
            {errorMessage}
          </div>
        )}

        {/* Upload Button */}
        {status === "uploading" ? (
          <div className="flex flex-col items-center gap-3">
            <div className="w-full h-3 bg-dark/10 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-turquoise rounded-full transition-all duration-300"
                style={{ width: `${progress}%` }}
              />
            </div>
            <p className="text-sm font-bold text-turquoise">
              Yükleniyor... %{progress}
            </p>
          </div>
        ) : (
          <button
            type="button"
            onClick={handleUpload}
            disabled={!canUpload}
            className="w-full rounded-2xl bg-gradient-turquoise px-6 py-4 text-white text-lg font-bold shadow-md hover:shadow-lg transition-all active:scale-[0.98] disabled:opacity-40 disabled:cursor-not-allowed"
          >
            Yükle! 🚀
          </button>
        )}
      </div>
    </main>
  );
}
