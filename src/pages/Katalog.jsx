import { useEffect, useState } from 'react';
import { Grid3X3, Loader2, X, ShoppingCart, ExternalLink } from 'lucide-react';
import { supabase } from '../lib/supabase'; // Memanggil Kunci Brankas kita!

export default function Katalog() {
  // 1. Menyiapkan Kotak Kosong (State)
  const [karya, setKarya] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedItem, setSelectedItem] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // 2. Mengirim Sang Utusan (Effect)
  useEffect(() => {
    const ambilData = async () => {
      try {
        // "Hai Penjaga Arsip, berikan semua isi rak 'katalog'!"
        const { data, error } = await supabase
          .from('katalog')
          .select('*')
          .order('created_at', { ascending: false }); // Urutkan dari yang terbaru

        if (error) throw error;
        
        // Utusan menaruh data ke Kotak Kosong
        setKarya(data);
      } catch (error) {
        console.error("Gagal mengambil arsip:", error.message);
      } finally {
        // Utusan selesai bekerja, matikan efek loading
        setLoading(false); 
      }
    };

    ambilData();
  }, []); // Kurung siku kosong ini artinya: "Utusan hanya lari SATU KALI saat halaman ini dibuka"

  // Handler membuka modal
  const handleOpenModal = (item) => {
    setSelectedItem(item);
    setIsModalOpen(true);
  };

  // Handler menutup modal
  const handleCloseModal = () => {
    setIsModalOpen(false);
    setSelectedItem(null);
  };

  // Handler pesan
  const handlePesan = () => {
    alert(`Pesanan untuk "${selectedItem.title}" berhasil dikirim!`);
    handleCloseModal();
  };

  return (
    <div className="bg-white min-h-screen pb-6">
      {/* Header */}
      <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between sticky top-0 bg-white z-10">
        <h1 className="text-lg font-bold text-slate-800">Katalog Karya</h1>
        <Grid3X3 className="text-slate-800" size={20} />
      </div>

      {/* 3. Menampilkan Hasil Kerja Utusan */}
      {loading ? (
        // Kalau utusan masih berlari, tampilkan ikon berputar ini
        <div className="flex justify-center items-center py-20">
          <Loader2 className="animate-spin text-teal-500" size={32} />
        </div>
      ) : (
        // Kalau utusan sudah pulang membawa data, pajang datanya di Grid
        <div className="grid grid-cols-3 gap-1 mt-1">
          {karya.map((item) => (
            <div 
              key={item.id} 
              className="relative group cursor-pointer aspect-square bg-slate-200 transition-transform duration-200 hover:scale-105"
              onClick={() => handleOpenModal(item)}
            >
              <img 
                // Perhatikan: sekarang kita memanggil item.image_url sesuai nama kolom di Supabase
                src={item.image_url} 
                alt={item.title} 
                className="w-full h-full object-cover"
              />
              {/* Overlay hover effect */}
              <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex items-center justify-center">
                <div className="bg-white px-3 py-2 rounded-full text-sm font-semibold text-slate-700 flex items-center gap-2">
                  <ShoppingCart size={16} />
                  Lihat Detail
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal Detail Karya */}
      {isModalOpen && selectedItem && (
        <div className="fixed inset-0 z-50 flex items-end">
          {/* Backdrop */}
          <div 
            className="absolute inset-0 bg-black/40 backdrop-blur-sm"
            onClick={handleCloseModal}
          />

          {/* Modal Container */}
          <div className="relative w-full bg-white rounded-t-3xl shadow-2xl max-h-[65vh] overflow-y-auto animate-in slide-in-from-bottom duration-300">
            {/* Header Modal */}
            <div className="sticky top-0 bg-white border-b border-slate-100 px-4 py-4 flex items-center justify-between rounded-t-3xl">
              <h2 className="text-lg font-bold text-slate-800">{selectedItem.title}</h2>
              <button
                onClick={handleCloseModal}
                className="p-2 hover:bg-slate-100 rounded-full transition-colors"
              >
                <X size={20} className="text-slate-600" />
              </button>
            </div>

            {/* Gambar Container dengan Scroll */}
            <div className="w-full max-h-96 overflow-y-auto overflow-x-hidden">
              <div className="rounded-2xl">
                <img 
                  src={selectedItem.image_url} 
                  alt={selectedItem.title}
                  className="w-full h-auto"
                />
              </div>
            </div>

            {/* Content Modal */}
            <div className="px-4 py-6 pb-24">

              {/* Info Karya */}
              <div className="space-y-5">
                {/* Nama */}
                <div>
                  <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2">Nama Karya</h3>
                  <p className="text-lg font-bold text-slate-800">{selectedItem.title}</p>
                </div>

                {/* Deskripsi */}
                {selectedItem.description && (
                  <div>
                    <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2">Deskripsi</h3>
                    <p className="text-base text-slate-700 leading-relaxed">{selectedItem.description}</p>
                  </div>
                )}

                {/* Harga Estimasi */}
                <div>
                  <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2">Harga Estimasi</h3>
                  <div className="inline-block bg-teal-50 px-4 py-2 rounded-full">
                    <p className="text-2xl font-bold text-teal-600">
                      {selectedItem.harga ? new Intl.NumberFormat('id-ID', {
                        style: 'currency',
                        currency: 'IDR',
                        minimumFractionDigits: 0
                      }).format(selectedItem.harga) : '-'}
                    </p>
                  </div>
                </div>
              </div>

              {/* Button Pesan */}
              <button
                onClick={handlePesan}
                className="w-full mt-8 bg-gradient-to-r from-teal-500 to-cyan-500 text-white font-bold py-3 rounded-xl shadow-lg hover:shadow-xl transition-all duration-200 active:scale-95 flex items-center justify-center gap-2"
              >
                <ShoppingCart size={20} />
                Pesan yang Seperti Ini
              </button>

              {/* Tombol Kunjungi Website Live (Hanya muncul jika link_proyek diisi di Supabase) */}
                {selectedItem.link_proyek && (
                <a 
                    href={selectedItem.link_proyek} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="w-full mt-3 bg-white border-2 border-slate-200 text-slate-700 font-bold py-3 rounded-xl hover:bg-slate-50 hover:border-slate-300 transition-all duration-200 active:scale-95 flex items-center justify-center gap-2"
                >
                    <ExternalLink size={20} />
                    Kunjungi Website Live
                </a>
                )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}