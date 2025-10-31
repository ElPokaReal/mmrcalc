import { useState, useEffect } from 'react';
import { Calculator, Play, History, Menu, X } from 'lucide-react';
import { Toaster } from 'react-hot-toast';
import MmrCalculator from './components/MmrCalculator';
import SessionTracker from './components/SessionTracker';
import SessionHistory from './components/SessionHistory';
import QuickInput from './components/QuickInput';

function App() {
  const [activeTab, setActiveTab] = useState('calculator');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Handle hash navigation
  useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash.replace('#', '');
      if (hash && ['calculator', 'session', 'history', 'overlay'].includes(hash)) {
        setActiveTab(hash);
      }
    };

    handleHashChange();
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  const tabs = [
    { id: 'calculator', name: 'Calculadora MMR', icon: Calculator },
    { id: 'session', name: 'Sesión de Juego', icon: Play },
    { id: 'history', name: 'Historial', icon: History },
  ];

  const renderContent = () => {
    switch (activeTab) {
      case 'calculator':
        return <MmrCalculator />;
      case 'session':
        return <SessionTracker />;
      case 'history':
        return <SessionHistory />;
      case 'overlay':
        return <QuickInput />;
      default:
        return <MmrCalculator />;
    }
  };

  return (
    <div className="min-h-screen bg-[#050505]">
      <Toaster
        position="bottom-right"
        toastOptions={{
          duration: 2000,
          style: {
            background: '#0a0a0a',
            color: '#fff',
            border: '2px solid #c23c2a',
            padding: '16px',
            fontWeight: 'bold',
          },
          success: {
            iconTheme: {
              primary: '#e85d2a',
              secondary: '#0a0a0a',
            },
          },
          error: {
            iconTheme: {
              primary: '#ef4444',
              secondary: '#0a0a0a',
            },
          },
        }}
      />
      {/* Header */}
      <header className="bg-[#0a0a0a] border-b-2 border-[#c23c2a] sticky top-0 z-50 shadow-lg shadow-[#c23c2a]/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <div className="flex items-center gap-3">
              <img src="./favicon.png" alt="Dota 2" className="w-10 h-10" />
              <div>
                <h1 className="text-xl font-bold text-white tracking-wide">DOTA 2 RASTREADOR MMR</h1>
                <p className="text-xs text-[#e85d2a] hidden sm:block font-semibold">ESCALA A IMMORTAL</p>
              </div>
            </div>

            {/* Desktop Navigation */}
            <nav className="hidden md:flex items-center gap-2">
              {tabs.map((tab) => {
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.id}
                    onClick={() => {
                      setActiveTab(tab.id);
                      window.location.hash = tab.id;
                    }}
                    className={`flex items-center gap-2 px-5 py-2.5 font-bold uppercase text-sm tracking-wider transition-all duration-200 ${
                      activeTab === tab.id
                        ? 'bg-[#c23c2a] text-white shadow-lg shadow-[#c23c2a]/50 border-b-2 border-[#e85d2a]'
                        : 'text-gray-400 hover:text-white hover:bg-[#1a1a1a]'
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                    {tab.name}
                  </button>
                );
              })}
            </nav>

            {/* Mobile Menu Button */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2 text-[#e85d2a] hover:text-white hover:bg-[#1a1a1a] rounded transition-colors"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>

          {/* Mobile Navigation */}
          {mobileMenuOpen && (
            <div className="md:hidden py-4 border-t border-[#c23c2a]/30">
              <nav className="flex flex-col gap-2">
                {tabs.map((tab) => {
                  const Icon = tab.icon;
                  return (
                    <button
                      key={tab.id}
                      onClick={() => {
                        setActiveTab(tab.id);
                        window.location.hash = tab.id;
                        setMobileMenuOpen(false);
                      }}
                      className={`flex items-center gap-3 px-4 py-3 font-bold uppercase text-sm tracking-wider transition-all duration-200 ${
                        activeTab === tab.id
                          ? 'bg-[#c23c2a] text-white shadow-lg shadow-[#c23c2a]/50'
                          : 'text-gray-400 hover:text-white hover:bg-[#1a1a1a]'
                      }`}
                    >
                      <Icon className="w-5 h-5" />
                      {tab.name}
                    </button>
                  );
                })}
              </nav>
            </div>
          )}
        </div>
      </header>

      {/* Main Content */}
      <main className="w-full min-h-[calc(100vh-200px)] flex items-start justify-center px-4 sm:px-6 lg:px-8 py-8">
        <div className="w-full max-w-7xl">
          {renderContent()}
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-[#0a0a0a] border-t-2 border-[#c23c2a] mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="text-center space-y-2">
            <p className="text-gray-500 text-sm">
              <span className="text-[#e85d2a] font-bold">DOTA 2 RASTREADOR MMR</span> - Tu camino a la gloria 🏆
            </p>
            {activeTab !== 'overlay' && (
              <p className="text-gray-600 text-xs">
                💡 Presiona <kbd className="px-2 py-1 bg-[#1a1a1a] border border-[#c23c2a] rounded text-[#e85d2a] font-mono text-xs">Ctrl+Shift+D</kbd> para Quick Input
              </p>
            )}
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;
