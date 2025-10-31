import { useState, useEffect } from 'react';
import { Trophy, Skull, X, Zap } from 'lucide-react';
import toast from 'react-hot-toast';

export default function QuickInput() {
  const [mmrChange, setMmrChange] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    // Focus input when component mounts
    const input = document.getElementById('quick-mmr-input');
    if (input) {
      input.focus();
    }

    // Handle Escape key to close
    const handleEscape = (e) => {
      if (e.key === 'Escape') {
        handleClose();
      }
    };

    window.addEventListener('keydown', handleEscape);
    return () => window.removeEventListener('keydown', handleEscape);
  }, []);

  const handleClose = () => {
    if (window.electron?.closeOverlay) {
      window.electron.closeOverlay();
    }
  };

  const handleSubmit = (e, isWin = null) => {
    e.preventDefault();
    setError('');

    let change = 0;
    
    if (isWin !== null) {
      // Quick buttons
      change = isWin ? 25 : -25;
    } else {
      // Custom input
      if (!/^-?[0-9]+$/.test(mmrChange) || mmrChange === '') {
        setError('Número inválido');
        return;
      }
      change = parseInt(mmrChange, 10);
    }

    // Send to main window
    if (window.electron?.sendQuickMmrChange) {
      window.electron.sendQuickMmrChange({ mmrChange: change, isWin: change >= 0 });
      toast.success(`${change >= 0 ? '+' : ''}${change} MMR agregado`, {
        icon: change >= 0 ? '🏆' : '💀',
      });
    }
  };

  return (
    <div className="w-full h-full flex items-center justify-center p-4">
      <div className="bg-[#0a0a0a] border-2 border-[#c23c2a] shadow-2xl shadow-[#c23c2a]/50 w-full max-w-md">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b-2 border-[#c23c2a]/30 bg-[#1a1a1a]">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-[#c23c2a]/20 rounded">
              <Zap className="w-5 h-5 text-[#e85d2a]" />
            </div>
            <h2 className="text-lg font-bold text-white uppercase tracking-wider">Quick Input</h2>
          </div>
          <button
            onClick={handleClose}
            className="p-2 hover:bg-[#2a2a2a] rounded transition-colors"
          >
            <X className="w-5 h-5 text-gray-400 hover:text-white" />
          </button>
        </div>

        {/* Content */}
        <div className="p-4 space-y-4">
          <p className="text-gray-400 text-sm text-center">
            Presiona <kbd className="px-2 py-1 bg-[#1a1a1a] border border-[#c23c2a] rounded text-[#e85d2a] font-mono text-xs">Ctrl+Shift+D</kbd> para abrir
          </p>

          {/* Quick Buttons */}
          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={(e) => handleSubmit(e, true)}
              className="px-6 py-4 bg-[#c23c2a] hover:bg-[#e85d2a] text-white font-bold uppercase tracking-wider transition-all duration-200 shadow-lg shadow-[#c23c2a]/50 hover:shadow-[#e85d2a]/50 border-b-4 border-[#8b2a1f] hover:border-[#b84520] flex items-center justify-center gap-2"
            >
              <Trophy className="w-5 h-5" />
              Victoria
            </button>
            <button
              onClick={(e) => handleSubmit(e, false)}
              className="px-6 py-4 bg-red-700 hover:bg-red-600 text-white font-bold uppercase tracking-wider transition-all duration-200 shadow-lg shadow-red-700/50 hover:shadow-red-600/50 border-b-4 border-red-900 hover:border-red-800 flex items-center justify-center gap-2"
            >
              <Skull className="w-5 h-5" />
              Derrota
            </button>
          </div>

          {/* Custom Input */}
          <div className="relative">
            <div className="absolute inset-0 bg-[#c23c2a]/10 blur-xl"></div>
            <form onSubmit={handleSubmit} className="relative space-y-3">
              <label htmlFor="quick-mmr-input" className="block text-sm font-bold text-[#e85d2a] uppercase tracking-wide">
                O ingresa cambio personalizado
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  id="quick-mmr-input"
                  value={mmrChange}
                  onChange={(e) => setMmrChange(e.target.value)}
                  placeholder="+25 o -30"
                  className="flex-1 px-4 py-3 bg-[#1a1a1a] border-2 border-[#c23c2a]/50 text-white placeholder-gray-600 focus:outline-none focus:border-[#e85d2a] transition-colors"
                />
                <button
                  type="submit"
                  className="px-6 py-3 bg-[#c23c2a] hover:bg-[#e85d2a] text-white font-bold uppercase tracking-wider transition-all duration-200 shadow-lg shadow-[#c23c2a]/50 hover:shadow-[#e85d2a]/50 border-b-4 border-[#8b2a1f] hover:border-[#b84520]"
                >
                  OK
                </button>
              </div>
              {error && (
                <p className="text-sm text-[#e85d2a] font-semibold">{error}</p>
              )}
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
