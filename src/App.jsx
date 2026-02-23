import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Home from './pages/Home';
import Katalog from './pages/Katalog';
import Pricing from './pages/Pricing';
import Profile from './pages/Profile';
import Login from './pages/Login';
import Admin from './pages/Admin';
import BottomNav from './components/BottomNav';

export default function App() {
  return (
    <Router>
      <div className="max-w-md mx-auto bg-slate-50 min-h-screen relative shadow-2xl overflow-x-hidden">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/katalog" element={<Katalog />} />
          <Route path="/pricing" element={<Pricing />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/login" element={<Login />} />
          <Route path="/admin" element={<Admin />} />
        </Routes>
        <BottomNav />
      </div>
    </Router>
  );
}