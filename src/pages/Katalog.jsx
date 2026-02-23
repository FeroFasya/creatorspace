import { useEffect, useState } from 'react';
import { Grid3X3, Loader2 } from 'lucide-react';
import { supabase } from '../lib/supabase'; // Memanggil Kunci Brankas kita!

export default function Katalog() {
  // 1. Menyiapkan Kotak Kosong (State)
  const [karya, setKarya] = useState([]);
  const [loading, setLoading] = useState(true);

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
            <div key={item.id} className="relative group cursor-pointer aspect-square bg-slate-200">
              <img 
                // Perhatikan: sekarang kita memanggil item.image_url sesuai nama kolom di Supabase
                src={item.image_url} 
                alt={item.title} 
                className="w-full h-full object-cover"
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}