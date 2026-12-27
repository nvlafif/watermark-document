import { useState, useRef, useEffect } from 'react';
import {
  ShieldCheck,
  Zap,
  CloudUpload,
  FolderOpen,
  Type,
  Settings,
  Palette,
  Download,
  Check,
  Search,
  Maximize2,
  Minimize2,
  Lock,
  Loader2,
  ChevronLeft,
  ChevronRight,
  Image as ImageIcon,
  Menu,
  X,
} from 'lucide-react';
import { drawWatermarkedCanvas, type WatermarkOptions } from './utils/drawWatermark';
import { pdfToImages, canvasesToPdfBlob } from './utils/pdfHelper';

type ExportFormat = 'png' | 'jpg' | 'pdf';
type ActiveTab = 'beranda' | 'tentang' | 'bantuan';

const getSliderBg = (value: number, min: number, max: number) => {
  const pct = ((value - min) / (max - min)) * 100;
  return `linear-gradient(to right, #4f46e5 0%, #4f46e5 ${pct}%, #e2e8f0 ${pct}%, #e2e8f0 100%)`;
};

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('beranda');
  const [pages, setPages] = useState<HTMLImageElement[]>([]);
  const [currentPage, setCurrentPage] = useState<number>(0);
  const [fileName, setFileName] = useState<string>('dokumen-watermark');
  const [exportFormat, setExportFormat] = useState<ExportFormat>('png');
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [zoom, setZoom] = useState<number>(100);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [isAtTop, setIsAtTop] = useState<boolean>(true);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState<boolean>(false);


  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const previewContainerRef = useRef<HTMLDivElement | null>(null);

  const [options, setOptions] = useState<WatermarkOptions>({
    text: '',
    fontSize: 36,
    angle: -30,
    opacity: 0.45,
    color: '#EF4444',
    spacing: 110,
  });

  useEffect(() => {
    const handleScroll = () => setIsAtTop(window.scrollY <= 0);
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const activeImage = pages[currentPage];
    if (activeImage && canvasRef.current) {
      drawWatermarkedCanvas(canvasRef.current, activeImage, options);
    }
  }, [pages, currentPage, options, activeTab]);

  useEffect(() => {
    const handleFsChange = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', handleFsChange);
    return () => document.removeEventListener('fullscreenchange', handleFsChange);
  }, []);

  const processFile = async (file: File) => {
    setFileName(file.name.replace(/\.[^/.]+$/, ''));
    setIsProcessing(true);
    setCurrentPage(0);

    try {
      if (file.type === 'application/pdf') {
        const pdfImages = await pdfToImages(file);
        setPages(pdfImages);
      } else if (file.type.startsWith('image/')) {
        const reader = new FileReader();
        reader.onload = (event) => {
          const img = new Image();
          img.onload = () => setPages([img]);
          img.src = event.target?.result as string;
        };
        reader.readAsDataURL(file);
      } else {
        alert('Format tidak didukung. Harap pilih JPG, PNG, atau PDF.');
      }
    } catch (error) {
      console.error('Gagal membaca file:', error);
      alert('File gagal dibaca. Pastikan file gambar atau PDF tidak rusak/terkunci password.');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) processFile(file);
  };

  const handleDrop = (e: React.DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) processFile(file);
  };

  const toggleFullscreen = async () => {
    if (!previewContainerRef.current) return;
    if (!document.fullscreenElement) {
      await previewContainerRef.current.requestFullscreen();
    } else {
      await document.exitFullscreen();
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
    <div className="min-h-screen flex flex-col">
      {/* Header / Navbar */}
      <header
        className={`sticky top-0 z-20 transition-colors duration-300 ${
          isAtTop
            ? 'bg-[#1e2245] border-b border-indigo-900/60 shadow-md'
            : 'bg-white/90 backdrop-blur-md border-b border-indigo-200 shadow-2xs'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 md:px-8 h-20 flex items-center justify-between gap-4">
          {/* Brand Title */}
          <h1
            className={`text-xl font-bold tracking-tight transition-colors duration-300 ${
              isAtTop ? 'text-white' : 'text-slate-900'
            }`}
            style={{ fontFamily: "'Poppins', sans-serif" }}
          >
            Watermark Document
          </h1>

          {/* Center Navigation */}
          <nav className="hidden md:flex items-center gap-1 h-full">
            {(
              [
                { id: 'beranda', label: 'Beranda' },
                { id: 'tentang', label: 'Tentang' },
                { id: 'bantuan', label: 'Bantuan' },
              ] as const
            ).map(({ id, label }) => {
              const active = activeTab === id;
              return (
                <button
                  key={id}
                  onClick={() => setActiveTab(id)}
                  className={`relative h-full px-4 flex items-center text-sm font-bold transition-colors duration-300 cursor-pointer ${
                    isAtTop
                      ? active
                        ? 'text-white'
                        : 'text-indigo-200 hover:text-white'
                      : active
                      ? 'text-indigo-600'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <span>{label}</span>
                  {active && (
                    <span
                      className={`absolute bottom-0 left-3 right-3 h-0.5 rounded-full transition-colors duration-300 ${
                        isAtTop ? 'bg-white' : 'bg-indigo-600'
                      }`}
                    />
                  )}
                </button>
              );
            })}
          </nav>
          {/* Mobile Hamburger Button */}
          <button
            type="button"
            onClick={() => setIsMobileMenuOpen((prev) => !prev)}
            aria-label="Toggle menu"
            className={`md:hidden p-2 rounded-lg transition-colors cursor-pointer ${
              isAtTop
                ? 'text-white hover:bg-white/10'
                : 'text-slate-700 hover:bg-slate-100'
            }`}
          >
            <div className={`transition-transform duration-300 ease-in-out ${isMobileMenuOpen ? 'rotate-90' : 'rotate-0'}`}>
              {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </div>
          </button>
        </div>
        {/* Mobile Dropdown Menu */}
        <div
          className={`md:hidden grid transition-all duration-300 ease-in-out ${
            isMobileMenuOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
          }`}
        >
          <div className="overflow-hidden">
            <div
              className={`border-t transition-colors duration-300 ${
                isAtTop
                  ? 'bg-[#1e2245] border-indigo-900/60'
                  : 'bg-white border-indigo-200'
              }`}
            >
              <nav className="max-w-7xl mx-auto px-4 py-3 flex flex-col gap-1">
                {(
                  [
                    { id: 'beranda', label: 'Beranda' },
                    { id: 'tentang', label: 'Tentang' },
                    { id: 'bantuan', label: 'Bantuan' },
                  ] as const
                ).map(({ id, label }) => {
                  const active = activeTab === id;
                  return (
                    <button
                      key={id}
                      onClick={() => {
                        setActiveTab(id);
                        setIsMobileMenuOpen(false);
                      }}
                      className={`w-full text-left px-4 py-2.5 rounded-lg text-sm font-bold transition-colors cursor-pointer ${
                        isAtTop
                          ? active
                            ? 'bg-white/10 text-white'
                            : 'text-indigo-200 hover:bg-white/5 hover:text-white'
                          : active
                          ? 'bg-indigo-50 text-indigo-600'
                          : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                      }`}
                    >
                      {label}
                    </button>
                  );
                })}
              </nav>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl w-full mx-auto px-4 md:px-8 py-6 md:py-8 flex-1">
        {activeTab === 'beranda' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left Sidebar: Pengaturan Watermark */}
            <aside className="lg:col-span-4 bg-white rounded-2xl shadow-lg shadow-indigo-900/5 border border-indigo-200 overflow-hidden">
              {/* Navy Card Header */}
              <div className="bg-[#1e2245] text-white px-6 py-5 flex items-center gap-3.5">
                <div className="w-10 h-10 rounded-full bg-indigo-500/30 border border-indigo-400/30 flex items-center justify-center shrink-0">
                  <ShieldCheck className="w-5 h-5 text-indigo-200" />
                </div>
                <div>
                  <h2 className="text-base font-bold leading-tight">Pengaturan Watermark</h2>
                  <p className="text-xs text-indigo-200/80 mt-0.5">
                    Sesuaikan dokumen Anda dengan mudah
                  </p>
                </div>
              </div>

              {/* Form Controls */}
              <div className="p-6 space-y-5">
                {/* Upload Dokumen */}
                <div>
                  <label className="flex items-center gap-2 text-sm font-semibold text-slate-800 mb-2.5">
                    <CloudUpload className="w-4 h-4 text-indigo-600" />
                    Upload Dokumen
                  </label>
                  <label
                    onDragOver={(e) => {
                      e.preventDefault();
                      setIsDragging(true);
                    }}
                    onDragLeave={() => setIsDragging(false)}
                    onDrop={handleDrop}
                    className={`relative flex flex-col items-center justify-center border-2 border-dashed rounded-xl p-5 text-center cursor-pointer transition ${
                      isDragging
                        ? 'border-indigo-500 bg-indigo-50/70'
                        : 'border-indigo-300 bg-[#f8faff] hover:border-indigo-500 hover:bg-indigo-50/40'
                    }`}
                  >
                    <ImageIcon className="w-5 h-5 text-indigo-200 absolute top-3 right-3" />
                    {isProcessing ? (
                      <Loader2 className="w-7 h-7 text-indigo-600 animate-spin mb-2" />
                    ) : (
                      <CloudUpload className="w-7 h-7 text-indigo-600 mb-2" />
                    )}
                    <p className="text-sm font-semibold text-slate-800">
                      {isProcessing ? 'Memproses...' : 'Pilih JPG, PNG, atau PDF'}
                    </p>
                    <p className="text-xs text-slate-400 mt-0.5">
                      atau seret dan lepas file di sini
                    </p>
                    <span className="mt-3 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-white border border-slate-300 text-xs font-semibold text-slate-700 shadow-2xs">
                      <FolderOpen className="w-3.5 h-3.5 text-indigo-600" />
                      Pilih File
                    </span>
                    <input
                      type="file"
                      accept="image/*,application/pdf"
                      onChange={handleFileChange}
                      className="hidden"
                    />
                  </label>
                </div>

                {/* Teks Watermark */}
                <div>
                  <label className="flex items-center gap-2 text-sm font-semibold text-slate-800 mb-2">
                    <Type className="w-4 h-4 text-indigo-600" />
                    Teks Watermark
                  </label>
                  <input
                    type="text"
                    value={options.text}
                    onChange={(e) => setOptions({ ...options, text: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-medium text-slate-800 placeholder:text-slate-400 placeholder:transition-opacity placeholder:duration-150 hover:placeholder:opacity-0 focus:placeholder:opacity-0 focus:outline-none focus:border-indigo-500 focus:ring-3 focus:ring-indigo-500/15 transition"
                    placeholder="Isi teks watermark disini"
                  />
                </div>

                {/* Penyesuaian Sliders */}
                <div className="space-y-4">
                  <div className="flex items-center gap-2 text-sm font-semibold text-slate-800">
                    <Settings className="w-4 h-4 text-indigo-600" />
                    Penyesuaian
                  </div>

                  {/* Ukuran Font */}
                  <div>
                    <div className="flex justify-between items-center text-xs mb-2">
                      <span className="font-medium text-slate-600">Ukuran Font</span>
                      <span className="font-bold text-slate-800">{options.fontSize} px</span>
                    </div>
                    <input
                      type="range"
                      min={14}
                      max={120}
                      value={options.fontSize}
                      onChange={(e) => setOptions({ ...options, fontSize: Number(e.target.value) })}
                      style={{ background: getSliderBg(options.fontSize, 14, 120) }}
                      className="indigo-slider w-full"
                    />
                  </div>

                  {/* Kemiringan */}
                  <div>
                    <div className="flex justify-between items-center text-xs mb-2">
                      <span className="font-medium text-slate-600">Kemiringan</span>
                      <span className="font-bold text-slate-800">{options.angle}°</span>
                    </div>
                    <input
                      type="range"
                      min={-90}
                      max={90}
                      value={options.angle}
                      onChange={(e) => setOptions({ ...options, angle: Number(e.target.value) })}
                      style={{ background: getSliderBg(options.angle, -90, 90) }}
                      className="indigo-slider w-full"
                    />
                  </div>

                  {/* Transparansi */}
                  <div>
                    <div className="flex justify-between items-center text-xs mb-2">
                      <span className="font-medium text-slate-600">Transparansi</span>
                      <span className="font-bold text-slate-800">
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
                      style={{ background: getSliderBg(options.opacity, 0.1, 1) }}
                      className="indigo-slider w-full"
                    />
                  </div>
                </div>

                {/* Warna & Jarak */}
                <div className="grid grid-cols-2 gap-4 pt-1">
                  <div>
                    <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-800 mb-2">
                      <Palette className="w-3.5 h-3.5 text-indigo-600" />
                      Warna &amp; Jarak
                    </label>
                    <label className="flex items-center gap-2.5 h-10 px-3 rounded-xl border border-slate-300 bg-white cursor-pointer hover:border-indigo-400 transition">
                      <input
                        type="color"
                        value={options.color}
                        onChange={(e) => setOptions({ ...options, color: e.target.value })}
                        className="w-5 h-5 rounded border-0 p-0 bg-transparent cursor-pointer"
                      />
                      <span className="text-xs font-mono font-semibold text-slate-700 uppercase">
                        {options.color}
                      </span>
                    </label>
                  </div>

                  <div>
                    <div className="flex justify-between items-center text-xs mb-2">
                      <span className="font-medium text-slate-600">Jarak</span>
                      <span className="font-bold text-slate-800">{options.spacing}</span>
                    </div>
                    <input
                      type="range"
                      min={20}
                      max={250}
                      value={options.spacing}
                      onChange={(e) => setOptions({ ...options, spacing: Number(e.target.value) })}
                      style={{ background: getSliderBg(options.spacing, 20, 250) }}
                      className="indigo-slider w-full mt-2.5"
                    />
                  </div>
                </div>

                {/* Format Output */}
                <div>
                  <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-800 mb-2.5">
                    <Download className="w-3.5 h-3.5 text-indigo-600" />
                    Format Output
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {(['png', 'jpg', 'pdf'] as ExportFormat[]).map((fmt) => {
                      const active = exportFormat === fmt;
                      return (
                        <button
                          key={fmt}
                          type="button"
                          onClick={() => setExportFormat(fmt)}
                          className={`h-10 rounded-xl text-xs font-bold uppercase flex items-center justify-center gap-1.5 border transition-colors cursor-pointer ${
                            active
                              ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm shadow-indigo-500/20'
                              : 'bg-slate-50 text-slate-600 border-slate-300 hover:bg-slate-100'
                          }`}
                        >
                          {fmt}
                          {active && <Check className="w-3.5 h-3.5 text-white" />}
                        </button>
                      );
                    })}
                  </div>
                  {pages.length > 1 && exportFormat !== 'pdf' && (
                    <p className="text-[13px] text-slate-500 mt-1.5">
                      Format {exportFormat.toUpperCase()} mengunduh halaman aktif ({currentPage + 1}/{pages.length}).
                    </p>
                  )}
                </div>

                {/* Download Button */}
                <button
                  onClick={handleDownload}
                  disabled={pages.length === 0 || isProcessing}
                  className="w-full h-12 rounded-xl bg-gradient-to-r from-indigo-600 to-indigo-500 hover:from-indigo-700 hover:to-indigo-600 text-white text-sm font-semibold flex items-center justify-center gap-2 shadow-lg shadow-indigo-500/25 disabled:opacity-50 disabled:cursor-not-allowed transition cursor-pointer"
                >
                  {isProcessing ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Download className="w-4 h-4" />
                  )}
                  Unduh Dokumen ({exportFormat.toUpperCase()})
                </button>
              </div>
            </aside>

            {/* Right Column: Preview & Info Cards */}
            <div className="lg:col-span-8 flex flex-col gap-5">
              {/* Preview Card */}
              <div
                ref={previewContainerRef}
                className="bg-white rounded-2xl shadow-lg shadow-indigo-900/5 border border-indigo-200 p-5 flex flex-col gap-4"
              >
                {/* Preview Toolbar */}
                <div className="flex items-center justify-between gap-2 border-b border-slate-200 pb-3.5">
                  <div className="flex items-center gap-2 text-sm font-bold text-slate-800 min-w-0 flex-1">
                    <ImageIcon className="w-4 h-4 text-indigo-600 shrink-0" />
                    <span className="shrink-0">Preview</span>
                    {pages.length > 0 && (
                      <span className="text-xs font-medium text-slate-400 truncate">
                        — {fileName}
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-50 border border-slate-300 text-xs font-medium text-slate-700">
                      <Search className="w-3.5 h-3.5 text-slate-400" />
                      <select
                        value={zoom}
                        onChange={(e) => setZoom(Number(e.target.value))}
                        className="bg-transparent outline-none cursor-pointer"
                      >
                        <option value={50}>50%</option>
                        <option value={75}>75%</option>
                        <option value={100}>100%</option>
                        <option value={125}>125%</option>
                        <option value={150}>150%</option>
                      </select>
                    </div>
                    <button
                      onClick={toggleFullscreen}
                      title="Layar Penuh"
                      className="p-1.5 rounded-lg bg-slate-50 border border-slate-300 text-slate-600 hover:bg-slate-100 cursor-pointer transition"
                    >
                      {isFullscreen ? (
                        <Minimize2 className="w-4 h-4" />
                      ) : (
                        <Maximize2 className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </div>

                {/* Canvas Display Area */}
                <div className="bg-[#f8faff] border border-indigo-200 rounded-xl min-h-[430px] flex flex-col items-center justify-center p-4 overflow-auto">
                  {pages.length > 0 ? (
                    <div
                      style={{
                        transform: `scale(${zoom / 100})`,
                        transformOrigin: 'center top',
                      }}
                      className="transition-transform duration-150"
                    >
                      <canvas
                        ref={canvasRef}
                        className="max-w-full max-h-[62vh] rounded-lg shadow-md border border-slate-300 block"
                      />
                    </div>
                  ) : (
                    <div className="text-center space-y-2.5 max-w-xs py-12">
                      <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-500 flex items-center justify-center mx-auto">
                        <CloudUpload className="w-6 h-6" />
                      </div>
                      <p className="text-sm font-semibold text-slate-700">
                        Belum ada dokumen dipilih
                      </p>
                      <p className="text-xs text-slate-400">
                        Pilih atau seret file JPG, PNG, maupun PDF di panel kiri untuk melihat pratinjau langsung.
                      </p>
                    </div>
                  )}
                </div>

                {/* Multi-page PDF Navigation */}
                {pages.length > 1 && (
                  <div className="flex items-center justify-center gap-3 pt-1">
                    <button
                      onClick={() => setCurrentPage((p) => Math.max(0, p - 1))}
                      disabled={currentPage === 0}
                      className="p-1.5 rounded-lg border border-slate-300 hover:bg-slate-50 disabled:opacity-40 cursor-pointer"
                    >
                      <ChevronLeft className="w-4 h-4 text-slate-700" />
                    </button>
                    <span className="text-xs font-medium text-slate-600">
                      Halaman <strong className="text-slate-900">{currentPage + 1}</strong> dari{' '}
                      {pages.length}
                    </span>
                    <button
                      onClick={() => setCurrentPage((p) => Math.min(pages.length - 1, p + 1))}
                      disabled={currentPage === pages.length - 1}
                      className="p-1.5 rounded-lg border border-slate-300 hover:bg-slate-50 disabled:opacity-40 cursor-pointer"
                    >
                      <ChevronRight className="w-4 h-4 text-slate-700" />
                    </button>
                  </div>
                )}
              </div>

              {/* 3 Feature Highlight Cards */}
              <div className="bg-white rounded-2xl shadow-lg shadow-indigo-900/5 border border-indigo-200 grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-slate-200">
                <div className="p-5 flex items-start gap-3">
                  <div className="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
                    <ShieldCheck className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-slate-900">Privasi Terjaga</h3>
                    <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">
                      Semua proses dilakukan di perangkat Anda
                    </p>
                  </div>
                </div>
                <div className="p-5 flex items-start gap-3">
                  <div className="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
                    <Zap className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-slate-900">Cepat &amp; Ringan</h3>
                    <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">
                      Hasil instan tanpa koneksi internet
                    </p>
                  </div>
                </div>
                <div className="p-5 flex items-start gap-3">
                  <div className="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
                    <Lock className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-slate-900">Aman Digunakan</h3>
                    <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">
                      Tanpa penyimpanan data ke server
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'tentang' && (
          <div className="max-w-2xl mx-auto bg-white rounded-2xl shadow-lg shadow-indigo-900/5 border border-indigo-200 p-8 space-y-4">
            <h2 className="text-xl font-bold text-slate-900">Tentang Watermark Privasi</h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              Watermark Privasi adalah aplikasi web <strong>100% client-side</strong> yang dirancang
              untuk membantu Anda menambahkan tanda air (watermark) pada dokumen penting seperti KTP,
              SIM, paspor, atau berkas PDF tanpa harus mengunggahnya ke server mana pun.
            </p>
            <p className="text-sm text-slate-600 leading-relaxed">
              Seluruh proses pembacaan file, pemberian watermark, hingga ekspor kembali ke PNG, JPG,
              atau PDF dilakukan langsung di memori browser perangkat Anda. Metadata asli foto (seperti
              lokasi GPS dan tipe perangkat) juga otomatis terhapus saat file dirender ulang.
            </p>
          </div>
        )}

        {activeTab === 'bantuan' && (
          <div className="max-w-2xl mx-auto bg-white rounded-2xl shadow-lg shadow-indigo-900/5 border border-indigo-200 p-8 space-y-4">
            <h2 className="text-xl font-bold text-slate-900">Panduan Penggunaan</h2>
            <ol className="list-decimal list-inside space-y-2.5 text-sm text-slate-600">
              <li>Klik tombol <strong>Pilih File</strong> atau seret dokumen (JPG, PNG, atau PDF).</li>
              <li>Masukkan teks watermark sesuai keperluan (contoh: tanggal dan tujuan verifikasi).</li>
              <li>Sesuaikan ukuran font, kemiringan, transparansi, warna, dan jarak antar teks.</li>
              <li>Pilih format output yang diinginkan (<strong>PNG</strong>, <strong>JPG</strong>, atau <strong>PDF</strong>).</li>
              <li>Klik <strong>Unduh Dokumen</strong> untuk menyimpan hasil ke perangkat Anda.</li>
            </ol>
          </div>
        )}
      </main>
    </div>
  );
}
