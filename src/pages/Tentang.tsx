export default function Tentang() {
  return (
    <div className="max-w-2xl mx-auto bg-white rounded-2xl shadow-lg shadow-indigo-900/5 border border-indigo-200 p-8">
      <h2 className="text-xl font-bold text-slate-900 text-center mb-4">
        Tentang Watermark Privasi
      </h2>
      <div className="text-sm text-slate-600 leading-relaxed text-justify">
        <p>
          Watermark Privasi adalah aplikasi web <strong>100% client-side</strong> yang dirancang
          untuk membantu Anda menambahkan tanda air (watermark) pada dokumen penting seperti KTP,
          SIM, paspor, atau berkas PDF tanpa harus mengunggahnya ke server mana pun.
        </p>
        <p>
          Seluruh proses pembacaan file, pemberian watermark, hingga ekspor kembali ke PNG, JPG,
          atau PDF dilakukan langsung di memori browser perangkat Anda. Metadata asli foto (seperti
          lokasi GPS dan tipe perangkat) juga otomatis terhapus saat file dirender ulang.
        </p>
      </div>
    </div>
  );
}
