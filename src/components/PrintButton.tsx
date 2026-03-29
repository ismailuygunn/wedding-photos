"use client";

export default function PrintButton() {
  return (
    <div className="print-controls no-print">
      <button className="print-btn" onClick={() => window.print()}>
        🖨️ Yazdır
      </button>
      <p className="print-info">
        A4 kağıda yazdır → Çizgilerden kes → Masalara dağıt!
      </p>
      <p className="print-info">
        Her sayfada 4 kart. Toplam: 10 yükleme kartı + 2 galeri kartı = 3 sayfa
      </p>
    </div>
  );
}
