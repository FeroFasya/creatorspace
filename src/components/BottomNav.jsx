import { NavLink } from 'react-router-dom';
import { Home, Grid, Tag, User } from 'lucide-react';

export default function BottomNav() {
  const navItems = [
    { path: '/', icon: Home, label: 'Home' },
    { path: '/katalog', icon: Grid, label: 'Katalog' },
    { path: '/pricing', icon: Tag, label: 'Layanan' },
    { path: '/profile', icon: User, label: 'Profil' }
  ];

  // SIHIR PEMBUNGKAM: Kalau URL-nya /login atau /admin, hancurkan komponen ini (return null)
  if (location.pathname === '/login' || location.pathname === '/admin') {
    return null; 
  }

  return (
    <div className="fixed bottom-0 w-full max-w-md bg-white border-t border-slate-200 px-6 py-3 flex justify-between items-center z-50 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)]">
      {navItems.map((item) => (
        <NavLink
          key={item.path}
          to={item.path}
          className={({ isActive }) =>
            `flex flex-col items-center gap-1 transition-all duration-200 ${
              isActive 
                ? 'text-slate-900 scale-110' 
                : 'text-slate-400 hover:text-slate-600'
            }`
          }
        >
          {/* ISI NAVLINK DIBUNGKUS FUNGSI AGAR MENGENALI isActive */}
          {({ isActive }) => (
            <>
              <item.icon size={24} strokeWidth={isActive ? 2.5 : 2} />
              <span className="text-[10px] font-semibold">{item.label}</span>
            </>
          )}
        </NavLink>
      ))}
    </div>
  );
}