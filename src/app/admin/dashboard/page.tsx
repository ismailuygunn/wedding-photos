"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";

interface Stats {
  totalPhotos: number;
  totalOriginalSize: number;
  totalCompressedSize: number;
  todayUploads: number;
  categoryBreakdown: Record<string, number>;
}

interface LogEntry {
  id: string;
  createdAt: string;
  originalName: string;
  category: string;
  uploaderName: string | null;
  ip: string;
  originalSize: number;
  compressedSize: number;
}

const CATEGORY_COLORS: Record<string, string> = {
  aile: "#FF6B6B",
  dans: "#4ECDC4",
  "dis-cekim": "#FFE66D",
  salon: "#FF8A80",
  dostlar: "#6ED9D2",
};

const CATEGORY_LABELS: Record<string, string> = {
  aile: "👨‍👩‍👧‍👦 Aile",
  dans: "💃 Dans",
  "dis-cekim": "🌳 Dış Çekim",
  salon: "🏰 Düğün Salonu",
  dostlar: "🥂 Dostlar",
};

function formatBytes(bytes: number): string {
  if (bytes === 0) return "0 B";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleString("tr-TR", {
    day: "2-digit",
    month: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function savingsPercent(original: number, compressed: number): string {
  if (original === 0) return "0";
  return ((1 - compressed / original) * 100).toFixed(0);
}

export default function AdminDashboardPage() {
  const router = useRouter();
  const [stats, setStats] = useState<Stats | null>(null);
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchData = useCallback(async () => {
    try {
      const [statsRes, logsRes] = await Promise.all([
        fetch("/api/admin/stats"),
        fetch("/api/admin/logs"),
      ]);

      if (statsRes.status === 401 || logsRes.status === 401) {
        router.push("/admin");
        return;
      }

      if (statsRes.ok) {
        setStats(await statsRes.json());
      }
      if (logsRes.ok) {
        const data = await logsRes.json();
        setLogs(data.logs ?? []);
      }
    } catch {
      // Network error - stay on page
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  if (loading) {
    return (
      <main className="min-h-dvh flex items-center justify-center bg-light">
        <div className="text-dark-light font-semibold animate-pulse">
          Yükleniyor...
        </div>
      </main>
    );
  }

  const totalOriginal = stats?.totalOriginalSize ?? 0;
  const totalCompressed = stats?.totalCompressedSize ?? 0;
  const savedSpace = totalOriginal - totalCompressed;
  const breakdown = stats?.categoryBreakdown ?? {};
  const totalPhotos = stats?.totalPhotos ?? 0;
  const maxCategoryCount = Math.max(...Object.values(breakdown), 1);

  return (
    <main className="min-h-dvh bg-light">
      {/* Header */}
      <header className="sticky top-0 z-20 bg-light/80 backdrop-blur-md border-b border-dark/10 px-4 py-3">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="text-turquoise font-bold text-lg hover:opacity-70 transition-opacity"
              aria-label="Ana sayfaya don"
            >
              ←
            </Link>
            <h1 className="text-lg font-bold">
              📊 Admin Panel — Oğuzhan & Tuğçe Nur
            </h1>
          </div>
          <Link
            href="/admin"
            className="text-sm text-coral font-semibold hover:opacity-70 transition-opacity"
          >
            Cikis
          </Link>
        </div>
      </header>

      <div className="max-w-5xl mx-auto px-4 py-6 flex flex-col gap-6">
        {/* Stats Cards */}
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <StatCard
            emoji="📸"
            label="Toplam Fotoğraf"
            value={String(totalPhotos)}
            color="coral"
          />
          <StatCard
            emoji="💾"
            label="Toplam Boyut"
            value={formatBytes(totalOriginal)}
            color="turquoise"
          />
          <StatCard
            emoji="✂️"
            label="Tasarruf"
            value={formatBytes(savedSpace)}
            color="yellow"
          />
          <StatCard
            emoji="📅"
            label="Bugün"
            value={String(stats?.todayUploads ?? 0)}
            color="pink"
          />
        </section>

        {/* Category Breakdown */}
        {Object.keys(breakdown).length > 0 && (
          <section className="bg-white rounded-2xl shadow-md p-5">
            <h2 className="text-lg font-bold mb-4">Kategori Dagilimi</h2>
            <div className="flex flex-col gap-3">
              {Object.entries(breakdown).map(([cat, count]) => (
                <div key={cat} className="flex items-center gap-3">
                  <span className="w-32 text-sm font-semibold shrink-0">
                    {CATEGORY_LABELS[cat] ?? cat}
                  </span>
                  <div className="flex-1 h-7 bg-dark/5 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{
                        width: `${(count / maxCategoryCount) * 100}%`,
                        backgroundColor: CATEGORY_COLORS[cat] ?? "#4ECDC4",
                      }}
                    />
                  </div>
                  <span className="text-sm font-bold text-dark-light w-10 text-right">
                    {count}
                  </span>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Recent Uploads Table */}
        <section className="bg-white rounded-2xl shadow-md overflow-hidden">
          <div className="px-5 py-4 border-b border-dark/5">
            <h2 className="text-lg font-bold">Son Yüklemeler</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-dark/5 text-left text-dark-light">
                  <th className="px-4 py-3 font-semibold">Zaman</th>
                  <th className="px-4 py-3 font-semibold">Dosya</th>
                  <th className="px-4 py-3 font-semibold">Kategori</th>
                  <th className="px-4 py-3 font-semibold">Yükleyen</th>
                  <th className="px-4 py-3 font-semibold">IP</th>
                  <th className="px-4 py-3 font-semibold text-right">Orijinal</th>
                  <th className="px-4 py-3 font-semibold text-right">Sıkıştırılmış</th>
                  <th className="px-4 py-3 font-semibold text-right">Tasarruf%</th>
                </tr>
              </thead>
              <tbody>
                {logs.length === 0 ? (
                  <tr>
                    <td
                      colSpan={8}
                      className="px-4 py-8 text-center text-dark-light"
                    >
                      Henüz yükleme yok
                    </td>
                  </tr>
                ) : (
                  logs.map((log) => (
                    <tr
                      key={log.id}
                      className="border-b border-dark/5 last:border-0 hover:bg-light transition-colors"
                    >
                      <td className="px-4 py-3 whitespace-nowrap">
                        {formatDate(log.createdAt)}
                      </td>
                      <td className="px-4 py-3 max-w-[150px] truncate">
                        {log.originalName}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className="inline-block rounded-full px-2 py-0.5 text-xs font-bold text-white"
                          style={{
                            backgroundColor:
                              CATEGORY_COLORS[log.category] ?? "#4ECDC4",
                          }}
                        >
                          {CATEGORY_LABELS[log.category] ?? log.category}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        {log.uploaderName ?? (
                          <span className="text-dark-light/50">Anonim</span>
                        )}
                      </td>
                      <td className="px-4 py-3 font-mono text-xs text-dark-light">
                        {log.ip}
                      </td>
                      <td className="px-4 py-3 text-right font-mono">
                        {formatBytes(log.originalSize)}
                      </td>
                      <td className="px-4 py-3 text-right font-mono">
                        {formatBytes(log.compressedSize)}
                      </td>
                      <td className="px-4 py-3 text-right font-bold text-turquoise">
                        %{savingsPercent(log.originalSize, log.compressedSize)}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </main>
  );
}

function StatCard({
  emoji,
  label,
  value,
  color,
}: {
  emoji: string;
  label: string;
  value: string;
  color: "coral" | "turquoise" | "yellow" | "pink";
}) {
  const bgMap = {
    coral: "bg-coral/10 border-coral/20",
    turquoise: "bg-turquoise/10 border-turquoise/20",
    yellow: "bg-yellow/10 border-yellow-dark/20",
    pink: "bg-pink/10 border-pink/20",
  } as const;

  return (
    <div
      className={`rounded-2xl border-2 p-4 ${bgMap[color]} flex flex-col items-center gap-1 text-center`}
    >
      <span className="text-2xl" aria-hidden="true">
        {emoji}
      </span>
      <span className="text-2xl font-black text-dark">{value}</span>
      <span className="text-xs font-semibold text-dark-light">{label}</span>
    </div>
  );
}
