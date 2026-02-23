import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { LogOut, Loader2, Grid3X3, Tags, Plus, Trash2, Edit, UploadCloud, User, Home as HomeIcon } from 'lucide-react';

export default function Admin() {
  const [session, setSession] = useState(null);
  const [loadingAuth, setLoadingAuth] = useState(true);
  const [activeTab, setActiveTab] = useState('katalog');
  
  // --- STATE KATALOG ---
  const [katalogData, setKatalogData] = useState([]);
  const [loadingKatalog, setLoadingKatalog] = useState(false);
  const [showFormKatalog, setShowFormKatalog] = useState(false);
  const [imageFile, setImageFile] = useState(null); 
  const [formDataKatalog, setFormDataKatalog] = useState({ title: '', description: '', category: '', harga: '', link_proyek: '' });
  const [editingIdKatalog, setEditingIdKatalog] = useState(null); // Penyimpan ID yang sedang diedit

  // --- STATE LAYANAN (SERVICES) ---
  const [layananData, setLayananData] = useState([]);
  const [loadingLayanan, setLoadingLayanan] = useState(false);
  const [showFormLayanan, setShowFormLayanan] = useState(false);
  const [formDataLayanan, setFormDataLayanan] = useState({ package_name: '', price: '', description: '', features: '', bestfor: '' });
  const [editingIdLayanan, setEditingIdLayanan] = useState(null); // Penyimpan ID Layanan
  
  // --- STATE PROFIL ---
  const [profilData, setProfilData] = useState({ id: '', full_name: '', role: '', location: '', bio: '', avatar_url: '', instagram_url: '', github_url: '', email: '' });
  const [loadingProfil, setLoadingProfil] = useState(false);
  const [avatarFile, setAvatarFile] = useState(null);

  // --- STATE BERANDA (STORIES & FEEDS) ---
  const [storiesData, setStoriesData] = useState([]);
  const [feedsData, setFeedsData] = useState([]);
  const [loadingBeranda, setLoadingBeranda] = useState(false);
  
  const [showFormStory, setShowFormStory] = useState(false);
  const [storyFile, setStoryFile] = useState(null);
  const [storyContentFile, setStoryContentFile] = useState(null); // KEPINGAN BARU: Untuk gambar isi di dalam
  const [storyName, setStoryName] = useState('');

  const [viewingStory, setViewingStory] = useState(null); // KEPINGAN BARU: Mengingat story mana yang sedang dibuka (Modal)

  const [showFormFeed, setShowFormFeed] = useState(false);
  const [feedFile, setFeedFile] = useState(null);
  const [feedData, setFeedData] = useState({ title: '', author: 'Feroga' });

  const navigate = useNavigate();

  useEffect(() => {
    const cekKunci = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) navigate('/login');
      else setSession(session);
      setLoadingAuth(false);
    };
    cekKunci();
  }, [navigate]);

  // --- FUNGSI TARIK DATA ---
  const fetchKatalog = async () => {
    setLoadingKatalog(true);
    const { data } = await supabase.from('katalog').select('*').order('created_at', { ascending: false });
    setKatalogData(data || []);
    setLoadingKatalog(false);
  };

  const fetchLayanan = async () => {
    setLoadingLayanan(true);
    const { data } = await supabase.from('services').select('*').order('created_at', { ascending: true });
    setLayananData(data || []);
    setLoadingLayanan(false);
  };

  // --- KEPINGAN YANG KAMU LUPAKAN: FUNGSI TARIK DATA BERANDA ---
  const fetchBeranda = async () => {
    setLoadingBeranda(true);
    // Tarik data stories
    const { data: sData } = await supabase.from('stories').select('*').order('created_at', { ascending: false });
    // Tarik data feeds
    const { data: fData } = await supabase.from('feeds').select('*').order('created_at', { ascending: false });
    
    setStoriesData(sData || []);
    setFeedsData(fData || []);
    setLoadingBeranda(false);
  };

  useEffect(() => {
    if (session) {
      if (activeTab === 'katalog') fetchKatalog();
      if (activeTab === 'layanan') fetchLayanan();
      if (activeTab === 'profil') fetchProfil();
        if (activeTab === 'beranda') fetchBeranda(); // Tarik data beranda saat tab beranda aktif
    }
  }, [session, activeTab]);

  // --- KEPINGAN YANG KAMU LUPAKAN: MESIN UPLOAD OTOMATIS ---
  const uploadImage = async (file, prefix) => {
    const fileName = `${prefix}-${Math.random()}.${file.name.split('.').pop()}`;
    const { error } = await supabase.storage.from('katalogs').upload(fileName, file);
    if (error) throw error;
    const { data } = supabase.storage.from('katalogs').getPublicUrl(fileName);
    return data.publicUrl;
  };

  // --- FUNGSI SUBMIT KATALOG (CREATE & UPDATE) ---
  const handleSubmitKatalog = async (e) => {
    e.preventDefault();
    
    // Kalau tambah baru, wajib ada gambar. Kalau edit, gambar boleh kosong
    if (!editingIdKatalog && !imageFile) return alert('Pilih gambar dulu, Fero!');
    
    setLoadingKatalog(true);
    try {
      let finalImageUrl = null;

      // Kalau Fero memilih gambar baru, upload ke ember
      if (imageFile) {
        finalImageUrl = await uploadImage(imageFile, 'katalog');
      }

      if (editingIdKatalog) {
        // 🔄 MODE EDIT
        const updateData = {
          title: formDataKatalog.title,
          description: formDataKatalog.description,
          category: formDataKatalog.category,
          harga: formDataKatalog.harga ? parseInt(formDataKatalog.harga) : null,
          link_proyek: formDataKatalog.link_proyek
        };
        // Kalau ada gambar baru, timpa URL lamanya
        if (finalImageUrl) updateData.image_url = finalImageUrl;

        const { error } = await supabase.from('katalog').update(updateData).eq('id', editingIdKatalog);
        if (error) throw error;
        alert('Karya berhasil direvisi! ✨');
      } else {
        // ➕ MODE TAMBAH BARU
        const { error } = await supabase.from('katalog').insert([{
          title: formDataKatalog.title,
          description: formDataKatalog.description,
          category: formDataKatalog.category,
          harga: formDataKatalog.harga ? parseInt(formDataKatalog.harga) : null,
          image_url: finalImageUrl,
          link_proyek: formDataKatalog.link_proyek
        }]);
        if (error) throw error;
        alert('Karya sukses ditambahkan! 🚀');
      }

      // Bersihkan meja kerja
      setShowFormKatalog(false);
      setImageFile(null); // <-- Ubah juga di sini
      setEditingIdKatalog(null);
      setFormDataKatalog({ title: '', description: '', category: '', harga: '', link_proyek: '', image_url: '' });
      fetchKatalog(); 
    } catch (err) { 
      alert(`Gagal: ${err.message}`); 
    } finally { 
      setLoadingKatalog(false); 
    }
  };

  // --- FUNGSI HAPUS KATALOG (DELETE) ---
  const handleDeleteKatalog = async (id) => {
    // Memunculkan peringatan dulu agar tidak salah hapus
    const konfirmasi = window.confirm('Kamu yakin ingin memusnahkan karya ini dari brankas, Fero?');
    if (!konfirmasi) return;

    setLoadingKatalog(true);
    try {
      // Sang Utusan langsung menembak mati data berdasarkan ID-nya
      const { error } = await supabase.from('katalog').delete().eq('id', id);
      if (error) throw error;
      
      alert('Karya berhasil dimusnahkan! 💥');
      fetchKatalog(); // Refresh tampilan
    } catch (error) {
      alert(`Gagal menghapus: ${error.message}`);
    } finally {
      setLoadingKatalog(false);
    }
  };

  // --- FUNGSI MENGISI FORM EDIT KATALOG ---
  const handleEditKatalog = (item) => {
    setEditingIdKatalog(item.id); 
    setFormDataKatalog({
      title: item.title,
      description: item.description || '',
      category: item.category || '',
      harga: item.harga || '',
      link_proyek: item.link_proyek || '',
      image_url: item.image_url // <--- Tambahkan baris ini untuk mengingat gambar lama!
    });
    setShowFormKatalog(true); 
    window.scrollTo({ top: 0, behavior: 'smooth' }); 
  };

  // --- FUNGSI SUBMIT LAYANAN (CREATE & UPDATE) ---
  const handleSubmitLayanan = async (e) => {
    e.preventDefault();
    setLoadingLayanan(true);
    try {
      // SIHIR PELIPAT KERTAS: Teks dengan Enter diubah jadi Array JSON yang rapi
      const featuresArray = formDataLayanan.features.split('\n').map(f => f.trim()).filter(f => f !== '');

      if (editingIdLayanan) {
        // 🔄 MODE EDIT (UPDATE)
        const { error } = await supabase.from('services').update({
          package_name: formDataLayanan.package_name,
          price: formDataLayanan.price,
          description: formDataLayanan.description,
          features: featuresArray,
          bestfor: formDataLayanan.bestfor
        }).eq('id', editingIdLayanan);
        
        if (error) throw error;
        alert('Paket Layanan berhasil direvisi! ✨');
      } else {
        // ➕ MODE TAMBAH BARU (INSERT)
        const { error } = await supabase.from('services').insert([{
          package_name: formDataLayanan.package_name,
          price: formDataLayanan.price,
          description: formDataLayanan.description,
          features: featuresArray,
          bestfor: formDataLayanan.bestfor
        }]);
        
        if (error) throw error;
        alert('Paket Layanan sukses ditambahkan! 💼');
      }

      // Bersihkan meja kerja
      setShowFormLayanan(false); 
      setEditingIdLayanan(null); // Jangan lupa kosongkan ID-nya!
      setFormDataLayanan({ package_name: '', price: '', description: '', features: '', bestfor: '' });
      fetchLayanan(); 
    } catch (error) { 
      alert(`Gagal: ${error.message}`); 
    } finally { 
      setLoadingLayanan(false); 
    }
  };

  // --- FUNGSI MENGISI FORM EDIT LAYANAN ---
  const handleEditLayanan = (item) => {
    setEditingIdLayanan(item.id);
    setFormDataLayanan({
      package_name: item.package_name,
      price: item.price,
      description: item.description || '',
      // SIHIR PEMBUKA LIPATAN: Array JSON diubah kembali jadi teks pakai Enter (\n)
      features: item.features ? item.features.join('\n') : '', 
      bestfor: item.bestfor || ''
    });
    setShowFormLayanan(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // --- FUNGSI HAPUS LAYANAN (DELETE) ---
  const handleDeleteLayanan = async (id) => {
    const konfirmasi = window.confirm('Kamu yakin ingin memusnahkan paket layanan ini, Fero?');
    if (!konfirmasi) return;

    setLoadingLayanan(true);
    try {
      const { error } = await supabase.from('services').delete().eq('id', id);
      if (error) throw error;
      
      alert('Paket Layanan berhasil dimusnahkan! 💥');
      fetchLayanan();
    } catch (error) {
      alert(`Gagal menghapus: ${error.message}`);
    } finally {
      setLoadingLayanan(false);
    }
  };

  // --- FUNGSI SUBMIT BERANDA ---
  // --- FUNGSI SUBMIT STORY (DUA GAMBAR SEKALIGUS) ---
  const handleSubmitStory = async (e) => {
    e.preventDefault();
    if (!storyFile || !storyContentFile) return alert('Pilih KEDUA foto Story dulu (Sampul & Isi)!');
    setLoadingBeranda(true);
    
    try {
      // 1. Upload foto sampul luar
      const thumbUrl = await uploadImage(storyFile, 'story-thumb');
      // 2. Upload foto konten dalam
      const contentUrl = await uploadImage(storyContentFile, 'story-content');
      
      // 3. Masukkan dua resi itu ke database
      await supabase.from('stories').insert([{ 
        name: storyName, 
        image_url: thumbUrl, 
        content_url: contentUrl 
      }]);
      
      alert('Highlight Story berhasil ditambahkan! ✨');
      setShowFormStory(false); 
      setStoryFile(null); 
      setStoryContentFile(null); 
      setStoryName(''); 
      fetchBeranda();
    } catch (err) { 
      alert(err.message); 
    } finally { 
      setLoadingBeranda(false); 
    }
  };

  const handleSubmitFeed = async (e) => {
    e.preventDefault();
    if (!feedFile) return alert('Pilih foto Feed dulu!');
    setLoadingBeranda(true);
    try {
      const publicUrl = await uploadImage(feedFile, 'feed');
      await supabase.from('feeds').insert([{ title: feedData.title, author: feedData.author, image_url: publicUrl }]);
      setShowFormFeed(false); setFeedFile(null); setFeedData({ title: '', author: 'Feroga' }); fetchBeranda();
    } catch (err) { alert(err.message); } finally { setLoadingBeranda(false); }
  };

  const fetchProfil = async () => {
    setLoadingProfil(true);
    // Kita ambil baris pertama saja karena profil cuma ada satu
    const { data } = await supabase.from('profile').select('*').limit(1).single();
    if (data) setProfilData(data);
    setLoadingProfil(false);
  };

  // Panggil fetchProfil di dalam useEffect saat tab profil aktif
  useEffect(() => {
    if (session) {
      if (activeTab === 'katalog') fetchKatalog();
      if (activeTab === 'layanan') fetchLayanan();
      if (activeTab === 'profil') fetchProfil();
    }
  }, [session, activeTab]);

  const handleUpdateProfil = async (e) => {
    e.preventDefault();
    setLoadingProfil(true);
    try {
      let finalAvatarUrl = profilData.avatar_url;

      // Kalau ada foto avatar baru yang dipilih, Sang Utusan lari ke gudang dulu!
      if (avatarFile) {
        const fileExt = avatarFile.name.split('.').pop();
        const fileName = `avatar-${Math.random()}.${fileExt}`; // Beri nama khusus avatar
        
        // Upload ke ember 'katalogs'
        const { error: uploadError } = await supabase.storage.from('katalogs').upload(fileName, avatarFile);
        if (uploadError) throw uploadError;
        
        // Ambil resi URL
        const { data: urlData } = supabase.storage.from('katalogs').getPublicUrl(fileName);
        finalAvatarUrl = urlData.publicUrl;
      }

      // Setelah itu baru update laci profile
      const { error } = await supabase.from('profile').update({
        full_name: profilData.full_name,
        role: profilData.role,
        location: profilData.location,
        bio: profilData.bio,
        avatar_url: finalAvatarUrl, // Masukkan URL yang baru (atau yang lama kalau ga diganti)
        instagram_url: profilData.instagram_url,
        github_url: profilData.github_url,
        email: profilData.email
      }).eq('id', profilData.id);

      if (error) throw error;
      alert('Profil berhasil diperbarui! ✨');
      setAvatarFile(null); // Kosongkan file setelah sukses
      fetchProfil(); // Refresh UI
      
    } catch (error) { alert(`Gagal: ${error.message}`); } 
    finally { setLoadingProfil(false); }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate('/login');
  };

  if (loadingAuth) return <div className="min-h-screen flex justify-center items-center bg-slate-50"><Loader2 className="animate-spin text-teal-500" size={32} /></div>;

  return (
    <div className="min-h-screen bg-slate-50 pb-32 relative">
      <div className="bg-white px-5 py-4 border-b border-slate-100 flex justify-between items-center sticky top-0 z-10 shadow-sm">
        <h1 className="text-xl font-black text-slate-900 font-serif italic">Ruang Kendali</h1>
        <button onClick={handleLogout} className="text-red-500 hover:bg-red-50 p-2 rounded-full transition-colors"><LogOut size={20} /></button>
      </div>

      <div className="p-5 pt-6">
        <div className="flex justify-between items-end mb-6">
          <div>
            <h2 className="text-2xl font-black text-slate-800 mb-1">Super Admin</h2>
            <p className="text-sm text-slate-500">Kelola data <span className="font-bold text-teal-600 uppercase">{activeTab}</span>.</p>
          </div>
        </div>

        {/* --- TAB KATALOG --- */}
        {activeTab === 'katalog' && (
          <>
            {!showFormKatalog && (
              <button onClick={() => setShowFormKatalog(true)} className="w-full bg-slate-900 hover:bg-slate-800 text-white font-bold py-3.5 rounded-2xl shadow-lg flex items-center justify-center gap-2 mb-6">
                <Plus size={20} /> Tambah Karya Baru
              </button>
            )}

            {showFormKatalog && (
              <div className="bg-white rounded-3xl shadow-sm border border-slate-200 p-6 mb-6">
                <h3 className="font-bold text-lg mb-4">{editingIdKatalog ? 'Revisi Karya' : 'Detail Karya Baru'}</h3>
                <form onSubmit={handleSubmitKatalog} className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Upload Gambar *</label>
                    <div className="relative border-2 border-dashed border-slate-300 rounded-xl p-4 flex flex-col items-center bg-slate-50 overflow-hidden">
                      
                      {/* Logika Preview Cerdas */}
                      {imageFile ? (
                        <span className="text-sm font-medium text-slate-600 z-10">{imageFile.name}</span>
                      ) : formDataKatalog.image_url ? (
                        <img src={formDataKatalog.image_url} alt="Preview" className="h-24 w-full object-cover rounded-lg z-10 opacity-60" />
                      ) : (
                        <>
                          <UploadCloud size={32} className="text-teal-500 mb-2 z-10" />
                          <span className="text-sm font-medium text-slate-600 z-10">Pilih gambar...</span>
                        </>
                      )}
                      
                      {editingIdKatalog && !imageFile && (
                        <span className="absolute inset-0 flex items-center justify-center font-bold text-slate-800 z-10 bg-white/40 backdrop-blur-[1px] pointer-events-none">
                          Klik untuk ganti gambar
                        </span>
                      )}

                      <input type="file" accept="image/*" onChange={(e) => setImageFile(e.target.files[0])} className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-20" />
                    </div>
                  </div>
                  <input type="text" required value={formDataKatalog.title} onChange={e => setFormDataKatalog({...formDataKatalog, title: e.target.value})} className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-sm" placeholder="Judul Karya *" />
                  <div className="grid grid-cols-2 gap-4">
                    <input type="text" value={formDataKatalog.category} onChange={e => setFormDataKatalog({...formDataKatalog, category: e.target.value})} className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-sm" placeholder="Kategori" />
                    <input type="number" value={formDataKatalog.harga} onChange={e => setFormDataKatalog({...formDataKatalog, harga: e.target.value})} className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-sm" placeholder="Harga (Angka)" />
                  </div>
                  <textarea value={formDataKatalog.description} onChange={e => setFormDataKatalog({...formDataKatalog, description: e.target.value})} className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-sm h-24" placeholder="Deskripsi..." />
                  <input type="url" value={formDataKatalog.link_proyek} onChange={e => setFormDataKatalog({...formDataKatalog, link_proyek: e.target.value})} className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-sm" placeholder="Link Proyek Live" />
                  
                  <div className="flex gap-3 pt-2">
                    <button type="button" onClick={() => { setShowFormKatalog(false); setEditingIdKatalog(null); setImageFileKatalog(null); }} className="flex-1 p-3 font-bold text-slate-500 bg-slate-100 rounded-xl">Batal</button>
                    <button type="submit" disabled={loadingKatalog} className="flex-1 p-3 font-bold text-white bg-teal-500 rounded-xl flex justify-center items-center">
                      {loadingKatalog ? <Loader2 className="animate-spin" size={20} /> : 'Simpan'}
                    </button>
                    
                  </div>
                </form>
              </div>
            )}

            <div className="space-y-3">
              {loadingKatalog ? <div className="flex justify-center p-10"><Loader2 className="animate-spin text-teal-500" /></div> : 
               katalogData.map(item => (
                <div key={item.id} className="bg-white p-4 rounded-2xl border border-slate-100 flex gap-4 items-center">
                  <img src={item.image_url} alt={item.title} className="w-16 h-16 rounded-xl object-cover bg-slate-100" />
                  <div className="flex-1"><h4 className="font-bold text-sm">{item.title}</h4></div>
                    <button onClick={() => handleDeleteKatalog(item.id)} className="p-2 text-red-500 bg-red-50 rounded-lg"><Trash2 size={16} /></button>
                    <button onClick={() => handleEditKatalog(item)} className="p-2 text-blue-500 bg-blue-50 rounded-lg"><Edit size={16} /></button>
                </div>
              ))}

            </div>
          </>
        )}

        {/* --- TAB LAYANAN (SERVICES) --- */}
        {activeTab === 'layanan' && (
          <>
            {!showFormLayanan && (
              <button onClick={() => setShowFormLayanan(true)} className="w-full bg-slate-900 hover:bg-slate-800 text-white font-bold py-3.5 rounded-2xl shadow-lg flex items-center justify-center gap-2 mb-6">
                <Plus size={20} /> Tambah Paket Layanan
              </button>
            )}

            {showFormLayanan && (
              <div className="bg-white rounded-3xl shadow-sm border border-slate-200 p-6 mb-6">
                <h3 className="font-bold text-lg mb-4">{editingIdLayanan ? 'Revisi Paket Layanan' : 'Detail Paket Layanan'}</h3>
                <form onSubmit={handleSubmitLayanan} className="space-y-4">
                  <input type="text" required value={formDataLayanan.package_name} onChange={e => setFormDataLayanan({...formDataLayanan, package_name: e.target.value})} className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-sm" placeholder="Nama Paket (Misal: Premium) *" />
                  <input type="text" required value={formDataLayanan.price} onChange={e => setFormDataLayanan({...formDataLayanan, price: e.target.value})} className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-sm" placeholder="Harga (Misal: Rp 1.500.000) *" />
                  <input type="text" value={formDataLayanan.bestfor} onChange={e => setFormDataLayanan({...formDataLayanan, bestfor: e.target.value})} className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-sm" placeholder="Cocok Untuk (Misal: UMKM, Pelajar)" />
                  <textarea value={formDataLayanan.description} onChange={e => setFormDataLayanan({...formDataLayanan, description: e.target.value})} className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-sm h-20" placeholder="Deskripsi Singkat Paket..." />
                  
                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Daftar Fitur (Pisahkan dengan Enter)</label>
                    <textarea value={formDataLayanan.features} onChange={e => setFormDataLayanan({...formDataLayanan, features: e.target.value})} className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-sm h-32" placeholder="Misal:&#10;Desain 3 Halaman&#10;Revisi 2x&#10;Hosting Gratis 1 Bulan" />
                  </div>

                  <div className="flex gap-3 pt-2">
                    <button type="button" onClick={() => { setShowFormLayanan(false); setEditingIdLayanan(null); }} className="flex-1 p-3 font-bold text-slate-500 bg-slate-100 rounded-xl">Batal</button>
                    <button type="submit" disabled={loadingLayanan} className="flex-1 p-3 font-bold text-white bg-teal-500 rounded-xl flex justify-center items-center">
                      {loadingLayanan ? <Loader2 className="animate-spin" size={20} /> : 'Simpan Paket'}
                    </button>
                  </div>
                </form>
              </div>
            )}

            <div className="space-y-3">
              {loadingLayanan ? <div className="flex justify-center p-10"><Loader2 className="animate-spin text-teal-500" /></div> : 
               layananData.map(item => (
                <div key={item.id} className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm">
                  <div className="flex justify-between items-start mb-2">
                    <h4 className="font-bold text-lg text-slate-800">{item.package_name}</h4>
                    <span className="font-bold text-teal-600">{item.price}</span>
                  </div>
                  <p className="text-xs text-slate-500 mb-3">{item.description}</p>
                  <div className="flex gap-2">
                    <button onClick={() => handleEditLayanan(item)} className="p-2 text-blue-500 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors"><Edit size={16} /></button>
                    <button onClick={() => handleDeleteLayanan(item.id)} className="p-2 text-red-500 bg-red-50 hover:bg-red-100 rounded-lg transition-colors"><Trash2 size={16} /></button>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}

        {/* --- TAB PROFIL --- */}
        {activeTab === 'profil' && (
          <div className="bg-white rounded-3xl shadow-sm border border-slate-200 p-6">
            <h3 className="font-bold text-lg mb-4">Pengaturan Profil Utama</h3>
            
            {loadingProfil ? <div className="flex justify-center py-10"><Loader2 className="animate-spin text-teal-500" /></div> : (
              <form onSubmit={handleUpdateProfil} className="space-y-4">
                <div className="flex gap-4 items-center mb-6">
                  <div className="relative group">
                    {/* Tampilkan preview gambar yang baru dipilih, atau gambar lama */}
                    <img 
                      src={avatarFile ? URL.createObjectURL(avatarFile) : (profilData.avatar_url || 'https://placehold.co/100')} 
                      alt="Avatar" 
                      className="w-20 h-20 rounded-full object-cover border-4 border-slate-100 shadow-sm" 
                    />
                    {/* Tombol gaib yang muncul saat di-hover */}
                    <div className="absolute inset-0 bg-slate-900/40 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer">
                      <UploadCloud size={20} className="text-white" />
                      <input 
                        type="file" 
                        accept="image/*" 
                        onChange={(e) => setAvatarFile(e.target.files[0])} 
                        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" 
                      />
                    </div>
                  </div>
                  <div className="flex-1">
                    <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Foto Profil</label>
                    <p className="text-xs text-slate-400">Ketuk/klik foto di samping untuk mengunggah avatar baru dari perangkatmu.</p>
                  </div>
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Nama Lengkap</label>
                    <input type="text" value={profilData.full_name} onChange={e => setProfilData({...profilData, full_name: e.target.value})} className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-sm" />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Peran / Role</label>
                    <input type="text" value={profilData.role} onChange={e => setProfilData({...profilData, role: e.target.value})} className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-sm" placeholder="Misal: Web Developer" />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Lokasi</label>
                    <input type="text" value={profilData.location} onChange={e => setProfilData({...profilData, location: e.target.value})} className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-sm" />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Email Kontak</label>
                    <input type="email" value={profilData.email} onChange={e => setProfilData({...profilData, email: e.target.value})} className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-sm" />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Bio</label>
                  <textarea value={profilData.bio} onChange={e => setProfilData({...profilData, bio: e.target.value})} className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-sm h-24" />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase mb-1">URL Instagram</label>
                    <input type="url" value={profilData.instagram_url} onChange={e => setProfilData({...profilData, instagram_url: e.target.value})} className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-sm" />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase mb-1">URL GitHub</label>
                    <input type="url" value={profilData.github_url} onChange={e => setProfilData({...profilData, github_url: e.target.value})} className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-sm" />
                  </div>
                </div>

                <button type="submit" disabled={loadingProfil} className="w-full p-3.5 mt-4 font-bold text-white bg-slate-900 hover:bg-slate-800 rounded-xl flex justify-center items-center">
                  {loadingProfil ? <Loader2 className="animate-spin" size={20} /> : 'Simpan Perubahan Profil'}
                </button>
              </form>
            )}
          </div>
        )}

        {/* --- TAB BERANDA (BOS TERAKHIR) --- */}
        {activeTab === 'beranda' && (
          <div className="space-y-8">
            {/* Bagian STORIES */}
            {/* Bagian STORIES */}
            <div className="bg-white rounded-3xl p-6 border border-slate-200">
              <div className="flex justify-between items-center mb-4">
                <h3 className="font-bold text-lg">Highlight Stories</h3>
                <button onClick={() => setShowFormStory(!showFormStory)} className="text-teal-600 font-bold text-sm bg-teal-50 px-3 py-1 rounded-full">+ Story</button>
              </div>
              
              {showFormStory && (
                <form onSubmit={handleSubmitStory} className="mb-6 space-y-4 bg-slate-50 p-4 rounded-xl border border-slate-100">
                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Foto Sampul (Bulat di luar) *</label>
                    <input type="file" accept="image/*" onChange={e => setStoryFile(e.target.files[0])} className="w-full text-sm bg-white p-2 rounded-lg border" />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Foto Isi (Layar Penuh) *</label>
                    <input type="file" accept="image/*" onChange={e => setStoryContentFile(e.target.files[0])} className="w-full text-sm bg-white p-2 rounded-lg border" />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Nama Highlight *</label>
                    <input type="text" placeholder="Misal: Setup" required value={storyName} onChange={e => setStoryName(e.target.value)} className="w-full p-2 rounded-lg border text-sm" />
                  </div>
                  <div className="flex gap-2">
                    <button type="button" onClick={() => {setShowFormStory(false); setStoryFile(null); setStoryContentFile(null);}} className="flex-1 p-2 font-bold text-slate-500 bg-slate-200 rounded-lg text-sm">Batal</button>
                    <button type="submit" disabled={loadingBeranda} className="flex-1 bg-slate-900 text-white p-2 rounded-lg text-sm font-bold flex justify-center items-center">
                      {loadingBeranda ? <Loader2 className="animate-spin" size={16} /> : 'Upload Story'}
                    </button>
                  </div>
                </form>
              )}

              {/* List Stories Bulat */}
              <div className="flex gap-4 overflow-x-auto pb-4 pt-2">
                {storiesData.map(st => (
                  <div key={st.id} className="relative shrink-0 flex flex-col items-center">
                    {/* Tombol Hapus Kecil di Atas */}
                    <button 
                      onClick={async (e) => {
                        e.stopPropagation();
                        if(window.confirm('Hapus story ini?')) {
                          await supabase.from('stories').delete().eq('id', st.id);
                          fetchBeranda();
                        }
                      }}
                      className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 shadow-md z-10 hover:scale-110 transition-transform"
                    >
                      <Trash2 size={12} />
                    </button>
                    
                    {/* Lingkaran Story (Bisa diklik) */}
                    <div 
                      onClick={() => setViewingStory(st)}
                      className="w-16 h-16 rounded-full p-[2px] bg-gradient-to-tr from-yellow-400 to-fuchsia-600 cursor-pointer hover:scale-105 transition-transform"
                    >
                      <img src={st.image_url} className="w-full h-full rounded-full object-cover border-2 border-white" />
                    </div>
                    <span className="text-center text-[10px] font-bold mt-1 text-slate-700">{st.name}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* MODAL VIEW STORY (MUNCUL KALAU STORY DIKLIK) */}
            {viewingStory && (
              <div className="fixed inset-0 z-[60] bg-black/95 flex flex-col">
                <div className="p-4 flex justify-between items-center bg-gradient-to-b from-black/60 to-transparent">
                  <div className="flex items-center gap-2 text-white">
                    <img src={viewingStory.image_url} className="w-8 h-8 rounded-full border border-white/50 object-cover" />
                    <span className="font-bold text-sm">{viewingStory.name}</span>
                  </div>
                  <button onClick={() => setViewingStory(null)} className="text-white p-2 bg-white/10 rounded-full hover:bg-white/20">
                    <LogOut size={20} className="rotate-180" />
                  </button>
                </div>
                <div className="flex-1 flex items-center justify-center p-4 overflow-hidden">
                  <img src={viewingStory.content_url || viewingStory.image_url} className="max-w-full max-h-full object-contain rounded-xl" />
                </div>
              </div>
            )}

            {/* Bagian FEEDS */}
            <div className="bg-white rounded-3xl p-6 border border-slate-200">
              <div className="flex justify-between items-center mb-4">
                <h3 className="font-bold text-lg">Postingan Feeds</h3>
                <button onClick={() => setShowFormFeed(!showFormFeed)} className="text-teal-600 font-bold text-sm bg-teal-50 px-3 py-1 rounded-full">+ Feed</button>
              </div>

              {showFormFeed && (
                <form onSubmit={handleSubmitFeed} className="mb-6 space-y-3 bg-slate-50 p-4 rounded-xl border border-slate-100">
                  <input type="file" accept="image/*" onChange={e => setFeedFile(e.target.files[0])} className="w-full text-sm" />
                  <input type="text" placeholder="Caption / Judul Postingan" required value={feedData.title} onChange={e => setFeedData({...feedData, title: e.target.value})} className="w-full p-2 rounded-lg border text-sm" />
                  <input type="text" placeholder="Author" value={feedData.author} onChange={e => setFeedData({...feedData, author: e.target.value})} className="w-full p-2 rounded-lg border text-sm" />
                  <button type="submit" disabled={loadingBeranda} className="w-full bg-slate-900 text-white p-2 rounded-lg text-sm font-bold">Upload Feed</button>
                </form>
              )}

              <div className="space-y-4 mt-2">
                {feedsData.map(fd => (
                  <div key={fd.id} className="border border-slate-100 rounded-xl overflow-hidden">
                    <div className="p-3 bg-slate-50 text-xs font-bold">{fd.author}</div>
                    <img src={fd.image_url} className="w-full h-40 object-cover" />
                    <div className="p-3 text-sm">{fd.title}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

      </div>

      {/* Floating Nav Khusus Admin (Diperluas) */}
      <div className="fixed bottom-6 left-1/2 -translate-x-1/2 bg-slate-900/95 backdrop-blur-md px-3 py-2 rounded-full shadow-2xl flex gap-1 z-50 w-max border border-slate-700 overflow-x-auto max-w-[90vw]">
         {[
           { id: 'katalog', icon: Grid3X3, label: 'Katalog' },
           { id: 'layanan', icon: Tags, label: 'Layanan' },
           { id: 'profil', icon: User, label: 'Profil' },
           { id: 'beranda', icon: HomeIcon, label: 'Beranda' }
         ].map(tab => (
           <button 
             key={tab.id}
             onClick={() => setActiveTab(tab.id)} 
             className={`flex items-center gap-1.5 px-4 py-2.5 rounded-full transition-all duration-300 ${activeTab === tab.id ? 'bg-teal-500 text-white shadow-md scale-105' : 'text-slate-400 hover:text-white'}`}
           >
              <tab.icon size={16} /> <span className="text-xs font-bold">{tab.label}</span>
           </button>
         ))}
      </div>
    </div>
  );
}   