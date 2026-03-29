import { NextRequest, NextResponse } from "next/server";
import { verifyAdmin } from "@/lib/auth";
import { db, initDb } from "@/lib/db";
import { photos, uploadLogs } from "@/lib/schema";
import { desc, eq, count } from "drizzle-orm";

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

    const { searchParams } = new URL(request.url);
    const page = Math.max(1, parseInt(searchParams.get("page") ?? "1", 10));
    const limit = Math.min(200, Math.max(1, parseInt(searchParams.get("limit") ?? "50", 10)));
    const offset = (page - 1) * limit;

    const [logs, totalResult] = await Promise.all([
      db
        .select({
          id: uploadLogs.id,
          photoId: uploadLogs.photoId,
          action: uploadLogs.action,
          ipAddress: uploadLogs.ipAddress,
          userAgent: uploadLogs.userAgent,
          createdAt: uploadLogs.createdAt,
          photoFilename: photos.filename,
          photoCategory: photos.category,
          uploaderName: photos.uploaderName,
        })
        .from(uploadLogs)
        .leftJoin(photos, eq(uploadLogs.photoId, photos.id))
        .orderBy(desc(uploadLogs.createdAt))
        .limit(limit)
        .offset(offset),

      db.select({ total: count() }).from(uploadLogs),
    ]);

    const total = totalResult[0]?.total ?? 0;

    return NextResponse.json({
      logs,
      pagination: {
        total,
        page,
        limit,
        hasMore: offset + limit < total,
      },
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Sunucu hatası";
    console.error("Admin logs error:", message);
    return NextResponse.json(
      { error: "Loglar yüklenirken hata oluştu", code: "LOGS_ERROR" },
      { status: 500 }
    );
  }
}
