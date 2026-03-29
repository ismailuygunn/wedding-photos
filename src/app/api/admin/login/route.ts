import { NextRequest, NextResponse } from "next/server";
import { checkPassword, setAdminSession } from "@/lib/auth";

interface LoginBody {
  password?: string;
}

export async function POST(request: NextRequest): Promise<NextResponse> {
  try {
    const body = (await request.json()) as LoginBody;

    if (!body.password || typeof body.password !== "string") {
      return NextResponse.json(
        { error: "Şifre gerekli", code: "MISSING_PASSWORD" },
        { status: 400 }
      );
    }

    const isValid = checkPassword(body.password);

    if (!isValid) {
      return NextResponse.json(
        { error: "Yanlış şifre", code: "INVALID_PASSWORD" },
        { status: 401 }
      );
    }

    await setAdminSession();

    return NextResponse.json({ success: true });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Sunucu hatası";
    console.error("Admin login error:", message);
    return NextResponse.json(
      { error: "Giriş sırasında bir hata oluştu", code: "LOGIN_ERROR" },
      { status: 500 }
    );
  }
}
