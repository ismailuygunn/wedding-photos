import { NextRequest, NextResponse } from "next/server";
import { verifyAdmin } from "@/lib/auth";
import { db, initDb } from "@/lib/db";
import { photos } from "@/lib/schema";
import { count, sum, sql } from "drizzle-orm";

export async function GET(request: NextRequest): Promise<NextResponse> {
  try {
    const isAdmin = await verifyAdmin();
    if (!isAdmin) {
      return NextResponse.json(
        { error: "Yetkisiz erişim", code: "UNAUTHORIZED" },
        { status: 401 }
      );
    }

    await initDb();

    const [totals, categoryStats, recentUploads] = await Promise.all([
      db
        .select({
          totalPhotos: count(),
          totalOriginalSize: sum(photos.originalSize),
          totalCompressedSize: sum(photos.compressedSize),
        })
        .from(photos),

      db
        .select({
          category: photos.category,
          count: count(),
        })
        .from(photos)
        .groupBy(photos.category),

      db
        .select({ count: count() })
        .from(photos)
        .where(sql`${photos.createdAt} > datetime('now', '-24 hours')`),
    ]);

    const stats = totals[0] ?? { totalPhotos: 0, totalOriginalSize: "0", totalCompressedSize: "0" };
    const originalBytes = parseInt(String(stats.totalOriginalSize ?? "0"), 10);
    const compressedBytes = parseInt(String(stats.totalCompressedSize ?? "0"), 10);

    return NextResponse.json({
      totalPhotos: stats.totalPhotos,
      totalOriginalSize: originalBytes,
      totalCompressedSize: compressedBytes,
      savedBytes: originalBytes - compressedBytes,
      compressionRatio: originalBytes > 0 ? ((1 - compressedBytes / originalBytes) * 100).toFixed(1) : "0",
      byCategory: categoryStats,
      last24hUploads: recentUploads[0]?.count ?? 0,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Sunucu hatası";
    console.error("Admin stats error:", message);
    return NextResponse.json(
      { error: "İstatistikler yüklenirken hata oluştu", code: "STATS_ERROR" },
      { status: 500 }
    );
  }
}
