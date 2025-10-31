import { useState, useEffect } from 'react';
import { Play, Square, Trophy, Skull, Save, X, Edit3, History, Target, TrendingUp, Lightbulb } from 'lucide-react';
import { 
  initDatabase, 
  startSession, 
  endSession, 
  getActiveSession, 
  addGame, 
  getGamesBySession,
  deleteGame,
  getPredictiveStats
} from '../utils/database_simple';
import { getRankInfo, getRankDisplayName, getRankImagePath } from '../utils/ranks';

export default function SessionTracker() {
  const [activeSession, setActiveSession] = useState(null);
  const [games, setGames] = useState([]);
  const [startMmr, setStartMmr] = useState('');
  const [endMmr, setEndMmr] = useState('');
  const [customMmr, setCustomMmr] = useState('');
  const [showCustomInput, setShowCustomInput] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadSession();

    // Listen for quick MMR changes from overlay
    const handleQuickMmr = (data) => {
      // This will be handled by checking activeSession in the handler
      if (data && data.mmrChange !== undefined) {
        // Store in a ref or trigger a reload
        loadSession();
      }
    };

    if (window.electron?.onQuickMmrChange) {
      window.electron.onQuickMmrChange(handleQuickMmr);
    }
  }, []);

  const loadSession = async () => {
    try {
      await initDatabase();
      const session = getActiveSession();
      setActiveSession(session);
      
      if (session) {
        const sessionGames = getGamesBySession(session.id);
        setGames(sessionGames);
        
        const totalChange = sessionGames.reduce((sum, game) => sum + game.mmr_change, 0);
        setEndMmr((session.start_mmr + totalChange).toString());
      }
      
      setLoading(false);
    } catch (err) {
      setError('Error cargando sesión: ' + err.message);
      setLoading(false);
    }
  };

  const handleStartSession = async (e) => {
    e.preventDefault();
    setError('');

    if (!/^[0-9]+$/.test(startMmr) || startMmr === '') {
      setError('Por favor ingresa un número válido');
      return;
    }

    try {
      const session = await startSession(parseInt(startMmr, 10));
      setActiveSession(session);
      setGames([]);
      setStartMmr('');
      setEndMmr(session.start_mmr.toString());
    } catch (err) {
      setError(err.message);
    }
  };

  const handleEndSession = async () => {
    if (!activeSession) return;

    try {
      const currentMmr = parseInt(endMmr, 10);
      await endSession(currentMmr);
      setActiveSession(null);
      setGames([]);
      setEndMmr('');
    } catch (err) {
      setError(err.message);
    }
  };

  const handleAddGame = async (win, customMmrValue = null) => {
    if (!activeSession) return;

    try {
      const mmrChange = customMmrValue !== null 
        ? customMmrValue 
        : (win ? 25 : -25);
      
      await addGame(activeSession.id, mmrChange, win);
      
      const sessionGames = getGamesBySession(activeSession.id);
      setGames(sessionGames);
      
      const totalChange = sessionGames.reduce((sum, game) => sum + game.mmr_change, 0);
      setEndMmr((activeSession.start_mmr + totalChange).toString());
      
      setCustomMmr('');
      setShowCustomInput(false);
    } catch (err) {
      setError(err.message);
    }
  };

  const handleCustomMmrSubmit = (e) => {
    e.preventDefault();
    
    if (!/^-?[0-9]+$/.test(customMmr) || customMmr === '') {
      setError('Por favor ingresa un número válido');
      return;
    }

    const mmrValue = parseInt(customMmr, 10);
    handleAddGame(mmrValue >= 0, mmrValue);
  };

  const handleDeleteGame = async (gameId) => {
    try {
      deleteGame(gameId);
      const sessionGames = getGamesBySession(activeSession.id);
      setGames(sessionGames);
      
      const totalChange = sessionGames.reduce((sum, game) => sum + game.mmr_change, 0);
      setEndMmr((activeSession.start_mmr + totalChange).toString());
    } catch (err) {
      setError(err.message);
    }
  };

  const getCurrentMmr = () => {
    if (!activeSession) return 0;
    const totalChange = games.reduce((sum, game) => sum + game.mmr_change, 0);
    return activeSession.start_mmr + totalChange;
  };

  const getWinLossStats = () => {
    const wins = games.filter(g => g.is_win === 1).length;
    const losses = games.filter(g => g.is_win === 0).length;
    return { wins, losses };
  };

  const getPredictions = () => {
    if (!activeSession) return null;

    const currentMmr = getCurrentMmr();
    const stats = getPredictiveStats();
    const currentRank = getRankInfo(currentMmr);
    
    // Calculate average MMR change per game from historical data
    const avgWinMmr = stats.avgWinMmr;
    const avgLossMmr = stats.avgLossMmr;
    
    // Predictions for next games
    const predictions = [];
    
    // "Si ganas los próximos X juegos"
    for (let wins = 1; wins <= 3; wins++) {
      const estimatedMmr = currentMmr + (wins * avgWinMmr);
      const estimatedRank = getRankInfo(estimatedMmr);
      predictions.push({
        type: 'win',
        games: wins,
        mmr: estimatedMmr,
        change: wins * avgWinMmr,
        rank: estimatedRank.currentRank
      });
    }
    
    // Calculate games needed for next rank
    let gamesForNextRank = null;
    if (currentRank.nextRank) {
      const mmrNeeded = currentRank.nextRank.mmr - currentMmr;
      if (mmrNeeded > 0) {
        const gamesNeeded = Math.ceil(mmrNeeded / avgWinMmr);
        gamesForNextRank = {
          games: gamesNeeded,
          mmrNeeded,
          targetRank: currentRank.nextRank
        };
      }
    }
    
    // Win rate needed to maintain positive MMR
    const { wins, losses } = getWinLossStats();
    const totalGames = wins + losses;
    let winRateAdvice = null;
    
    if (totalGames >= 3) {
      const currentChange = getCurrentMmr() - activeSession.start_mmr;
      const avgPerGame = currentChange / totalGames;
      
      if (avgPerGame < 0) {
        // Calculate wins needed in next X games to break even
        const mmrDeficit = Math.abs(currentChange);
        const nextGames = 5;
        const winsNeeded = Math.ceil((mmrDeficit + (nextGames * Math.abs(avgLossMmr))) / (avgWinMmr + Math.abs(avgLossMmr)));
        
        // Check if it's a severe losing streak
        const lossStreak = losses - wins;
        const isSevere = losses >= 5 || lossStreak >= 3;
        
        winRateAdvice = {
          type: isSevere ? 'severe' : 'recover',
          winsNeeded: Math.min(winsNeeded, nextGames),
          totalGames: nextGames,
          currentChange,
          lossStreak: isSevere ? lossStreak : 0,
          totalLosses: losses
        };
      } else if (wins > losses + 2) {
        winRateAdvice = {
          type: 'streak',
          streak: wins - losses
        };
      }
    }
    
    return {
      predictions,
      gamesForNextRank,
      winRateAdvice,
      avgWinMmr,
      avgLossMmr
    };
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-[#e85d2a] text-xl font-bold">LOADING...</div>
      </div>
    );
  }

  return (
    <div className="w-full max-w-5xl mx-auto">
      {!activeSession ? (
        /* Start Session Form */
        <div className="bg-[#0a0a0a] border-2 border-[#c23c2a] p-4 md:p-6 shadow-2xl shadow-[#c23c2a]/20">
          <div className="flex items-center gap-3 mb-4 pb-3">
            <div className="p-2 bg-[#c23c2a]/20 rounded">
              <Play className="w-8 h-8 text-[#e85d2a]" />
            </div>
            <h2 className="text-2xl font-bold text-white uppercase tracking-wider">Iniciar Sesión de Juego</h2>
          </div>
          
          <form onSubmit={handleStartSession} className="space-y-4">
            <div>
              <label htmlFor="start-mmr" className="block text-sm font-bold text-[#e85d2a] mb-2 uppercase tracking-wide">
                Introduce tu MMR inicial
              </label>
              <div className="flex gap-3">
                <input
                  type="text"
                  id="start-mmr"
                  value={startMmr}
                  onChange={(e) => setStartMmr(e.target.value)}
                  placeholder="ejemplo: 3500"
                  className="flex-1 px-4 py-3 bg-[#1a1a1a] border-2 border-[#c23c2a]/50 text-white placeholder-gray-600 focus:outline-none focus:border-[#e85d2a] transition-colors"
                />
                <button
                  type="submit"
                  className="px-8 py-3 bg-[#c23c2a] hover:bg-[#e85d2a] text-white font-bold uppercase tracking-wider transition-all duration-200 shadow-lg shadow-[#c23c2a]/50 hover:shadow-[#e85d2a]/50 border-b-4 border-[#8b2a1f] hover:border-[#b84520] flex items-center gap-2"
                >
                  <Play className="w-5 h-5" />
                  Iniciar Sesión
                </button>
              </div>
              {error && (
                <p className="mt-2 text-sm text-[#e85d2a] font-semibold">{error}</p>
              )}
            </div>
          </form>
        </div>
      ) : (
        /* Active Session */
        <div className="space-y-4">
          {/* Session Header */}
          <div className="bg-[#0a0a0a] border-2 border-[#c23c2a] p-4 shadow-2xl shadow-[#c23c2a]/20">
            <div className="flex items-center justify-between mb-4 pb-3">
              <div>
                <div className="flex items-center gap-3 mb-2">
                  <div className="p-2 bg-[#c23c2a]/20 rounded">
                    <Play className="w-6 h-6 text-[#e85d2a]" />
                  </div>
                  <h2 className="text-xl font-bold text-white uppercase tracking-wider">Sesión Activa</h2>
                </div>
                <p className="text-gray-400 ml-14">Started at <span className="text-[#e85d2a] font-bold">{activeSession.start_mmr} MMR</span></p>
              </div>
              <button
                onClick={handleEndSession}
                className="px-6 py-3 bg-[#c23c2a] hover:bg-[#e85d2a] text-white font-bold uppercase tracking-wider transition-all duration-200 shadow-lg shadow-[#c23c2a]/50 hover:shadow-[#e85d2a]/50 border-b-4 border-[#8b2a1f] hover:border-[#b84520] flex items-center gap-2"
              >
                <Square className="w-5 h-5" />
                Finalizar Sesión
              </button>
            </div>

            {/* Current Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-[#1a1a1a] border-l-4 border-[#e85d2a] p-4">
                <p className="text-gray-400 text-sm mb-1 uppercase tracking-wide">MMR Actual</p>
                <p className="text-3xl font-bold text-white">{getCurrentMmr()}</p>
              </div>
              <div className="bg-[#1a1a1a] border-l-4 border-[#e85d2a] p-4">
                <p className="text-gray-400 text-sm mb-1 uppercase tracking-wide">Cambio</p>
                <p className={`text-3xl font-bold ${getCurrentMmr() - activeSession.start_mmr >= 0 ? 'text-[#e85d2a]' : 'text-red-500'}`}>
                  {getCurrentMmr() - activeSession.start_mmr >= 0 ? '+' : ''}{getCurrentMmr() - activeSession.start_mmr}
                </p>
              </div>
              <div className="bg-[#1a1a1a] border-l-4 border-[#e85d2a] p-4">
                <p className="text-gray-400 text-sm mb-1 uppercase tracking-wide">Victorias</p>
                <p className="text-3xl font-bold text-[#e85d2a]">{getWinLossStats().wins}</p>
              </div>
              <div className="bg-[#1a1a1a] border-l-4 border-[#e85d2a] p-4">
                <p className="text-gray-400 text-sm mb-1 uppercase tracking-wide">Derrotas</p>
                <p className="text-3xl font-bold text-red-500">{getWinLossStats().losses}</p>
              </div>
            </div>

            {/* Current Rank Display */}
            {getCurrentMmr() > 0 && (() => {
              const rankInfo = getRankInfo(getCurrentMmr());
              return rankInfo.currentRank ? (
                <div className="mt-6 flex items-center gap-4 bg-[#1a1a1a] p-4 border-l-4 border-[#e85d2a]">
                  <img
                    src={getRankImagePath(rankInfo.currentRank)}
                    alt={getRankDisplayName(rankInfo.currentRank)}
                    className="w-16 h-16 object-contain drop-shadow-[0_0_15px_rgba(226,93,42,0.5)]"
                  />
                  <div>
                    <p className="text-gray-400 text-sm uppercase tracking-wide">Rank Actual</p>
                    <p className="text-xl font-bold text-white uppercase">{getRankDisplayName(rankInfo.currentRank)}</p>
                  </div>
                </div>
              ) : null;
            })()}
          </div>

          {/* Add Game Buttons */}
          <div className="bg-[#0a0a0a] border-2 border-[#c23c2a] p-4 shadow-2xl shadow-[#c23c2a]/20">
            <div className="flex items-center gap-2 mb-3">
              <div className="p-2 bg-[#c23c2a]/20 rounded">
                <Trophy className="w-6 h-6 text-[#e85d2a]" />
              </div>
              <h3 className="text-lg font-bold text-white uppercase tracking-wider">Agregar Resultado</h3>
            </div>
            
            {!showCustomInput ? (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <button
                  onClick={() => handleAddGame(true)}
                  className="px-6 py-4 bg-[#c23c2a] hover:bg-[#e85d2a] text-white font-bold uppercase tracking-wider transition-all duration-200 shadow-lg shadow-[#c23c2a]/50 hover:shadow-[#e85d2a]/50 border-b-4 border-[#8b2a1f] hover:border-[#b84520] flex items-center justify-center gap-2"
                >
                  <Trophy className="w-5 h-5" />
                  Victoria (+25 MMR)
                </button>
                <button
                  onClick={() => handleAddGame(false)}
                  className="px-6 py-4 bg-red-700 hover:bg-red-600 text-white font-bold uppercase tracking-wider transition-all duration-200 shadow-lg shadow-red-700/50 hover:shadow-red-600/50 border-b-4 border-red-900 hover:border-red-800 flex items-center justify-center gap-2"
                >
                  <Skull className="w-5 h-5" />
                  Derrota (-25 MMR)
                </button>
                <button
                  onClick={() => setShowCustomInput(true)}
                  className="px-6 py-4 bg-[#1a1a1a] hover:bg-[#2a2a2a] text-[#e85d2a] border-2 border-[#e85d2a] font-bold uppercase tracking-wider transition-all duration-200 flex items-center justify-center gap-2"
                >
                  <Edit3 className="w-5 h-5" />
                  MMR Personalizado
                </button>
              </div>
            ) : (
              <form onSubmit={handleCustomMmrSubmit} className="space-y-4">
                <div>
                  <label htmlFor="custom-mmr" className="block text-sm font-bold text-[#e85d2a] mb-2 uppercase tracking-wide">
                    Introduce el cambio de MMR (usa negativo para derrotas)
                  </label>
                  <div className="flex gap-3">
                    <input
                      type="text"
                      id="custom-mmr"
                      value={customMmr}
                      onChange={(e) => setCustomMmr(e.target.value)}
                      placeholder="ejemplo 20 para victorias o -20 para derrotas"
                      className="flex-1 px-4 py-3 bg-[#1a1a1a] border-2 border-[#c23c2a]/50 text-white placeholder-gray-600 focus:outline-none focus:border-[#e85d2a] transition-colors"
                      autoFocus
                    />
                    <button
                      type="submit"
                      className="px-6 py-3 bg-[#c23c2a] hover:bg-[#e85d2a] text-white font-bold uppercase tracking-wider transition-all duration-200 shadow-lg shadow-[#c23c2a]/50 hover:shadow-[#e85d2a]/50 border-b-4 border-[#8b2a1f] hover:border-[#b84520] flex items-center gap-2"
                    >
                      <Save className="w-5 h-5" />
                      Guardar
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setShowCustomInput(false);
                        setCustomMmr('');
                        setError('');
                      }}
                      className="px-6 py-3 bg-[#1a1a1a] hover:bg-[#2a2a2a] text-gray-400 border-2 border-gray-600 font-bold uppercase tracking-wider transition-all duration-200 flex items-center gap-2"
                    >
                      <X className="w-5 h-5" />
                      Cancelar
                    </button>
                  </div>
                  {error && (
                    <p className="mt-2 text-sm text-[#e85d2a] font-semibold">{error}</p>
                  )}
                </div>
              </form>
            )}
          </div>

          {/* Games List */}
          {games.length > 0 && (
            <div className="bg-[#0a0a0a] border-2 border-[#c23c2a] p-4 shadow-2xl shadow-[#c23c2a]/20">
              <div className="flex items-center gap-2 mb-3">
                <div className="p-2 bg-[#c23c2a]/20 rounded">
                  <History className="w-6 h-6 text-[#e85d2a]" />
                </div>
                <h3 className="text-lg font-bold text-white uppercase tracking-wider">Historial ({games.length})</h3>
              </div>
              <div className="max-h-[300px] overflow-y-auto space-y-2 pr-2">
                {games.map((game, index) => (
                  <div
                    key={game.id}
                    className={`flex items-center justify-between p-4 ${
                      game.is_win ? 'bg-[#1a1a1a] border-l-4 border-[#e85d2a]' : 'bg-[#1a1a1a] border-l-4 border-red-600'
                    }`}
                  >
                    <div className="flex items-center gap-4">
                      <span className="text-gray-500 font-mono font-bold">#{games.length - index}</span>
                      {game.is_win ? (
                        <Trophy className="w-5 h-5 text-[#e85d2a]" />
                      ) : (
                        <Skull className="w-5 h-5 text-red-500" />
                      )}
                      <span className="text-white font-bold uppercase">
                        {game.is_win ? 'Victoria' : 'Derrota'}
                      </span>
                      <span className={`font-bold text-lg ${game.mmr_change >= 0 ? 'text-[#e85d2a]' : 'text-red-500'}`}>
                        {game.mmr_change >= 0 ? '+' : ''}{game.mmr_change} MMR
                      </span>
                    </div>
                    <button
                      onClick={() => handleDeleteGame(game.id)}
                      className="px-3 py-1 bg-red-700 hover:bg-red-600 text-white text-sm font-bold uppercase rounded transition-colors duration-200"
                    >
                      Eliminar
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Predictions Panel */}
          {games.length > 0 && (() => {
            const predictions = getPredictions();
            if (!predictions) return null;

            return (
              <div className="bg-[#0a0a0a] border-2 border-[#e85d2a] p-4 shadow-2xl shadow-[#e85d2a]/20">
                <div className="flex items-center gap-2 mb-4">
                  <div className="p-2 bg-[#e85d2a]/20 rounded">
                    <Target className="w-6 h-6 text-[#e85d2a]" />
                  </div>
                  <h3 className="text-lg font-bold text-white uppercase tracking-wider">Predicciones</h3>
                </div>

                <div className="space-y-3">
                  {/* Win Predictions */}
                  {predictions.predictions.map((pred, idx) => (
                    <div key={idx} className="bg-[#1a1a1a] border-l-4 border-[#e85d2a] p-3 flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <TrendingUp className="w-5 h-5 text-[#e85d2a]" />
                        <div>
                          <p className="text-white font-bold">
                            Si ganas {pred.games === 1 ? 'el próximo juego' : `los próximos ${pred.games} juegos`}
                          </p>
                          <p className="text-sm text-gray-400">
                            Llegarás a <span className="text-[#e85d2a] font-bold">{Math.round(pred.mmr)} MMR</span>
                            {pred.rank && ` (${getRankDisplayName(pred.rank)})`}
                          </p>
                        </div>
                      </div>
                      <span className="text-[#e85d2a] font-bold text-lg">+{Math.round(pred.change)}</span>
                    </div>
                  ))}

                  {/* Next Rank Goal */}
                  {predictions.gamesForNextRank && (
                    <div className="bg-[#1a1a1a] border-l-4 border-[#c23c2a] p-3">
                      <div className="flex items-center gap-3">
                        <Trophy className="w-5 h-5 text-[#c23c2a]" />
                        <div>
                          <p className="text-white font-bold">
                            Para llegar a {getRankDisplayName(predictions.gamesForNextRank.targetRank)}
                          </p>
                          <p className="text-sm text-gray-400">
                            Necesitas ganar <span className="text-[#c23c2a] font-bold">{predictions.gamesForNextRank.games} partidas</span>
                            {' '}(<span className="text-[#c23c2a]">{predictions.gamesForNextRank.mmrNeeded} MMR</span> restantes)
                          </p>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Win Rate Advice */}
                  {predictions.winRateAdvice && (
                    <div className={`border-l-4 p-3 ${
                      predictions.winRateAdvice.type === 'streak' 
                        ? 'bg-[#e85d2a]/10 border-[#e85d2a]' 
                        : predictions.winRateAdvice.type === 'severe'
                          ? 'bg-red-900/20 border-red-600'
                          : 'bg-yellow-900/10 border-yellow-600'
                    }`}>
                      <div className="flex items-center gap-3">
                        <Lightbulb className={`w-5 h-5 ${
                          predictions.winRateAdvice.type === 'streak' 
                            ? 'text-[#e85d2a]' 
                            : predictions.winRateAdvice.type === 'severe'
                              ? 'text-red-500'
                              : 'text-yellow-500'
                        }`} />
                        <div className="flex-1">
                          {predictions.winRateAdvice.type === 'streak' ? (
                            <>
                              <p className="text-[#e85d2a] font-bold">
                                🔥 ¡Racha ganadora de {predictions.winRateAdvice.streak}!
                              </p>
                              <p className="text-sm text-gray-400">
                                Mantén el momentum. Estás en tu mejor momento.
                              </p>
                            </>
                          ) : predictions.winRateAdvice.type === 'severe' ? (
                            <>
                              <p className="text-red-500 font-bold">
                                ⚠️ Racha Perdedora Severa
                              </p>
                              <p className="text-sm text-gray-400 mb-2">
                                {predictions.winRateAdvice.totalLosses} derrotas en esta sesión. 
                                Has perdido <span className="text-red-400 font-bold">{Math.abs(predictions.winRateAdvice.currentChange)} MMR</span>
                              </p>
                              <div className="bg-red-950/30 p-2 rounded border border-red-800/30 mt-2">
                                <p className="text-sm text-red-300 font-bold">
                                  💡 Recomendación: Toma un descanso
                                </p>
                                <p className="text-xs text-gray-400 mt-1">
                                  • Descansa 15-30 minutos<br/>
                                  • Revisa tus replays<br/>
                                  • Cambia de héroe/rol<br/>
                                  • Vuelve cuando estés fresco
                                </p>
                              </div>
                            </>
                          ) : (
                            <>
                              <p className="text-yellow-500 font-bold">
                                💡 Consejo: Recupera tu MMR
                              </p>
                              <p className="text-sm text-gray-400">
                                Necesitas ganar <span className="text-yellow-500 font-bold">
                                  {predictions.winRateAdvice.winsNeeded} de los próximos {predictions.winRateAdvice.totalGames} juegos
                                </span> para recuperarte
                              </p>
                            </>
                          )}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Average MMR Info */}
                  <div className="bg-[#1a1a1a] p-3 border-t border-[#c23c2a]/30">
                    <p className="text-xs text-gray-500 text-center">
                      Basado en tu historial: <span className="text-[#e85d2a]">+{Math.round(predictions.avgWinMmr)}</span> por victoria, 
                      <span className="text-red-500"> {Math.round(predictions.avgLossMmr)}</span> por derrota
                    </p>
                  </div>
                </div>
              </div>
            );
          })()}
        </div>
      )}
    </div>
  );
}
