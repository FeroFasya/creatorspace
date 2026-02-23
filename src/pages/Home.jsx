import { useEffect, useState } from 'react';
import { ChevronRight, Loader2, X } from 'lucide-react'; // Tambah X untuk tombol tutup
import { Link } from 'react-router-dom';
import { supabase } from '../lib/supabase'; // Kunci Brankas

export default function Home() {
  // 1. Kotak Kosong
  const [stories, setStories] = useState([]);
  const [feeds, setFeeds] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // KEPINGAN BARU: Memori untuk mengingat Story mana yang sedang dibuka pengunjung
  const [viewingStory, setViewingStory] = useState(null);

  // 2. Sang Utusan Bekerja Mengambil 2 Data Sekaligus
  useEffect(() => {
    const ambilDataHome = async () => {
      try {
        const { data: dataStories, error: errorStories } = await supabase
          .from('stories')
          .select('*')
          .order('created_at', { ascending: true });

        if (errorStories) throw errorStories;
        
        const { data: dataFeeds, error: errorFeeds } = await supabase
          .from('feeds')
          .select('*')
          .order('created_at', { ascending: false });

        if (errorFeeds) throw errorFeeds;

        setStories(dataStories);
        setFeeds(dataFeeds);
      } catch (error) {
        console.error("Gagal mengambil data Home:", error.message);
      } finally {
        setLoading(false);
      }
    };

    ambilDataHome();
  }, []);

  return (
    <div className="bg-slate-50 min-h-screen pb-6">
      
      {/* Header Ala IG */}
      <div className="bg-white px-4 py-3 border-b border-slate-100 flex justify-between items-center sticky top-0 z-10">
        <h1 className="text-xl font-black text-slate-900 font-serif italic">CreatorSpace</h1>
      </div>

      {loading ? (
        <div className="flex justify-center items-center py-32">
          <Loader2 className="animate-spin text-teal-500" size={32} />
        </div>
      ) : (
        <>
          {/* Story Highlights (Bisa di-scroll ke samping) */}
          <div className="bg-white py-4 px-2 border-b border-slate-100">
            <div className="flex gap-4 overflow-x-auto pb-2 px-2" style={{ scrollbarWidth: 'none' }}>
              {stories.map(story => (
                <div 
                  key={story.id} 
                  // KEPINGAN BARU: Pasang pelatuk klik di sini
                  onClick={() => setViewingStory(story)}
                  className="flex flex-col items-center gap-1 flex-shrink-0 cursor-pointer hover:scale-105 transition-transform"
                >
                  <div className="w-16 h-16 rounded-full p-[2px] bg-gradient-to-tr from-yellow-400 to-fuchsia-600">
                    <img src={story.image_url} alt={story.name} className="w-full h-full rounded-full border-2 border-white object-cover" />
                  </div>
                  <span className="text-[10px] font-semibold text-slate-700">{story.name}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Feed Highlights */}
          <div className="flex flex-col gap-4 mt-2">
            {feeds.map(feed => (
              <div key={feed.id} className="bg-white border-y border-slate-100 pb-4">
                <div className="px-4 py-3 flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full bg-teal-500 text-white flex items-center justify-center text-xs font-bold">
                    {feed.author.charAt(0)}
                  </div>
                  <span className="font-bold text-sm text-slate-800">{feed.author}</span>
                </div>
                <img src={feed.image_url} alt={feed.title} className="w-full aspect-[4/3] object-cover" />
                <div className="px-4 pt-3">
                  <p className="text-sm text-slate-800"><span className="font-bold mr-2">{feed.author}</span>{feed.title}</p>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {/* Quick Action ke Katalog */}
      <div className="p-4 mt-2">
         <Link to="/katalog" className="flex items-center justify-between bg-slate-900 text-white p-4 rounded-xl shadow-sm hover:bg-slate-800 active:scale-95 transition-all">
            <div>
              <div className="font-bold text-sm">Lihat Semua Karya</div>
              <div className="text-xs text-slate-300">Jelajahi galeri lengkapku</div>
            </div>
            <ChevronRight size={20} className="text-teal-400" />
         </Link>
      </div>

      {/* --- KEPINGAN BARU: MODAL VIEW STORY UNTUK PENGUNJUNG --- */}
      {viewingStory && (
        <div className="fixed inset-0 z-[60] bg-black/95 flex flex-col animate-in fade-in duration-200">
          <div className="p-4 flex justify-between items-center bg-gradient-to-b from-black/60 to-transparent">
            <div className="flex items-center gap-2 text-white">
              <img src={viewingStory.image_url} className="w-8 h-8 rounded-full border border-white/50 object-cover" />
              <span className="font-bold text-sm">{viewingStory.name}</span>
            </div>
            <button 
              onClick={() => setViewingStory(null)} 
              className="text-white p-2 bg-white/10 rounded-full hover:bg-white/20 transition-colors"
            >
              <X size={20} />
            </button>
          </div>
          <div className="flex-1 flex items-center justify-center p-4 overflow-hidden">
            <img 
              // Prioritaskan gambar isi (content_url), kalau kosong pakai gambar sampul (image_url)
              src={viewingStory.content_url || viewingStory.image_url} 
              alt={viewingStory.name}
              className="max-w-full max-h-full object-contain rounded-xl" 
            />
          </div>
        </div>
      )}

    </div>
  );
}