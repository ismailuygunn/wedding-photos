import { NextRequest, NextResponse } from "next/server";
import QRCode from "qrcode";

export async function GET(request: NextRequest): Promise<NextResponse> {
  try {
    const { searchParams } = new URL(request.url);
    const type = searchParams.get("type");

    if (type !== "upload" && type !== "gallery") {
      return NextResponse.json(
        { error: "Geçersiz QR tipi. 'upload' veya 'gallery' olmalı", code: "INVALID_TYPE" },
        { status: 400 }
      );
    }

    const baseUrl = process.env.NEXT_PUBLIC_APP_URL;
    if (!baseUrl) {
      return NextResponse.json(
        { error: "Uygulama URL'si yapılandırılmamış", code: "CONFIG_ERROR" },
        { status: 500 }
      );
    }

    const path = type === "upload" ? "/upload" : "/gallery";
    const url = `${baseUrl}${path}`;

    const svg = await QRCode.toString(url, {
      type: "svg",
      margin: 2,
      width: 300,
      color: {
        dark: "#000000",
        light: "#ffffff",
      },
    });

    return new NextResponse(svg, {
      status: 200,
      headers: {
        "Content-Type": "image/svg+xml",
        "Cache-Control": "public, max-age=3600",
      },
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Sunucu hatası";
    console.error("QR generation error:", message);
    return NextResponse.json(
      { error: "QR kod oluşturulurken hata oluştu", code: "QR_ERROR" },
      { status: 500 }
    );
  }
}
