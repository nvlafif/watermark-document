import { useState, useRef, useEffect } from 'react';
import { Upload, Download, ShieldCheck, RotateCw, Type } from 'lucide-react';
import { drawWatermarkedCanvas, type WatermarkOptions } from './utils/drawWatermark';

export default function App() {
  const [image, setImage] = useState<HTMLImageElement | null>(null);
  const [fileName, setFileName] = useState<string>('dokumen-watermark');
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const [options, setOptions] = useState<WatermarkOptions>({
    text: 'VERIFIKASI - 27 DES 2026 - BUKAN UNTUK PINJOL',
    fontSize: 36,
    angle: -30,
    opacity: 0.45,
    color: '#ffffff',
    spacing: 80,
  });

  // Render ulang setiap kali gambar atau pengaturan berubah
  useEffect(() => {
    if (image && canvasRef.current) {
      drawWatermarkedCanvas(canvasRef.current, image, options);
    }
  }, [image, options]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setFileName(file.name.replace(/\.[^/.]+$/, ''));
    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => setImage(img);
      img.src = event.target?.result as string;
    };
    reader.readAsDataURL(file);
  };

  const handleDownload = () => {
    if (!canvasRef.current) return;
    canvasRef.current.toBlob((blob) => {
      if (!blob) return;
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${fileName}-watermarked.png`;
      a.click();
      URL.revokeObjectURL(url); // Bersihkan memori
    }, 'image/png');
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 p-4 md:p-8">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Header & Lencana Privasi */}
        <header className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200 pb-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Watermark Dokumen Privasi</h1>
            <p className="text-sm text-slate-600">
              Tambahkan watermark KTP, SIM, atau dokumen penting langsung di browser.
            </p>
          </div>
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-medium w-fit">
            <ShieldCheck className="w-4 h-4" />
            100% Client-Side &amp; Offline — File Tidak Diunggah
          </div>
        </header>

        {/* Grid Konten */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Panel Kontrol (Kiri) */}
          <aside className="lg:col-span-4 bg-white p-5 rounded-xl border border-slate-200 shadow-sm space-y-5 h-fit">
            {/* Upload File */}
            <div>
              <label className="block text-sm font-semibold mb-2">1. Pilih Foto Dokumen</label>
              <label className="flex flex-col items-center justify-center border-2 border-dashed border-slate-300 rounded-lg p-4 cursor-pointer hover:bg-slate-50 transition">
                <Upload className="w-6 h-6 text-slate-500 mb-1" />
                <span className="text-sm text-slate-600">Klik untuk pilih JPG / PNG</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="hidden"
                />
              </label>
            </div>

            {/* Teks Watermark */}
            <div>
              <label className="flex items-center gap-1.5 text-sm font-semibold mb-1.5">
                <Type className="w-4 h-4" /> 2. Teks Watermark
              </label>
              <textarea
                rows={2}
                value={options.text}
                onChange={(e) => setOptions({ ...options, text: e.target.value })}
                className="w-full rounded-lg border border-slate-300 p-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-slate-900"
                placeholder="Contoh: VERIFIKASI LAMARAN - 27 DES 2026"
              />
            </div>

            {/* Slider Ukuran Font */}
            <div>
              <div className="flex justify-between text-sm mb-1">
                <span className="font-semibold">Ukuran Font</span>
                <span className="text-slate-600">{options.fontSize} px</span>
              </div>
              <input
                type="range"
                min={14}
                max={120}
                value={options.fontSize}
                onChange={(e) => setOptions({ ...options, fontSize: Number(e.target.value) })}
                className="w-full accent-slate-900"
              />
            </div>

            {/* Slider Arah Kemiringan (Derajat) */}
            <div>
              <div className="flex justify-between text-sm mb-1">
                <span className="flex items-center gap-1.5 font-semibold">
                  <RotateCw className="w-4 h-4" /> Kemiringan Teks
                </span>
                <span className="text-slate-600">{options.angle}°</span>
              </div>
              <input
                type="range"
                min={-90}
                max={90}
                value={options.angle}
                onChange={(e) => setOptions({ ...options, angle: Number(e.target.value) })}
                className="w-full accent-slate-900"
              />
            </div>

            {/* Slider Transparansi */}
            <div>
              <div className="flex justify-between text-sm mb-1">
                <span className="font-semibold">Transparansi</span>
                <span className="text-slate-600">{Math.round(options.opacity * 100)}%</span>
              </div>
              <input
                type="range"
                min={0.1}
                max={1}
                step={0.05}
                value={options.opacity}
                onChange={(e) => setOptions({ ...options, opacity: Number(e.target.value) })}
                className="w-full accent-slate-900"
              />
            </div>

            {/* Warna & Jarak */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-semibold mb-1">Warna Teks</label>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={options.color}
                    onChange={(e) => setOptions({ ...options, color: e.target.value })}
                    className="h-9 w-12 rounded cursor-pointer border border-slate-300"
                  />
                  <span className="text-xs text-slate-600 uppercase">{options.color}</span>
                </div>
              </div>
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span className="font-semibold">Jarak</span>
                  <span className="text-xs text-slate-600">{options.spacing}px</span>
                </div>
                <input
                  type="range"
                  min={20}
                  max={250}
                  value={options.spacing}
                  onChange={(e) => setOptions({ ...options, spacing: Number(e.target.value) })}
                  className="w-full accent-slate-900 mt-1.5"
                />
              </div>
            </div>

            {/* Tombol Download */}
            <button
              onClick={handleDownload}
              disabled={!image}
              className="w-full flex items-center justify-center gap-2 bg-slate-900 text-white py-2.5 rounded-lg font-medium hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed transition cursor-pointer"
            >
              <Download className="w-4 h-4" />
              Download Hasil (PNG)
            </button>
          </aside>

          {/* Area Live Preview (Kanan) */}
          <main className="lg:col-span-8 bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex items-center justify-center min-h-[400px]">
            {image ? (
              <canvas
                ref={canvasRef}
                className="max-w-full max-h-[70vh] rounded-lg border border-slate-200 shadow-inner"
              />
            ) : (
              <div className="text-center text-slate-400 space-y-2">
                <Upload className="w-10 h-10 mx-auto opacity-50" />
                <p className="text-sm">Unggah foto dokumen untuk melihat pratinjau langsung.</p>
              </div>
            )}
          </main>
        </div>
      </div>
    </div>
  );
}
