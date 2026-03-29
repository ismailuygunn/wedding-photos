import { NextRequest, NextResponse } from "next/server";
import { db, initDb } from "@/lib/db";
import { photos } from "@/lib/schema";
import { eq, desc, count } from "drizzle-orm";

export async function GET(request: NextRequest): Promise<NextResponse> {
  try {
    await initDb();

    const { searchParams } = new URL(request.url);
    const category = searchParams.get("category");
    const page = Math.max(1, parseInt(searchParams.get("page") ?? "1", 10));
    const limit = Math.min(100, Math.max(1, parseInt(searchParams.get("limit") ?? "20", 10)));
    const offset = (page - 1) * limit;

    const conditions = category ? eq(photos.category, category) : undefined;

    const [photoRows, totalResult] = await Promise.all([
      conditions
        ? db
            .select()
            .from(photos)
            .where(conditions)
            .orderBy(desc(photos.createdAt))
            .limit(limit)
            .offset(offset)
        : db
            .select()
            .from(photos)
            .orderBy(desc(photos.createdAt))
            .limit(limit)
            .offset(offset),
      conditions
        ? db.select({ total: count() }).from(photos).where(conditions)
        : db.select({ total: count() }).from(photos),
    ]);

    const total = totalResult[0]?.total ?? 0;

    const photosWithProxyUrls = photoRows.map((p) => ({
      ...p,
      r2Url: `/api/image?key=${encodeURIComponent(p.r2Key)}`,
      thumbnailUrl: `/api/image?key=${encodeURIComponent(p.thumbnailKey ?? p.r2Key)}`,
    }));

    return NextResponse.json({
      photos: photosWithProxyUrls,
      pagination: {
        total,
        page,
        limit,
        hasMore: offset + limit < total,
      },
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Sunucu hatası";
    console.error("Photos fetch error:", message);
    return NextResponse.json(
      { error: "Fotoğraflar yüklenirken hata oluştu", code: "FETCH_ERROR" },
      { status: 500 }
    );
  }
}
