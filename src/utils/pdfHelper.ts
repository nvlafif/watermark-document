import * as pdfjsLib from 'pdfjs-dist';
import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import { PDFDocument } from 'pdf-lib';

// Arahkan worker ke file lokal hasil bundle Vite (wajib agar tetap jalan offline)
pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;

/**
 * Mengubah file PDF menjadi array HTMLImageElement (1 elemen per halaman).
 */
export async function pdfToImages(file: File, scale = 2): Promise<HTMLImageElement[]> {
  const arrayBuffer = await file.arrayBuffer();
  const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
  const images: HTMLImageElement[] = [];

  for (let i = 1; i <= pdf.numPages; i++) {
    const page = await pdf.getPage(i);
    const viewport = page.getViewport({ scale });

    const tempCanvas = document.createElement('canvas');
    tempCanvas.width = viewport.width;
    tempCanvas.height = viewport.height;

    const ctx = tempCanvas.getContext('2d');
    if (!ctx) continue;

    await page.render({ canvasContext: ctx, canvas: tempCanvas, viewport }).promise;

    const img = new Image();
    img.src = tempCanvas.toDataURL('image/png');
    await new Promise<void>((resolve) => {
      img.onload = () => resolve();
    });

    images.push(img);
  }

  return images;
}

/**
 * Mengekspor sekumpulan canvas (atau gambar) yang sudah di-watermark menjadi 1 file PDF Blob.
 */
export async function canvasesToPdfBlob(canvases: HTMLCanvasElement[]): Promise<Blob> {
  const pdfDoc = await PDFDocument.create();

  for (const canvas of canvases) {
    // Gunakan JPEG kualitas 0.92 agar ukuran PDF tetap ringan
    const jpgDataUrl = canvas.toDataURL('image/jpeg', 0.92);
    const jpgImage = await pdfDoc.embedJpg(jpgDataUrl);

    const page = pdfDoc.addPage([canvas.width, canvas.height]);
    page.drawImage(jpgImage, {
      x: 0,
      y: 0,
      width: canvas.width,
      height: canvas.height,
    });
  }

  const pdfBytes = await pdfDoc.save();
  return new Blob([pdfBytes as BlobPart], { type: 'application/pdf' });
}
