import { NavLink, Outlet } from 'react-router-dom';

const navItems = [
  { path: '/', label: 'Genel Bakış', icon: '◈' },
  { path: '/portfolio', label: 'Portföyler', icon: '◉' },
  { path: '/margin', label: 'Kredili İşlemler', icon: '⬡' },
  { path: '/analysis', label: 'Hisse Analizleri', icon: '◇' },
  { path: '/watchlist', label: 'İzleme Listesi', icon: '◎' },
  { path: '/news', label: 'Haber Bülteni', icon: '▣' },
];

export default function Layout() {
  return (
    <div className="flex h-screen overflow-hidden">
      {/* Sidebar */}
      <aside className="w-64 bg-[#111115] border-r border-[#222228] flex flex-col">
        {/* Logo */}
        <div className="p-6 border-b border-[#222228]">
          <h1 className="font-serif text-xl font-semibold text-[#d4a520]">
            Portfolio Terminal
          </h1>
          <p className="text-xs text-[#6a6a72] mt-1">Kişisel Analiz Platformu</p>
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-4 space-y-1">
          {navItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-3 rounded-lg text-sm transition-all duration-200 ${
                  isActive
                    ? 'bg-[#d4a520]/10 text-[#d4a520] border border-[#d4a520]/20'
                    : 'text-[#a0a0a8] hover:bg-[#1a1a1f] hover:text-[#f0f0f0]'
                }`
              }
            >
              <span className="text-base">{item.icon}</span>
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>

        {/* Footer */}
        <div className="p-4 border-t border-[#222228]">
          <div className="flex items-center gap-3 px-4 py-2">
            <div className="w-8 h-8 rounded-full bg-[#d4a520]/20 flex items-center justify-center">
              <span className="text-[#d4a520] text-sm font-semibold">P</span>
            </div>
            <div>
              <p className="text-sm text-[#f0f0f0]">Portföy</p>
              <p className="text-xs text-[#6a6a72]">v1.0 MVP</p>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto bg-[#0d0d11]">
        <div className="p-8">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
