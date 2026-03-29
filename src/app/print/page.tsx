import { WEDDING } from "@/constants/config";
import PrintButton from "@/components/PrintButton";

const CHALLENGES = [
  {
    id: 1,
    emoji: "🤳",
    title: "Selfie Şampiyonu",
    task: "Gelin ve damatla en yaratıcı selfie'yi çek! Bonus: Gelin çiçeğiyle poz ver.",
  },
  {
    id: 2,
    emoji: "💃",
    title: "Dans Pistinin Yıldızı",
    task: "İlk dans sırasında en duygusal anı yakala. Sonra kendin de bir tur dön!",
  },
  {
    id: 3,
    emoji: "👨‍👩‍👧‍👦",
    title: "Aile Portresi",
    task: "Masandaki herkesi topla, en eğlenceli grup fotoğrafını çek!",
  },
  {
    id: 4,
    emoji: "🍰",
    title: "Pasta Anı",
    task: "Pasta kesim anını yakala! Kim daha çok kremalı — gelin mi damat mı?",
  },
  {
    id: 5,
    emoji: "🎤",
    title: "Mikrofon Hırsızı",
    task: "Sahneye çıkan birini (veya kendini!) fotoğrafla. En tutkulu şarkıcıyı bul!",
  },
  {
    id: 6,
    emoji: "👶",
    title: "Minik Misafir Avcısı",
    task: "Düğündeki en tatlı çocuk anını yakala — dans eden, uyuyan veya pasta yiyen!",
  },
  {
    id: 7,
    emoji: "💐",
    title: "Çiçek Dedektifi",
    task: "Gelin çiçeği atışını fotoğrafla! Kim yakaladı? Yüz ifadesi her şey!",
  },
  {
    id: 8,
    emoji: "🕺",
    title: "Halay Koçu",
    task: "Halay başını ve en coşkulu halayeıyı fotoğrafla! Erik dalı çalarken tam o an!",
  },
  {
    id: 9,
    emoji: "😂",
    title: "Kahkaha Avcısı",
    task: "Gecenin en samimi kahkaha anını yakala — doğal, pozlamadan, o an!",
  },
  {
    id: 10,
    emoji: "🌙",
    title: "Son Dans",
    task: "Gecenin en romantik veya en çılgın son anlarını fotoğrafla!",
  },
];

function UploadCard({ challenge }: { challenge: (typeof CHALLENGES)[number] }) {
  return (
    <div className="card upload-card">
      {/* Header */}
      <div className="card-header upload-header">
        <div className="couple-names">{WEDDING.couple}</div>
        <div className="card-date">05 Nisan 2026</div>
      </div>

      {/* QR Section */}
      <div className="qr-section">
        <div className="qr-wrapper">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/api/qr?type=upload"
            alt="Fotoğraf yükle QR"
            className="qr-image"
          />
        </div>
        <div className="qr-label">📸 Fotoğraf Yükle</div>
      </div>

      {/* Challenge */}
      <div className="challenge-section">
        <div className="challenge-emoji">{challenge.emoji}</div>
        <div className="challenge-title">{challenge.title}</div>
        <div className="challenge-task">{challenge.task}</div>
      </div>

      {/* Footer */}
      <div className="card-footer">QR&apos;u okut → Fotoğraf çek → Paylaş!</div>
    </div>
  );
}

function GalleryCard() {
  return (
    <div className="card gallery-card">
      {/* Header */}
      <div className="card-header gallery-header">
        <div className="couple-names">{WEDDING.couple}</div>
        <div className="card-date">05 Nisan 2026</div>
      </div>

      {/* QR Section */}
      <div className="qr-section">
        <div className="qr-wrapper">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/api/qr?type=gallery"
            alt="Galeri QR"
            className="qr-image"
          />
        </div>
        <div className="qr-label gallery-label">🖼️ Galeriyi Gör</div>
      </div>

      {/* Info */}
      <div className="gallery-info">
        <p>Düğün fotoğraflarına buradan ulaşabilirsiniz!</p>
        <p className="gallery-subtext">
          Tüm misafirlerin çektiği anlar burada ✨
        </p>
      </div>

      {/* Footer */}
      <div className="card-footer gallery-footer">
        QR&apos;u okut → Anıları keşfet!
      </div>
    </div>
  );
}

export default function PrintPage() {
  return (
    <html lang="tr">
      <head>
        <style
          dangerouslySetInnerHTML={{
            __html: `
          @import url('https://fonts.googleapis.com/css2?family=Nunito:wght@400;600;700;800;900&display=swap');

          * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
          }

          body {
            font-family: 'Nunito', sans-serif;
            background: white;
            color: #2C3E50;
          }

          .print-page {
            width: 210mm;
            margin: 0 auto;
            padding: 10mm;
          }

          .page-title {
            text-align: center;
            font-size: 14px;
            color: #999;
            margin-bottom: 8mm;
            page-break-after: avoid;
          }

          .page-title span {
            color: #FF6B6B;
            font-weight: 700;
          }

          .cards-grid {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 6mm;
          }

          /* === CARD BASE === */
          .card {
            width: 100mm;
            height: 150mm;
            border-radius: 6mm;
            overflow: hidden;
            display: flex;
            flex-direction: column;
            position: relative;
            page-break-inside: avoid;
          }

          /* === UPLOAD CARD === */
          .upload-card {
            background: linear-gradient(135deg, #FFF5F5 0%, #FFF0F0 50%, #FFF8F0 100%);
            border: 1.5px solid #FFCDD2;
          }

          .upload-header {
            background: linear-gradient(135deg, #FF6B6B, #FF8A80);
            color: white;
            text-align: center;
            padding: 5mm 4mm 4mm;
          }

          .couple-names {
            font-size: 16px;
            font-weight: 900;
            letter-spacing: 0.5px;
          }

          .card-date {
            font-size: 10px;
            opacity: 0.85;
            margin-top: 1mm;
            font-weight: 600;
          }

          /* === QR SECTION === */
          .qr-section {
            display: flex;
            flex-direction: column;
            align-items: center;
            padding: 4mm 4mm 2mm;
            flex-shrink: 0;
          }

          .qr-wrapper {
            background: white;
            border-radius: 4mm;
            padding: 3mm;
            box-shadow: 0 2px 8px rgba(0,0,0,0.08);
          }

          .qr-image {
            width: 30mm;
            height: 30mm;
            display: block;
          }

          .qr-label {
            font-size: 15px;
            font-weight: 800;
            color: #FF6B6B;
            margin-top: 2mm;
          }

          .gallery-label {
            color: #4ECDC4;
          }

          /* === CHALLENGE === */
          .challenge-section {
            flex: 1;
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            padding: 2mm 5mm;
            text-align: center;
          }

          .challenge-emoji {
            font-size: 28px;
            margin-bottom: 1mm;
          }

          .challenge-title {
            font-size: 13px;
            font-weight: 800;
            color: #FF6B6B;
            margin-bottom: 1.5mm;
            text-transform: uppercase;
            letter-spacing: 0.5px;
          }

          .challenge-task {
            font-size: 10.5px;
            line-height: 1.4;
            color: #555;
            font-weight: 500;
          }

          /* === CARD FOOTER === */
          .card-footer {
            text-align: center;
            padding: 2.5mm 4mm;
            font-size: 9px;
            font-weight: 700;
            color: white;
            background: linear-gradient(135deg, #FF6B6B, #FF8A80);
            letter-spacing: 0.3px;
          }

          /* === GALLERY CARD === */
          .gallery-card {
            background: linear-gradient(135deg, #F0FFFE 0%, #EDFCFB 50%, #F5FFFE 100%);
            border: 1.5px solid #B2DFDB;
          }

          .gallery-header {
            background: linear-gradient(135deg, #4ECDC4, #45B7AA);
          }

          .gallery-info {
            flex: 1;
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            padding: 4mm 5mm;
            text-align: center;
          }

          .gallery-info p {
            font-size: 12px;
            font-weight: 700;
            color: #2C3E50;
          }

          .gallery-subtext {
            font-size: 10px !important;
            color: #888 !important;
            font-weight: 500 !important;
            margin-top: 2mm;
          }

          .gallery-footer {
            background: linear-gradient(135deg, #4ECDC4, #45B7AA);
          }

          /* === SECTION DIVIDER === */
          .section-divider {
            text-align: center;
            margin: 8mm 0;
            font-size: 12px;
            color: #bbb;
            page-break-before: always;
          }

          .section-divider span {
            font-weight: 700;
          }

          /* === CUT MARKS === */
          .cut-guide {
            text-align: center;
            font-size: 9px;
            color: #ccc;
            margin-top: 3mm;
          }

          /* === PRINT === */
          @media print {
            body { background: white; }
            .print-page { width: 100%; padding: 5mm; }
            .no-print { display: none !important; }
            .cards-grid { gap: 4mm; }
            @page { margin: 5mm; size: A4; }
          }

          /* === PRINT BUTTON === */
          .print-controls {
            text-align: center;
            padding: 20px;
            margin-bottom: 20px;
          }
          .print-btn {
            background: linear-gradient(135deg, #FF6B6B, #FF8A80);
            color: white;
            border: none;
            padding: 12px 32px;
            border-radius: 12px;
            font-size: 16px;
            font-weight: 700;
            font-family: 'Nunito', sans-serif;
            cursor: pointer;
          }
          .print-btn:hover { opacity: 0.9; }
          .print-info {
            font-size: 12px;
            color: #999;
            margin-top: 8px;
          }
        `,
          }}
        />
      </head>
      <body>
        {/* Print Button */}
        <PrintButton />

        {/* Page 1: Upload Cards 1-4 */}
        <div className="print-page">
          <p className="page-title">
            ✂️ Kesim çizgisinden kesin — <span>Fotoğraf Yükle</span> kartları
            (1/3)
          </p>
          <div className="cards-grid">
            {CHALLENGES.slice(0, 4).map((c) => (
              <UploadCard key={c.id} challenge={c} />
            ))}
          </div>
          <p className="cut-guide">✂️ · · · · · · · · · · · · · ✂️</p>
        </div>

        {/* Page 2: Upload Cards 5-8 */}
        <div className="print-page">
          <p className="page-title">
            ✂️ Kesim çizgisinden kesin — <span>Fotoğraf Yükle</span> kartları
            (2/3)
          </p>
          <div className="cards-grid">
            {CHALLENGES.slice(4, 8).map((c) => (
              <UploadCard key={c.id} challenge={c} />
            ))}
          </div>
          <p className="cut-guide">✂️ · · · · · · · · · · · · · ✂️</p>
        </div>

        {/* Page 3: Upload Cards 9-10 + Gallery Cards */}
        <div className="print-page">
          <p className="page-title">
            ✂️ Kesim çizgisinden kesin — <span>Son kartlar</span> (3/3)
          </p>
          <div className="cards-grid">
            {CHALLENGES.slice(8, 10).map((c) => (
              <UploadCard key={c.id} challenge={c} />
            ))}
            <GalleryCard />
            <GalleryCard />
          </div>
          <p className="cut-guide">✂️ · · · · · · · · · · · · · ✂️</p>
        </div>
      </body>
    </html>
  );
}
