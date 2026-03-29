import { NextRequest, NextResponse } from "next/server";
import { db, initDb } from "@/lib/db";
import { photos, uploadLogs } from "@/lib/schema";
import { uploadToR2 } from "@/lib/r2";
import { compressPhoto } from "@/lib/compress";
import { CATEGORIES, UPLOAD_LIMITS, COMPRESSION, CategoryId } from "@/constants/config";
import { v4 as uuidv4 } from "uuid";

interface UploadedPhoto {
  id: string;
  filename: string;
  category: string;
  compressedUrl: string;
  thumbnailUrl: string;
  width: number;
  height: number;
}

async function processFile(
  file: File,
  categoryId: CategoryId,
  uploaderName: string | null,
  ip: string,
  userAgent: string
): Promise<{ photo: UploadedPhoto } | { error: string }> {
  const fileId = uuidv4();

  if (!(UPLOAD_LIMITS.allowedTypes as readonly string[]).includes(file.type)) {
    return { error: `${file.name}: Desteklenmeyen dosya tipi (${file.type})` };
  }

  if (file.size > UPLOAD_LIMITS.maxFileSizeBytes) {
    return { error: `${file.name}: Dosya boyutu çok büyük` };
  }

  try {
    const buffer = Buffer.from(await file.arrayBuffer());
    const { compressed, thumbnail, width, height, originalSize, compressedSize } =
      await compressPhoto(buffer);

    const r2Key = `compressed/${categoryId}/${fileId}.jpg`;
    const thumbnailKey = `thumbnails/${categoryId}/${fileId}.jpg`;

    // Upload compressed + thumbnail to R2 in parallel
    await Promise.all([
      uploadToR2(r2Key, compressed),
      uploadToR2(thumbnailKey, thumbnail),
    ]);

    const r2Url = `/api/image?key=${encodeURIComponent(r2Key)}`;
    const thumbUrl = `/api/image?key=${encodeURIComponent(thumbnailKey)}`;
    const now = new Date().toISOString();

    // DB inserts in parallel
    await Promise.all([
      db.insert(photos).values({
        id: fileId,
        filename: file.name,
        category: categoryId,
        r2Key,
        r2Url,
        thumbnailKey,
        thumbnailUrl: thumbUrl,
        width,
        height,
        originalSize,
        compressedSize,
        uploaderName: uploaderName ?? null,
        uploaderIp: ip,
        userAgent,
        createdAt: now,
      }),
      db.insert(uploadLogs).values({
        id: uuidv4(),
        photoId: fileId,
        action: "upload",
        ipAddress: ip,
        userAgent,
        createdAt: now,
      }),
    ]);

    return {
      photo: {
        id: fileId,
        filename: file.name,
        category: categoryId,
        compressedUrl: r2Url,
        thumbnailUrl: thumbUrl,
        width,
        height,
      },
    };
  } catch (err) {
    const message = err instanceof Error ? err.message : "Bilinmeyen hata";
    return { error: `${file.name}: Yükleme hatası — ${message}` };
  }
}

export async function POST(request: NextRequest): Promise<NextResponse> {
  try {
    await initDb();

    const formData = await request.formData();
    const files = formData.getAll("files") as File[];
    const category = formData.get("category") as string | null;
    const uploaderName = formData.get("uploaderName") as string | null;

    if (!category || !CATEGORIES.some((c) => c.id === category)) {
      return NextResponse.json(
        { error: "Geçersiz kategori", code: "INVALID_CATEGORY" },
        { status: 400 }
      );
    }

    if (!files.length) {
      return NextResponse.json(
        { error: "Dosya seçilmedi", code: "NO_FILES" },
        { status: 400 }
      );
    }

    const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
    const userAgent = request.headers.get("user-agent") ?? "unknown";
    const categoryId = category as CategoryId;

    // Process files in parallel chunks
    const uploaded: UploadedPhoto[] = [];
    const errors: string[] = [];
    const concurrency = COMPRESSION.concurrentUploads;

    for (let i = 0; i < files.length; i += concurrency) {
      const chunk = files.slice(i, i + concurrency);
      const results = await Promise.all(
        chunk.map((file) => processFile(file, categoryId, uploaderName, ip, userAgent))
      );

      for (const result of results) {
        if ("photo" in result) {
          uploaded.push(result.photo);
        } else {
          errors.push(result.error);
        }
      }
    }

    return NextResponse.json({
      success: uploaded.length,
      failed: errors.length,
      photos: uploaded,
      errors: errors.length > 0 ? errors : undefined,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Sunucu hatası";
    console.error("Upload error:", message);
    return NextResponse.json(
      { error: "Yükleme sırasında bir hata oluştu", code: "UPLOAD_ERROR" },
      { status: 500 }
    );
  }
}
