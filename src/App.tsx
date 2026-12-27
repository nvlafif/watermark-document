import { useState, useEffect } from 'react';
import { Menu, X } from 'lucide-react';
import Beranda from './pages/Beranda';
import Tentang from './pages/Tentang';
import Bantuan from './pages/Bantuan';

type ActiveTab = 'beranda' | 'tentang' | 'bantuan';

const NAV_ITEMS: { id: ActiveTab; label: string }[] = [
  { id: 'beranda', label: 'Beranda' },
  { id: 'tentang', label: 'Tentang' },
  { id: 'bantuan', label: 'Bantuan' },
];

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('beranda');
  const [isAtTop, setIsAtTop] = useState<boolean>(true);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState<boolean>(false);

  useEffect(() => {
    const handleScroll = () => setIsAtTop(window.scrollY <= 0);
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header / Navbar */}
      <header
        className={`sticky top-0 z-20 transition-colors duration-300 ${
          isAtTop
            ? 'bg-[#1e2245] border-b border-indigo-900/60 shadow-md'
            : 'bg-white/90 backdrop-blur-md border-b border-indigo-200 shadow-2xs'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 md:px-8 h-20 flex items-center justify-between gap-4">
          {/* Brand Title */}
          <h1
            className={`text-xl font-bold tracking-tight transition-colors duration-300 ${
              isAtTop ? 'text-white' : 'text-slate-900'
            }`}
            style={{ fontFamily: "'Poppins', sans-serif" }}
          >
            Watermark Document
          </h1>

          {/* Center Navigation */}
          <nav className="hidden md:flex items-center gap-1 h-full">
            {NAV_ITEMS.map(({ id, label }) => {
              const active = activeTab === id;
              return (
                <button
                  key={id}
                  onClick={() => setActiveTab(id)}
                  className={`relative h-full px-4 flex items-center text-sm font-bold transition-colors duration-300 cursor-pointer ${
                    isAtTop
                      ? active
                        ? 'text-white'
                        : 'text-indigo-200 hover:text-white'
                      : active
                      ? 'text-indigo-600'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <span>{label}</span>
                  {active && (
                    <span
                      className={`absolute bottom-0 left-3 right-3 h-0.5 rounded-full transition-colors duration-300 ${
                        isAtTop ? 'bg-white' : 'bg-indigo-600'
                      }`}
                    />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Mobile Hamburger Button */}
          <button
            type="button"
            onClick={() => setIsMobileMenuOpen((prev) => !prev)}
            aria-label="Toggle menu"
            className={`md:hidden p-2 rounded-lg transition-colors cursor-pointer ${
              isAtTop
                ? 'text-white hover:bg-white/10'
                : 'text-slate-700 hover:bg-slate-100'
            }`}
          >
            <div
              className={`transition-transform duration-300 ease-in-out ${
                isMobileMenuOpen ? 'rotate-90' : 'rotate-0'
              }`}
            >
              {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </div>
          </button>
        </div>

        {/* Mobile Dropdown Menu */}
        <div
          className={`md:hidden grid transition-all duration-300 ease-in-out ${
            isMobileMenuOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
          }`}
        >
          <div className="overflow-hidden">
            <div
              className={`border-t transition-colors duration-300 ${
                isAtTop
                  ? 'bg-[#1e2245] border-indigo-900/60'
                  : 'bg-white border-indigo-200'
              }`}
            >
              <nav className="max-w-7xl mx-auto px-4 py-3 flex flex-col gap-1">
                {NAV_ITEMS.map(({ id, label }) => {
                  const active = activeTab === id;
                  return (
                    <button
                      key={id}
                      onClick={() => {
                        setActiveTab(id);
                        setIsMobileMenuOpen(false);
                      }}
                      className={`w-full text-left px-4 py-2.5 rounded-lg text-sm font-bold transition-colors cursor-pointer ${
                        isAtTop
                          ? active
                            ? 'bg-white/10 text-white'
                            : 'text-indigo-200 hover:bg-white/5 hover:text-white'
                          : active
                          ? 'bg-indigo-50 text-indigo-600'
                          : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                      }`}
                    >
                      {label}
                    </button>
                  );
                })}
              </nav>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl w-full mx-auto px-4 md:px-8 py-6 md:py-8 flex-1">
        {activeTab === 'beranda' && <Beranda />}
        {activeTab === 'tentang' && <Tentang />}
        {activeTab === 'bantuan' && <Bantuan />}
      </main>
    </div>
  );
}
