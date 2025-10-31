import { useState } from 'react';
import { Calculator, TrendingUp, TrendingDown, Trophy } from 'lucide-react';
import { getRankInfo, getRankDisplayName, getRankImagePath, MMR_PER_WIN } from '../utils/ranks';

export default function MmrCalculator() {
  const [mmrInput, setMmrInput] = useState('');
  const [rankData, setRankData] = useState(null);
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');
    setRankData(null);

    const mmrValue = mmrInput.trim();

    if (!/^[0-9]+$/.test(mmrValue) || mmrValue === '') {
      setError(!mmrValue ? "Por favor ingresa tu MMR." : "El MMR debe ser un número válido. (Sin puntos ni comas)");
      return;
    }

    const mmr = parseInt(mmrValue, 10);
    const info = getRankInfo(mmr);
    
    if (!info.currentRank) {
      setError("No se pudo determinar el rango.");
      return;
    }

    setRankData({ ...info, userMmr: mmr });
  };

  const calculateMmrNeeded = (targetMmr, userMmr) => {
    const needed = targetMmr - userMmr;
    return needed > 0 ? needed : 0;
  };

  const calculateGamesNeeded = (mmrNeeded) => {
    return mmrNeeded > 0 ? Math.ceil(mmrNeeded / MMR_PER_WIN) : 0;
  };

  return (
    <div className="w-full max-w-6xl mx-auto">
      {/* Calculator Form */}
      <div className="bg-[#0a0a0a] border-2 border-[#c23c2a] p-4 md:p-6 shadow-2xl shadow-[#c23c2a]/20 mb-6">
        <div className="flex items-center gap-3 mb-4 pb-3">
          <div className="p-2 bg-[#c23c2a]/20 rounded">
            <Calculator className="w-8 h-8 text-[#e85d2a]" />
          </div>
          <h2 className="text-2xl font-bold text-white uppercase tracking-wider">Calculadora MMR</h2>
        </div>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="mmr" className="block text-sm font-bold text-[#e85d2a] mb-2 uppercase tracking-wide">
              Introduce tu MMR actual
            </label>
            <div className="flex gap-3">
              <input
                type="text"
                id="mmr"
                value={mmrInput}
                onChange={(e) => setMmrInput(e.target.value)}
                placeholder="ejemplo: 3500"
                className="flex-1 px-4 py-3 bg-[#1a1a1a] border-2 border-[#c23c2a]/50 text-white placeholder-gray-600 focus:outline-none focus:border-[#e85d2a] transition-colors"
              />
              <button
                type="submit"
                className="px-8 py-3 bg-[#c23c2a] hover:bg-[#e85d2a] text-white font-bold uppercase tracking-wider transition-all duration-200 shadow-lg shadow-[#c23c2a]/50 hover:shadow-[#e85d2a]/50 border-b-4 border-[#8b2a1f] hover:border-[#b84520]"
              >
                Calcular
              </button>
            </div>
            {error && (
              <p className="mt-2 text-sm text-[#e85d2a] font-semibold">{error}</p>
            )}
          </div>
        </form>
      </div>

      {/* Results */}
      {rankData && (
        <div className="space-y-4">
          {/* Current Rank Card */}
          <div className="bg-[#0a0a0a] border-2 border-[#c23c2a] p-4 shadow-2xl shadow-[#c23c2a]/20">
            <div className="flex items-center gap-2 mb-3">
              <div className="p-2 bg-[#c23c2a]/20 rounded">
                <Trophy className="w-6 h-6 text-[#e85d2a]" />
              </div>
              <h3 className="text-xl font-bold text-white uppercase tracking-wider">Tu Rango Actual</h3>
            </div>
            <div className="flex items-center gap-6 bg-[#1a1a1a] p-4 border-l-4 border-[#e85d2a]">
              <img
                src={getRankImagePath(rankData.currentRank)}
                alt={getRankDisplayName(rankData.currentRank)}
                className="w-32 h-32 object-contain drop-shadow-[0_0_15px_rgba(226,93,42,0.5)]"
              />
              <div>
                <h4 className="text-3xl font-bold text-white mb-2 uppercase tracking-wide">
                  {getRankDisplayName(rankData.currentRank)}
                </h4>
                <p className="text-gray-400 text-lg">{rankData.currentRank.mmr} MMR</p>
                <p className="text-[#e85d2a] font-bold mt-2 text-xl">Tienes {rankData.userMmr} MMR</p>
              </div>
            </div>
          </div>

          {/* Next Rank Info */}
          {rankData.currentRank.name !== 'Immortal' && rankData.nextRank && (
            <div className="grid md:grid-cols-2 gap-4">
              {/* Next Level */}
              <div className="bg-[#0a0a0a] border-2 border-[#e85d2a] p-6 shadow-2xl shadow-[#e85d2a]/20">
                <div className="flex items-center gap-2 mb-3">
                  <div className="p-2 bg-[#e85d2a]/20 rounded">
                    <TrendingUp className="w-6 h-6 text-[#e85d2a]" />
                  </div>
                  <h3 className="text-xl font-bold text-white uppercase tracking-wider">Siguiente Rango</h3>
                </div>
                <div className="flex items-center gap-4 mb-4 bg-[#1a1a1a] p-3 border-l-4 border-[#e85d2a]">
                  <img
                    src={getRankImagePath(rankData.nextRank)}
                    alt={getRankDisplayName(rankData.nextRank)}
                    className="w-20 h-20 object-contain drop-shadow-[0_0_10px_rgba(226,93,42,0.3)]"
                  />
                  <div>
                    <h4 className="text-xl font-bold text-white uppercase">
                      {getRankDisplayName(rankData.nextRank)}
                    </h4>
                    <p className="text-gray-400">{rankData.nextRank.mmr} MMR</p>
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="bg-[#1a1a1a] border-l-4 border-[#e85d2a] p-3">
                    <p className="text-white">
                      <strong className="text-[#e85d2a]">{calculateMmrNeeded(rankData.nextRank.mmr, rankData.userMmr)} MMR</strong> necesario para subir
                    </p>
                  </div>
                  <div className="bg-[#1a1a1a] border-l-4 border-[#e85d2a] p-3">
                    <p className="text-white">
                      Aproximadamente <strong className="text-[#e85d2a]">{calculateGamesNeeded(calculateMmrNeeded(rankData.nextRank.mmr, rankData.userMmr))} partidas</strong> necesarias
                    </p>
                  </div>
                </div>
              </div>

              {/* Next Medal */}
              {rankData.nextMedal && rankData.nextMedal.name !== rankData.currentRank.name && rankData.nextRank.name !== 'Immortal' && (
                <div className="bg-[#0a0a0a] border-2 border-[#c23c2a] p-4 shadow-2xl shadow-[#c23c2a]/20">
                  <div className="flex items-center gap-2 mb-3">
                    <div className="p-2 bg-[#c23c2a]/20 rounded">
                      <TrendingUp className="w-6 h-6 text-[#c23c2a]" />
                    </div>
                    <h3 className="text-xl font-bold text-white uppercase tracking-wider">Medalla siguiente</h3>
                  </div>
                  <div className="flex items-center gap-4 mb-4 bg-[#1a1a1a] p-3 border-l-4 border-[#c23c2a]">
                    <img
                      src={getRankImagePath(rankData.nextMedal)}
                      alt={getRankDisplayName(rankData.nextMedal)}
                      className="w-20 h-20 object-contain drop-shadow-[0_0_10px_rgba(194,60,42,0.3)]"
                    />
                    <div>
                      <h4 className="text-xl font-bold text-white uppercase">
                        {getRankDisplayName(rankData.nextMedal)}
                      </h4>
                      <p className="text-gray-400">{rankData.nextMedal.mmr} MMR</p>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <div className="bg-[#1a1a1a] border-l-4 border-[#c23c2a] p-3">
                      <p className="text-white">
                        <strong className="text-[#c23c2a]">{calculateMmrNeeded(rankData.nextMedal.mmr, rankData.userMmr)} MMR</strong> necesario
                      </p>
                    </div>
                    <div className="bg-[#1a1a1a] border-l-4 border-[#c23c2a] p-3">
                      <p className="text-white">
                        Aproximadamente <strong className="text-[#c23c2a]">{calculateGamesNeeded(calculateMmrNeeded(rankData.nextMedal.mmr, rankData.userMmr))} partidas</strong> necesarias
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Immortal Message */}
          {rankData.currentRank.name === 'Immortal' && (
            <div className="bg-[#0a0a0a] border-4 border-[#e85d2a] p-8 shadow-2xl shadow-[#e85d2a]/50">
              <div className="text-center">
                <h3 className="text-3xl font-bold text-[#e85d2a] mb-3 uppercase tracking-wider">
                  ¡Ya eres Immortal! 🏆
                </h3>
                <p className="text-gray-400 text-lg">¿Qué estás haciendo aquí?!</p>
              </div>
            </div>
          )}

          {/* Previous Rank Warning */}
          {rankData.previousRank && (
            <div className="bg-[#0a0a0a] border-2 border-yellow-600 p-6 shadow-2xl shadow-yellow-600/20">
              <div className="flex items-center gap-2 mb-3">
                <div className="p-2 bg-yellow-600/20 rounded">
                  <TrendingDown className="w-6 h-6 text-yellow-500" />
                </div>
                <h3 className="text-xl font-bold text-white uppercase tracking-wider">⚠️ Aviso de derank</h3>
              </div>
              <div className="space-y-2">
                <div className="bg-[#1a1a1a] border-l-4 border-yellow-600 p-3">
                  <p className="text-white">
                    <strong className="text-yellow-500">
                      {rankData.currentRank.name === 'Immortal' 
                        ? Math.max(0, rankData.userMmr - 5619)
                        : Math.max(0, rankData.userMmr - rankData.currentRank.mmr + 1)
                      } MMR
                    </strong> para caer a <strong className="text-yellow-400">{getRankDisplayName(rankData.previousRank)}</strong>
                  </p>
                </div>
                <div className="bg-[#1a1a1a] border-l-4 border-yellow-600 p-3">
                  <p className="text-white">
                    Aproximadamente <strong className="text-yellow-500">
                      {calculateGamesNeeded(
                        rankData.currentRank.name === 'Immortal' 
                          ? Math.max(0, rankData.userMmr - 5619)
                          : Math.max(0, rankData.userMmr - rankData.currentRank.mmr + 1)
                      )} partidas
                    </strong> para caer a <strong className="text-yellow-400">{getRankDisplayName(rankData.previousRank)}</strong>
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
