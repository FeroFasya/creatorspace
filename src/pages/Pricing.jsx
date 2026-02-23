import { useEffect, useState } from 'react';
import { CheckCircle2, MessageCircle, Loader2 } from 'lucide-react';
import { supabase } from '../lib/supabase'; // Memanggil Kunci Brankas

export default function Pricing() {
  // 1. Kotak Kosong untuk Data Layanan
  const [paketLayanan, setPaketLayanan] = useState([]);
  const [loading, setLoading] = useState(true);

  // 2. Mengirim Sang Utusan
  useEffect(() => {
    const ambilData = async () => {
      try {
        // "Hai Penjaga Arsip, berikan semua isi rak 'services'!"
        // Kita urutkan berdasarkan waktu dibuat agar Basic muncul duluan
        const { data, error } = await supabase
          .from('services')
          .select('*')
          .order('created_at', { ascending: true });

        if (error) throw error;
        
        setPaketLayanan(data);
      } catch (error) {
        console.error("Gagal mengambil arsip layanan:", error.message);
      } finally {
        setLoading(false); 
      }
    };

    ambilData();
  }, []);

  // Fungsi CTA WhatsApp (Tetap sama)
  const tanganiKlikWA = (namaPaket) => {
    const noWA = '6281234567890'; // Nanti ganti dengan nomormu
    const pesan = `Halo Feroga, saya tertarik dengan layanan paket ${namaPaket} dari portofolio Anda. Boleh diskusi lebih lanjut?`;
    window.open(`https://wa.me/${noWA}?text=${encodeURIComponent(pesan)}`, '_blank');
  };

  return (
    <div className="bg-slate-50 min-h-screen pb-8 p-4">
      {/* Header */}
      <div className="text-center mb-6 mt-4">
        <h1 className="text-2xl font-bold text-slate-800">Pilih Paket Layananku</h1>
        <p className="text-slate-500 text-sm mt-1">Transparan, tanpa biaya tersembunyi.</p>
      </div>

      {/* 3. Menampilkan Hasil Kerja Utusan */}
      {loading ? (
        <div className="flex justify-center items-center py-20">
          <Loader2 className="animate-spin text-teal-500" size={32} />
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          {paketLayanan.map((paket) => (
            <div key={paket.id} className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100 relative overflow-hidden">
              
              {/* Pita khusus untuk paket Premium/Exclusive */}
              {(paket.package_name === 'Premium' || paket.package_name === 'Exclusive') && (
                <div className="absolute top-0 right-0 bg-teal-500 text-white text-[10px] font-bold px-3 py-1 rounded-bl-lg">
                  Paling Laris
                </div>
              )}
              
              <h2 className="text-lg font-bold text-slate-800">{paket.package_name}</h2>
              <p className="text-xs text-slate-500 mb-3">{paket.description}</p>
              {/* Harga dengan margin bawah yang dikurangi sedikit */}
              <div className="text-2xl font-black text-slate-900 mb-2">{paket.price}</div>

              {/* Label "Best For" dengan gaya Badge elegan */}
              {/* Kita pakai && agar labelnya hanya muncul kalau datanya diisi di Supabase */}
              {paket.bestfor && (
              <div className="inline-block bg-teal-50 text-teal-700 border border-teal-100 text-xs font-semibold px-3 py-1.5 rounded-lg mb-5">
                Target: {paket.bestfor}
              </div>
              )}

              {/* List Fitur (Karena di Supabase kita simpan sebagai JSONB, React otomatis membacanya sebagai Array) */}
              <ul className="flex flex-col gap-2 mb-5">
                {paket.features && paket.features.map((fitur, index) => (
                  <li key={index} className="flex items-center gap-2 text-sm text-slate-700">
                    <CheckCircle2 size={16} className="text-teal-500" />
                    <span>{fitur}</span>
                  </li>
                ))}
              </ul>

              {/* Tombol CTA WhatsApp */}
              <button 
                onClick={() => tanganiKlikWA(paket.package_name)}
                className="w-full flex items-center justify-center gap-2 bg-slate-900 hover:bg-slate-800 text-white py-3 rounded-xl font-semibold transition-colors active:scale-95"
              >
                <MessageCircle size={18} />
                Pesan via WhatsApp
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}