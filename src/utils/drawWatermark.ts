export interface WatermarkOptions {
  text: string;
  fontSize: number;      // Ukuran font (misal: 16 - 100)
  angle: number;         // Kemiringan derajat (misal: -90 sampai 90)
  opacity: number;       // Transparansi (0.1 - 1.0)
  color: string;         // Warna teks hex (misal: '#000000' atau '#ffffff')
  spacing: number;       // Jarak antar teks berulang
}

export function drawWatermarkedCanvas(
  canvas: HTMLCanvasElement,
  image: HTMLImageElement,
  options: WatermarkOptions
) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // 1. Samakan resolusi canvas dengan ukuran asli foto agar tidak pecah
  canvas.width = image.naturalWidth;
  canvas.height = image.naturalHeight;

  // 2. Gambar foto asli ke canvas (metadata EXIF otomatis terhapus)
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(image, 0, 0);

  if (!options.text.trim()) return;

  // 3. Simpan state canvas & atur gaya teks
  ctx.save();
  ctx.globalAlpha = options.opacity;
  ctx.font = `bold ${options.fontSize}px sans-serif`;
  ctx.fillStyle = options.color;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  // Beri garis tepi tipis agar tetap terbaca di background terang maupun gelap
  ctx.lineWidth = Math.max(1, options.fontSize * 0.04);
  ctx.strokeStyle = options.color === '#ffffff' ? 'rgba(0,0,0,0.5)' : 'rgba(255,255,255,0.5)';

  // 4. Hitung area diagonal agar saat diputar, watermark tetap menutupi seluruh sudut
  const diag = Math.sqrt(canvas.width ** 2 + canvas.height ** 2);
  ctx.translate(canvas.width / 2, canvas.height / 2);
  ctx.rotate((options.angle * Math.PI) / 180);

  const stepX = Math.max(120, ctx.measureText(options.text).width + options.spacing);
  const stepY = Math.max(60, options.fontSize + options.spacing);

  // 5. Gambar pola watermark berulang (tiled)
  for (let y = -diag; y < diag; y += stepY) {
    for (let x = -diag; x < diag; x += stepX) {
      ctx.strokeText(options.text, x, y);
      ctx.fillText(options.text, x, y);
    }
  }

  ctx.restore();
}
