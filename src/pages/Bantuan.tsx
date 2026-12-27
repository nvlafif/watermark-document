export default function Bantuan() {
  return (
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
  );
}
