import Link from "next/link";

const CONFETTI_DOTS = Array.from({ length: 10 }, (_, i) => ({
  id: i,
  size: Math.random() * 12 + 6,
  left: Math.random() * 100,
  top: Math.random() * 100,
  delay: Math.random() * 4,
  duration: Math.random() * 3 + 3,
  color: ["#FF6B6B", "#4ECDC4", "#FFE66D", "#FF8A80", "#6ED9D2"][i % 5],
}));

export default function HomePage() {
  return (
    <main className="relative min-h-dvh flex flex-col items-center justify-center px-4 py-8 overflow-hidden">
      {/* Confetti background dots */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden" aria-hidden="true">
        {CONFETTI_DOTS.map((dot) => (
          <div
            key={dot.id}
            className="absolute rounded-full animate-float"
            style={{
              width: dot.size,
              height: dot.size,
              left: `${dot.left}%`,
              top: `${dot.top}%`,
              backgroundColor: dot.color,
              animationDelay: `${dot.delay}s`,
              animationDuration: `${dot.duration}s`,
              opacity: 0.4,
            }}
          />
        ))}
      </div>

      {/* Content */}
      <div className="relative z-10 flex flex-col items-center gap-8 max-w-lg w-full">
        {/* Emoji decorations */}
        <div className="text-4xl tracking-widest select-none" aria-hidden="true">
          💍 🎊 💕
        </div>

        {/* Title */}
        <div className="text-center">
          <h1 className="text-gradient-coral-turquoise text-5xl sm:text-6xl font-black leading-tight tracking-tight">
            Oğuzhan
            <br />
            <span className="text-3xl sm:text-4xl font-bold">&</span>
            <br />
            Tuğçe Nur
          </h1>
          <p className="mt-4 text-dark-light text-lg font-semibold">
            Düğün Fotoğrafları
          </p>
        </div>

        {/* QR Code Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 w-full">
          {/* Upload Card */}
          <Link
            href="/upload"
            className="group block rounded-3xl bg-gradient-coral p-6 text-white shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-[1.02] active:scale-[0.98]"
          >
            <div className="flex flex-col items-center gap-4">
              <span className="text-4xl" aria-hidden="true">📸</span>
              <h2 className="text-xl font-bold">Fotoğraf Yükle</h2>
              <div className="bg-white rounded-2xl p-2 shadow-inner">
                <img
                  src="/api/qr?type=upload"
                  alt="Fotoğraf yükleme sayfası QR kodu"
                  width={160}
                  height={160}
                  className="rounded-xl"
                />
              </div>
              <p className="text-sm opacity-90 font-medium">
                QR kodu okut veya dokun
              </p>
            </div>
          </Link>

          {/* Gallery Card */}
          <Link
            href="/gallery"
            className="group block rounded-3xl bg-gradient-turquoise p-6 text-white shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-[1.02] active:scale-[0.98]"
          >
            <div className="flex flex-col items-center gap-4">
              <span className="text-4xl" aria-hidden="true">🖼️</span>
              <h2 className="text-xl font-bold">Galeriyi Gör</h2>
              <div className="bg-white rounded-2xl p-2 shadow-inner">
                <img
                  src="/api/qr?type=gallery"
                  alt="Galeri sayfasi QR kodu"
                  width={160}
                  height={160}
                  className="rounded-xl"
                />
              </div>
              <p className="text-sm opacity-90 font-medium">
                QR kodu okut veya dokun
              </p>
            </div>
          </Link>
        </div>

        {/* Footer */}
        <p className="text-center text-dark-light font-semibold text-base mt-4">
          Anılarınızı bizimle paylaşın! 📸
        </p>

        {/* Admin link - subtle */}
        <Link
          href="/admin"
          className="text-xs text-dark-light/40 hover:text-dark-light/70 transition-colors"
        >
          Admin
        </Link>
      </div>
    </main>
  );
}
