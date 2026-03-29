import { NextRequest, NextResponse } from "next/server";
import { getFromR2 } from "@/lib/r2";
import crypto from "crypto";

export async function GET(request: NextRequest): Promise<NextResponse> {
  const key = request.nextUrl.searchParams.get("key");

  if (!key) {
    return NextResponse.json({ error: "key parametresi gerekli" }, { status: 400 });
  }

  // Check If-None-Match for ETag caching
  const ifNoneMatch = request.headers.get("if-none-match");
  const etag = `"${crypto.createHash("md5").update(key).digest("hex")}"`;

  if (ifNoneMatch === etag) {
    return new NextResponse(null, { status: 304 });
  }

  const buffer = await getFromR2(key);

  if (!buffer) {
    return NextResponse.json({ error: "Görsel bulunamadı" }, { status: 404 });
  }

  return new NextResponse(new Uint8Array(buffer), {
    headers: {
      "Content-Type": "image/jpeg",
      "Cache-Control": "public, max-age=31536000, immutable",
      "ETag": etag,
      "Content-Length": buffer.length.toString(),
    },
  });
}
