import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import BottomNav from './components/BottomNav'; // Import komponen barumu
import Katalog from './pages/Katalog';
import Pricing from './pages/Pricing';
import Home from './pages/Home';
import Profile from './pages/Profile';


function App() {
  return (
    <Router>
      <div className="bg-slate-50 min-h-screen pb-20 max-w-md mx-auto shadow-2xl relative overflow-hidden">
        
        {/* Area Konten */}
        <div className="h-full overflow-y-auto">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/katalog" element={<Katalog />} />
            <Route path="/pricing" element={<Pricing />} />
            <Route path="/profile" element={<Profile />} />
          </Routes>
        </div>
        
        {/* Portal Pemindah Ruangan */}
        <BottomNav />
        

      </div>
    </Router>
  );
}

export default App;