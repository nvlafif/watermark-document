import { useState, useRef, useEffect } from 'react';
import {
  Upload,
  Download,
  ShieldCheck,
  RotateCw,
  Type,
  ChevronLeft,
  ChevronRight,
  Loader2,
  SlidersHorizontal,
  FileText,
} from 'lucide-react';
import { drawWatermarkedCanvas, type WatermarkOptions } from './utils/drawWatermark';
import { pdfToImages, canvasesToPdfBlob } from './utils/pdfHelper';

type ExportFormat = 'png' | 'jpg' | 'pdf';

export default function App() {
  const [pages, setPages] = useState<HTMLImageElement[]>([]);
  const [currentPage, setCurrentPage] = useState<number>(0);
  const [fileName, setFileName] = useState<string>('dokumen-watermark');
  const [exportFormat, setExportFormat] = useState<ExportFormat>('pdf');
  const [isProcessing, setIsProcessing] = useState<boolean>(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const [options, setOptions] = useState<WatermarkOptions>({
    text: 'VERIFIKASI - 27 DES 2026 - BUKAN UNTUK PINJOL',
    fontSize: 36,
    angle: -30,
    opacity: 0.45,
    color: '#ef4444',
    spacing: 110,
  });

  useEffect(() => {
    const activeImage = pages[currentPage];
    if (activeImage && canvasRef.current) {
      drawWatermarkedCanvas(canvasRef.current, activeImage, options);
    }
  }, [pages, currentPage, options]);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setFileName(file.name.replace(/\.[^/.]+$/, ''));
    setIsProcessing(true);
    setCurrentPage(0);

    try {
      if (file.type === 'application/pdf') {
        const pdfImages = await pdfToImages(file);
        setPages(pdfImages);
      } else {
        const reader = new FileReader();
        reader.onload = (event) => {
          const img = new Image();
          img.onload = () => setPages([img]);
          img.src = event.target?.result as string;
        };
        reader.readAsDataURL(file);
      }
    } catch (error) {
      console.error('Gagal membaca file:', error);
      alert('File gagal dibaca. Pastikan file gambar atau PDF tidak rusak/terkunci password.');
    } finally {
      setIsProcessing(false);
    }
  };

  const triggerDownload = (blob: Blob, extension: string) => {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${fileName}-watermarked.${extension}`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleDownload = async () => {
    if (pages.length === 0) return;
    setIsProcessing(true);

    try {
      if (exportFormat === 'pdf') {
        const watermarkedCanvases = pages.map((img) => {
          const offscreen = document.createElement('canvas');
          drawWatermarkedCanvas(offscreen, img, options);
          return offscreen;
        });

        const pdfBlob = await canvasesToPdfBlob(watermarkedCanvases);
        triggerDownload(pdfBlob, 'pdf');
      } else {
        const canvas = canvasRef.current;
        if (!canvas) return;

        const mimeType = exportFormat === 'jpg' ? 'image/jpeg' : 'image/png';
        const quality = exportFormat === 'jpg' ? 0.92 : undefined;

        canvas.toBlob(
          (blob) => {
            if (!blob) return;
            triggerDownload(blob, exportFormat);
          },
          mimeType,
          quality
        );
      }
    } catch (error) {
      console.error('Gagal mengekspor file:', error);
      alert('Terjadi kesalahan saat mengekspor dokumen.');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="min-h-screen bg-white text-slate-900 font-sans selection:bg-indigo-100 selection:text-indigo-900">
      {/* Navbar Minimalis */}
      <header className="sticky top-0 z-10 bg-white/80 backdrop-blur-md border-b border-slate-100">
        <div className="max-w-7xl mx-auto px-4 md:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-slate-900 flex items-center justify-center text-white shadow-sm">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-base font-semibold tracking-tight text-slate-900 leading-tight">
                Watermark Privasi
              </h1>
              <p className="text-xs text-slate-500 hidden sm:block">
                Lindungi KTP, SIM &amp; dokumen penting langsung di browser
              </p>
            </div>
          </div>

          <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-100 text-xs font-medium">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>100% Offline &amp; Tanpa Server</span>
          </div>
        </div>
      </header>

      {/* Main Workspace */}
      <main className="max-w-7xl mx-auto px-4 md:px-8 py-6 md:py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Panel Kontrol (Kiri) */}
          <aside className="lg:col-span-4 bg-white border border-slate-200/80 rounded-2xl p-6 shadow-xs space-y-6">
            {/* Upload Dokumen */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Dokumen
                </label>
                {pages.length > 0 && (
                  <span className="text-xs font-medium text-indigo-600 truncate max-w-[180px]">
                    {fileName}
                  </span>
                )}
              </div>
              <label className="group flex flex-col items-center justify-center border border-dashed border-slate-300 hover:border-indigo-500 rounded-xl p-5 cursor-pointer bg-slate-50/50 hover:bg-indigo-50/30 transition-all">
                {isProcessing ? (
                  <Loader2 className="w-5 h-5 text-indigo-600 animate-spin mb-1.5" />
                ) : (
                  <div className="w-9 h-9 rounded-full bg-white border border-slate-200 flex items-center justify-center text-slate-600 group-hover:text-indigo-600 group-hover:border-indigo-200 transition mb-2 shadow-2xs">
                    <Upload className="w-4 h-4" />
                  </div>
                )}
                <span className="text-sm font-medium text-slate-700">
                  {isProcessing ? 'Memproses...' : 'Pilih JPG, PNG, atau PDF'}
                </span>
                <span className="text-xs text-slate-400 mt-0.5">
                  File tidak pernah keluar dari perangkat
                </span>
                <input
                  type="file"
                  accept="image/*,application/pdf"
                  onChange={handleFileChange}
                  className="hidden"
                />
              </label>
            </div>

            <div className="h-px bg-slate-100" />

            {/* Teks Watermark */}
            <div>
              <label className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">
                <Type className="w-3.5 h-3.5" />
                Teks Watermark
              </label>
              <textarea
                rows={2}
                value={options.text}
                onChange={(e) => setOptions({ ...options, text: e.target.value })}
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-indigo-500 focus:ring-3 focus:ring-indigo-500/10 transition resize-none"
                placeholder="Contoh: VERIFIKASI LAMARAN - 27 DES 2026"
              />
            </div>

            {/* Sliders Pengaturan */}
            <div className="space-y-4">
              <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-500">
                <SlidersHorizontal className="w-3.5 h-3.5" />
                Penyesuaian
              </div>

              {/* Ukuran Font */}
              <div>
                <div className="flex justify-between items-center mb-2">
                  <span className="text-sm font-medium text-slate-700">Ukuran Font</span>
                  <span className="text-xs font-mono font-medium text-slate-600 bg-slate-100 px-2 py-0.5 rounded-md">
                    {options.fontSize} px
                  </span>
                </div>
                <input
                  type="range"
                  min={14}
                  max={120}
                  value={options.fontSize}
                  onChange={(e) => setOptions({ ...options, fontSize: Number(e.target.value) })}
                  className="modern-slider w-full"
                />
              </div>

              {/* Kemiringan */}
              <div>
                <div className="flex justify-between items-center mb-2">
                  <span className="flex items-center gap-1.5 text-sm font-medium text-slate-700">
                    <RotateCw className="w-3.5 h-3.5 text-slate-400" />
                    Kemiringan
                  </span>
                  <span className="text-xs font-mono font-medium text-slate-600 bg-slate-100 px-2 py-0.5 rounded-md">
                    {options.angle}°
                  </span>
                </div>
                <input
                  type="range"
                  min={-90}
                  max={90}
                  value={options.angle}
                  onChange={(e) => setOptions({ ...options, angle: Number(e.target.value) })}
                  className="modern-slider w-full"
                />
              </div>

              {/* Transparansi */}
              <div>
                <div className="flex justify-between items-center mb-2">
                  <span className="text-sm font-medium text-slate-700">Transparansi</span>
                  <span className="text-xs font-mono font-medium text-slate-600 bg-slate-100 px-2 py-0.5 rounded-md">
                    {Math.round(options.opacity * 100)}%
                  </span>
                </div>
                <input
                  type="range"
                  min={0.1}
                  max={1}
                  step={0.05}
                  value={options.opacity}
                  onChange={(e) => setOptions({ ...options, opacity: Number(e.target.value) })}
                  className="modern-slider w-full"
                />
              </div>

              {/* Warna & Jarak */}
              <div className="grid grid-cols-2 gap-4 pt-1">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Warna
                  </label>
                  <div className="flex items-center gap-2.5 h-9 px-2 rounded-lg border border-slate-200 bg-white">
                    <input
                      type="color"
                      value={options.color}
                      onChange={(e) => setOptions({ ...options, color: e.target.value })}
                      className="h-5 w-7 rounded cursor-pointer border-0 bg-transparent p-0"
                    />
                    <span className="text-xs font-mono text-slate-600 uppercase">
                      {options.color}
                    </span>
                  </div>
                </div>
                <div>
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-sm font-medium text-slate-700">Jarak</span>
                    <span className="text-xs font-mono text-slate-500">{options.spacing}</span>
                  </div>
                  <input
                    type="range"
                    min={20}
                    max={250}
                    value={options.spacing}
                    onChange={(e) => setOptions({ ...options, spacing: Number(e.target.value) })}
                    className="modern-slider w-full mt-2.5"
                  />
                </div>
              </div>
            </div>

            <div className="h-px bg-slate-100" />

            {/* Format Output */}
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2.5">
                Format Output
              </label>
              <div className="grid grid-cols-3 gap-1.5 p-1 bg-slate-100 rounded-xl">
                {(['png', 'jpg', 'pdf'] as ExportFormat[]).map((fmt) => (
                  <button
                    key={fmt}
                    type="button"
                    onClick={() => setExportFormat(fmt)}
                    className={`py-2 rounded-lg text-xs font-semibold uppercase tracking-wide transition-all cursor-pointer ${
                      exportFormat === fmt
                        ? 'bg-white text-indigo-600 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {fmt}
                  </button>
                ))}
              </div>
              {pages.length > 1 && exportFormat !== 'pdf' && (
                <p className="text-xs text-slate-500 mt-2">
                  Format {exportFormat.toUpperCase()} mengunduh halaman aktif ({currentPage + 1}/{pages.length}). Pilih <strong className="text-slate-700">PDF</strong> untuk semua halaman.
                </p>
              )}
            </div>

            {/* Tombol Download */}
            <button
              onClick={handleDownload}
              disabled={pages.length === 0 || isProcessing}
              className="w-full flex items-center justify-center gap-2 bg-indigo-600 text-white py-3 rounded-xl text-sm font-semibold hover:bg-indigo-700 active:scale-[0.99] disabled:bg-slate-200 disabled:text-slate-400 disabled:cursor-not-allowed transition-all shadow-sm shadow-indigo-600/20 cursor-pointer"
            >
              {isProcessing ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Download className="w-4 h-4" />
              )}
              Unduh Dokumen ({exportFormat.toUpperCase()})
            </button>
          </aside>

          {/* Area Preview (Kanan) */}
          <section className="lg:col-span-8 canvas-bg border border-slate-200/80 rounded-2xl p-4 md:p-8 flex flex-col items-center justify-center min-h-[540px] gap-4">
            {pages.length > 0 ? (
              <>
                <div className="bg-white p-2 rounded-xl shadow-md shadow-slate-900/5 border border-slate-200/60 max-w-full">
                  <canvas
                    ref={canvasRef}
                    className="max-w-full max-h-[70vh] rounded-lg block"
                  />
                </div>
                {pages.length > 1 && (
                  <div className="inline-flex items-center gap-3 bg-white border border-slate-200 px-3 py-1.5 rounded-full shadow-xs">
                    <button
                      onClick={() => setCurrentPage((p) => Math.max(0, p - 1))}
                      disabled={currentPage === 0}
                      className="p-1 rounded-full hover:bg-slate-100 disabled:opacity-30 cursor-pointer transition"
                    >
                      <ChevronLeft className="w-4 h-4 text-slate-700" />
                    </button>
                    <span className="text-xs font-medium text-slate-600">
                      Halaman <strong className="text-slate-900">{currentPage + 1}</strong> / {pages.length}
                    </span>
                    <button
                      onClick={() => setCurrentPage((p) => Math.min(pages.length - 1, p + 1))}
                      disabled={currentPage === pages.length - 1}
                      className="p-1 rounded-full hover:bg-slate-100 disabled:opacity-30 cursor-pointer transition"
                    >
                      <ChevronRight className="w-4 h-4 text-slate-700" />
                    </button>
                  </div>
                )}
              </>
            ) : (
              <div className="text-center max-w-xs space-y-3 py-12">
                <div className="w-12 h-12 rounded-2xl bg-white border border-slate-200 shadow-xs flex items-center justify-center mx-auto text-slate-400">
                  <Upload className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-sm font-medium text-slate-700">Belum ada dokumen dipilih</p>
                  <p className="text-xs text-slate-400 mt-1">
                    Unggah foto (JPG/PNG) atau PDF di panel kiri untuk mulai memberi watermark.
                  </p>
                </div>
              </div>
            )}
          </section>
        </div>
      </main>
    </div>
  );
}
