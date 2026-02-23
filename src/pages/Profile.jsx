import { useEffect, useState } from 'react';
import { ExternalLink, Star, MapPin, Loader2, Instagram, Github, Mail, Phone, Code } from 'lucide-react';
import { supabase } from '../lib/supabase';

export default function Profile() {
  // 1. Kotak Kosong untuk Data Profil
  const [profil, setProfil] = useState(null);
  const [loading, setLoading] = useState(true);

  // 2. Sang Utusan Bekerja
  useEffect(() => {
    const ambilDataProfil = async () => {
      try {
        // Ambil data dari rak 'profile', dan karena isinya cuma 1 orang (kamu), kita pakai .single()
        const { data, error } = await supabase
          .from('profile')
          .select('*')
          .single();

        if (error) throw error;
        setProfil(data);
      } catch (error) {
        console.error("Gagal mengambil data profil:", error.message);
      } finally {
        setLoading(false);
      }
    };

    ambilDataProfil();
  }, []);

  return (
    <div className="bg-white min-h-screen pb-6">
      {loading || !profil ? (
        <div className="flex justify-center items-center h-screen pb-20">
          <Loader2 className="animate-spin text-teal-500" size={32} />
        </div>
      ) : (
        <>
          {/* Bagian Header / Cover */}
          <div className="h-32 bg-slate-900 relative">
            <div className="absolute -bottom-10 left-6">
              <img 
                src={profil.avatar_url} 
                alt={profil.full_name} 
                className="w-20 h-20 rounded-full border-4 border-white bg-slate-200 object-cover"
              />
            </div>
          </div>

          {/* Bagian Biodata yang Sudah Dinamis */}
          <div className="pt-12 px-6">
            <h1 className="text-2xl font-black text-slate-900">{profil.full_name}</h1>
            <p className="text-sm font-medium text-teal-600 mb-1">{profil.role}</p>
            
            <div className="flex items-center gap-1 text-xs text-slate-500 mb-4">
              <MapPin size={12} />
              <span>{profil.location}</span>
            </div>

            <p className="text-sm text-slate-600 leading-relaxed mb-4">
              {profil.bio}
            </p>

            {/* Tombol Aksi Cepat */}
            <div className="flex gap-3 mb-8">
              <button className="flex-1 bg-slate-900 text-white py-2.5 rounded-xl text-sm font-semibold hover:bg-slate-800 transition-colors">
                Hire Me
              </button>
              <button className="flex items-center justify-center gap-2 bg-slate-100 text-slate-700 py-2.5 px-4 rounded-xl text-sm font-semibold hover:bg-slate-200 transition-colors">
                <ExternalLink size={16} />
                Portofolio
              </button>
            </div>

            {/* Social Links & Contact */}
            <div className="border-t border-slate-100 py-6">
              <h2 className="text-sm font-bold text-slate-800 mb-4">Kontak & Sosial Media</h2>
              <div className="space-y-3">
                {/* Email */}
                {profil.email && (
                  <a href={`mailto:${profil.email}`} className="flex items-center gap-3 p-3 bg-slate-50 rounded-xl hover:bg-slate-100 transition-colors group">
                    <div className="bg-white p-2.5 rounded-lg group-hover:bg-blue-50">
                      <Mail size={18} className="text-blue-500" />
                    </div>
                    <div className="flex-1">
                      <p className="text-xs text-slate-500">Email</p>
                      <p className="text-sm font-semibold text-slate-800 truncate">{profil.email}</p>
                    </div>
                    <ExternalLink size={16} className="text-slate-400" />
                  </a>
                )}

                {/* Phone */}
                {profil.phone && (
                  <a href={`tel:${profil.phone}`} className="flex items-center gap-3 p-3 bg-slate-50 rounded-xl hover:bg-slate-100 transition-colors group">
                    <div className="bg-white p-2.5 rounded-lg group-hover:bg-green-50">
                      <Phone size={18} className="text-green-500" />
                    </div>
                    <div className="flex-1">
                      <p className="text-xs text-slate-500">Telepon</p>
                      <p className="text-sm font-semibold text-slate-800">{profil.phone}</p>
                    </div>
                    <ExternalLink size={16} className="text-slate-400" />
                  </a>
                )}

                {/* Instagram */}
                {profil.instagram_url && (
                  <a href={profil.instagram_url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 p-3 bg-slate-50 rounded-xl hover:bg-slate-100 transition-colors group">
                    <div className="bg-white p-2.5 rounded-lg group-hover:bg-pink-50">
                      <Instagram size={18} className="text-pink-500" />
                    </div>
                    <div className="flex-1">
                      <p className="text-xs text-slate-500">Instagram</p>
                      <p className="text-sm font-semibold text-slate-800 truncate">{profil.instagram_url}</p>
                    </div>
                    <ExternalLink size={16} className="text-slate-400" />
                  </a>
                )}

                {/* GitHub */}
                {profil.github_url && (
                  <a href={profil.github_url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 p-3 bg-slate-50 rounded-xl hover:bg-slate-100 transition-colors group">
                    <div className="bg-white p-2.5 rounded-lg group-hover:bg-slate-800 group-hover:bg-opacity-10">
                      <Github size={18} className="text-slate-800" />
                    </div>
                    <div className="flex-1">
                      <p className="text-xs text-slate-500">GitHub</p>
                      <p className="text-sm font-semibold text-slate-800 truncate">{profil.github_url}</p>
                    </div>
                    <ExternalLink size={16} className="text-slate-400" />
                  </a>
                )}

                {/* Skill / Tech Stack */}
                {profil.tech_stack && (
                  <div className="flex items-start gap-3 p-3 bg-slate-50 rounded-xl">
                    <div className="bg-white p-2.5 rounded-lg">
                      <Code size={18} className="text-purple-500" />
                    </div>
                    <div className="flex-1">
                      <p className="text-xs text-slate-500 mb-2">Tech Stack</p>
                      <div className="flex flex-wrap gap-2">
                        {profil.tech_stack.split(',').map((tech, idx) => (
                          <span key={idx} className="bg-purple-100 text-purple-700 text-xs px-2.5 py-1 rounded-full font-semibold">
                            {tech.trim()}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Highlight Stats / Testimoni Mini (Ini bisa dibiarkan statis dulu atau dibuatkan tabel terpisah nanti jika mau) */}
            <div className="border-t border-slate-100 pt-6">
              <h2 className="text-sm font-bold text-slate-800 mb-4">Kenapa Memilih Saya?</h2>
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-slate-50 p-3 rounded-xl border border-slate-100">
                  <Star className="text-teal-500 mb-2" size={20} />
                  <div className="font-bold text-slate-800">100%</div>
                  <div className="text-[10px] text-slate-500">Tepat Waktu</div>
                </div>
                <div className="bg-slate-50 p-3 rounded-xl border border-slate-100">
                  <div className="font-black text-teal-500 text-xl mb-1">{'</>'}</div>
                  <div className="font-bold text-slate-800">Clean Code</div>
                  <div className="text-[10px] text-slate-500">Mudah di-maintain</div>
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}