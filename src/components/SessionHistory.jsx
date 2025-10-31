import { useState, useEffect, useRef } from 'react';
import { History, TrendingUp, TrendingDown, Trophy, Trash2, BarChart3, ChevronDown, ChevronUp, Play, Download, Upload, X, FileDown, FileUp, AlertCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import { 
  initDatabase, 
  getAllSessions, 
  getGamesBySession, 
  deleteSession,
  getStatistics,
  exportData,
  importData
} from '../utils/database_simple';

export default function SessionHistory() {
  const [sessions, setSessions] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [expandedSession, setExpandedSession] = useState(null);
  const [showExportModal, setShowExportModal] = useState(false);
  const [showImportModal, setShowImportModal] = useState(false);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [pendingFile, setPendingFile] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      await initDatabase();
      const allSessions = getAllSessions();
      setSessions(allSessions);
      
      const statistics = getStatistics();
      setStats(statistics);
      
      setLoading(false);
    } catch (err) {
      console.error('Error al cargar las sesiones:', err);
      setLoading(false);
    }
  };

  const handleDeleteSession = async (sessionId) => {
    toast((t) => (
      <div className="flex flex-col gap-3">
        <div>
          <p className="font-bold text-white mb-1">¿Eliminar esta sesión?</p>
          <p className="text-sm text-gray-400">Esta acción no se puede deshacer</p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => {
              toast.dismiss(t.id);
            }}
            className="flex-1 px-3 py-2 bg-[#1a1a1a] hover:bg-[#2a2a2a] text-white text-sm font-bold uppercase rounded transition-colors"
          >
            Cancelar
          </button>
          <button
            onClick={async () => {
              toast.dismiss(t.id);
              try {
                deleteSession(sessionId);
                await loadData();
                toast.success('Sesión eliminada', { icon: '🗑️' });
              } catch (err) {
                toast.error('Error al eliminar la sesión');
                console.error('Error al eliminar la sesión:', err);
              }
            }}
            className="flex-1 px-3 py-2 bg-red-700 hover:bg-red-600 text-white text-sm font-bold uppercase rounded transition-colors"
          >
            Eliminar
          </button>
        </div>
      </div>
    ), {
      duration: Infinity,
      icon: '⚠️',
    });
  };

  const toggleSessionDetails = (sessionId) => {
    setExpandedSession(expandedSession === sessionId ? null : sessionId);
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString() + ' ' + date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const formatDuration = (start, end) => {
    if (!end) return 'En progreso...';
    
    const startDate = new Date(start);
    const endDate = new Date(end);
    const diff = endDate - startDate;
    
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    
    if (hours > 0) {
      return `${hours}h ${minutes}m`;
    }
    return `${minutes}m`;
  };

  const getSessionGames = (sessionId) => {
    return getGamesBySession(sessionId);
  };

  const handleExport = () => {
    // Check if there's data to export
    if (!sessions || sessions.length === 0) {
      toast.error('No hay datos que exportar', {
        icon: '📭',
      });
      setShowExportModal(false);
      return;
    }

    try {
      exportData();
      toast.success('Datos exportados exitosamente', {
        icon: '📥',
      });
      setShowExportModal(false);
    } catch (error) {
      toast.error('Error al exportar datos: ' + error.message);
    }
  };

  const handleImportClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    await processImportFile(file);

    // Reset file input
    event.target.value = '';
  };

  const processImportFile = async (file, skipConfirmation = false) => {
    if (!file.name.endsWith('.json')) {
      toast.error('Por favor selecciona un archivo JSON válido');
      return;
    }

    try {
      const result = await importData(file, skipConfirmation);
      toast.success(`Datos importados: ${result.sessions} sesiones, ${result.games} juegos`, {
        icon: '📤',
        duration: 5000,
      });
      setShowImportModal(false);
      setShowConfirmModal(false);
      setPendingFile(null);
      await loadData();
    } catch (error) {
      if (error.message === 'NEEDS_CONFIRMATION') {
        // Show confirmation modal
        setPendingFile(file);
        setShowImportModal(false);
        setShowConfirmModal(true);
      } else {
        toast.error(error.message);
      }
    }
  };

  const handleConfirmImport = async () => {
    if (pendingFile) {
      await processImportFile(pendingFile, true);
    }
  };

  const handleCancelImport = () => {
    setShowConfirmModal(false);
    setPendingFile(null);
    setShowImportModal(true);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDrop = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);

    const files = e.dataTransfer?.files;
    if (files && files.length > 0) {
      const file = files[0];
      await processImportFile(file);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-[#e85d2a] text-xl font-bold">CARGANDO...</div>
      </div>
    );
  }

  return (
    <div className="w-full max-w-6xl mx-auto space-y-4">
      {/* Overall Statistics */}
      {stats && (
        <div className="bg-[#0a0a0a] border-2 border-[#c23c2a] p-4 md:p-6 shadow-2xl shadow-[#c23c2a]/20">
          <div className="flex items-center gap-2 mb-4">
            <div className="p-2 bg-[#c23c2a]/20 rounded">
              <BarChart3 className="w-8 h-8 text-[#e85d2a]" />
            </div>
            <h2 className="text-2xl font-bold text-white uppercase tracking-wider">Estadísticas Generales</h2>
          </div>
          
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-6">
            <div className="bg-[#1a1a1a] border-l-4 border-[#e85d2a] p-4">
              <p className="text-gray-400 text-sm mb-1 uppercase tracking-wide">Total Sesiones</p>
              <p className="text-3xl font-bold text-white">{stats.totalSessions}</p>
            </div>
            <div className="bg-[#1a1a1a] border-l-4 border-[#e85d2a] p-4">
              <p className="text-gray-400 text-sm mb-1 uppercase tracking-wide">Total Juegos</p>
              <p className="text-3xl font-bold text-white">{stats.totalGames}</p>
            </div>
            <div className="bg-[#1a1a1a] border-l-4 border-[#e85d2a] p-4">
              <p className="text-gray-400 text-sm mb-1 uppercase tracking-wide">Victorias</p>
              <p className="text-3xl font-bold text-[#e85d2a]">{stats.wins}</p>
            </div>
            <div className="bg-[#1a1a1a] border-l-4 border-[#e85d2a] p-4">
              <p className="text-gray-400 text-sm mb-1 uppercase tracking-wide">Derrotas</p>
              <p className="text-3xl font-bold text-red-500">{stats.losses}</p>
            </div>
            <div className="bg-[#1a1a1a] border-l-4 border-[#e85d2a] p-4">
              <p className="text-gray-400 text-sm mb-1 uppercase tracking-wide">Total Cambio MMR</p>
              <p className={`text-3xl font-bold ${stats.totalMmrChange >= 0 ? 'text-[#e85d2a]' : 'text-red-500'}`}>
                {stats.totalMmrChange >= 0 ? '+' : ''}{stats.totalMmrChange}
              </p>
            </div>
          </div>

          {stats.totalGames > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-[#1a1a1a] p-4 border-l-4 border-[#e85d2a]">
                <p className="text-gray-400 text-sm mb-2 uppercase tracking-wide">Tasa de victorias</p>
                <p className="text-2xl font-bold text-white mb-2">
                  {((stats.wins / stats.totalGames) * 100).toFixed(1)}%
                </p>
                <div className="h-3 bg-[#0a0a0a] overflow-hidden">
                  <div 
                    className="h-full bg-[#e85d2a] transition-all duration-300"
                    style={{ width: `${(stats.wins / stats.totalGames) * 100}%` }}
                  />
                </div>
              </div>
              <div className="bg-[#1a1a1a] p-4 border-l-4 border-[#e85d2a]">
                <p className="text-gray-400 text-sm mb-2 uppercase tracking-wide">Promedio de MMR por Juego</p>
                <p className={`text-2xl font-bold ${(stats.totalMmrChange / stats.totalGames) >= 0 ? 'text-[#e85d2a]' : 'text-red-500'}`}>
                  {(stats.totalMmrChange / stats.totalGames) >= 0 ? '+' : ''}
                  {(stats.totalMmrChange / stats.totalGames).toFixed(1)}
                </p>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Session History */}
      <div className="bg-[#0a0a0a] border-2 border-[#c23c2a] p-4 md:p-6 shadow-2xl shadow-[#c23c2a]/20">
        <div className="flex items-center justify-between mb-4 flex-wrap gap-4">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-[#c23c2a]/20 rounded">
              <History className="w-8 h-8 text-[#e85d2a]" />
            </div>
            <h2 className="text-2xl font-bold text-white uppercase tracking-wider">Historial de Sesiones</h2>
          </div>
          
          {/* Export/Import Buttons */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowExportModal(true)}
              disabled={!sessions || sessions.length === 0}
              className={`px-4 py-2 text-white font-bold uppercase text-sm tracking-wider transition-all duration-200 flex items-center gap-2 ${
                !sessions || sessions.length === 0
                  ? 'bg-gray-700 cursor-not-allowed opacity-50'
                  : 'bg-[#c23c2a] hover:bg-[#e85d2a] shadow-lg shadow-[#c23c2a]/50 hover:shadow-[#e85d2a]/50 border-b-4 border-[#8b2a1f] hover:border-[#b84520]'
              }`}
            >
              <Download className="w-4 h-4" />
              Exportar
            </button>
            <button
              onClick={() => setShowImportModal(true)}
              className="px-4 py-2 bg-[#1a1a1a] hover:bg-[#2a2a2a] text-white font-bold uppercase text-sm tracking-wider transition-all duration-200 border-2 border-[#c23c2a] hover:border-[#e85d2a] flex items-center gap-2"
            >
              <Upload className="w-4 h-4" />
              Importar
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept=".json"
              onChange={handleFileChange}
              className="hidden"
            />
          </div>
        </div>

        {sessions.length === 0 ? (
          <div className="text-center py-16">
            <div className="inline-block p-6 bg-[#1a1a1a] rounded-full mb-6">
              <History className="w-20 h-20 text-[#c23c2a]" />
            </div>
            <h3 className="text-2xl font-bold text-white uppercase tracking-wide mb-3">No Sesiones Registradas Aún</h3>
            <p className="text-gray-400 text-base mb-6 max-w-md mx-auto">Comienza una sesión de juego para comenzar a rastrear tu progreso en MMR y analizar tu rendimiento</p>
            <button
              onClick={() => window.location.hash = '#session'}
              className="px-8 py-3 bg-[#c23c2a] hover:bg-[#e85d2a] text-white font-bold uppercase tracking-wider transition-all duration-200 shadow-lg shadow-[#c23c2a]/50 hover:shadow-[#e85d2a]/50 border-b-4 border-[#8b2a1f] hover:border-[#b84520] inline-flex items-center gap-2"
            >
              <Play className="w-5 h-5" />
              Comienza tu primera sesión
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {sessions.map((session) => {
              const games = getSessionGames(session.id);
              const mmrChange = session.end_mmr ? session.end_mmr - session.start_mmr : 0;
              const wins = games.filter(g => g.is_win === 1).length;
              const losses = games.filter(g => g.is_win === 0).length;
              const isExpanded = expandedSession === session.id;

              return (
                <div
                  key={session.id}
                  className="bg-[#1a1a1a] border-2 border-[#c23c2a]/30 overflow-hidden"
                >
                  {/* Session Header */}
                  <div 
                    className="p-4 cursor-pointer hover:bg-[#2a2a2a] transition-colors"
                    onClick={() => toggleSessionDetails(session.id)}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-4 mb-2">
                          <span className={`px-3 py-1 text-sm font-bold uppercase tracking-wider ${
                            session.is_active 
                              ? 'bg-[#e85d2a] text-white'
                              : mmrChange >= 0
                                ? 'bg-[#e85d2a]/20 text-[#e85d2a] border border-[#e85d2a]'
                                : 'bg-red-600/20 text-red-500 border border-red-600'
                          }`}>
                            {session.is_active ? 'Activa' : 'Completada'}
                          </span>
                          <span className="text-gray-400 text-sm">
                            {formatDate(session.start_time)}
                          </span>
                          {!session.is_active && (
                            <span className="text-gray-500 text-sm">
                              Duración: {formatDuration(session.start_time, session.end_time)}
                            </span>
                          )}
                        </div>
                        
                        <div className="flex items-center gap-6 flex-wrap">
                          <div>
                            <span className="text-gray-400 text-sm">Inicio: </span>
                            <span className="text-white font-bold">{session.start_mmr} MMR</span>
                          </div>
                          {session.end_mmr && (
                            <>
                              <div>
                                <span className="text-gray-400 text-sm">Fin: </span>
                                <span className="text-white font-bold">{session.end_mmr} MMR</span>
                              </div>
                              <div className="flex items-center gap-2">
                                {mmrChange >= 0 ? (
                                  <TrendingUp className="w-5 h-5 text-[#e85d2a]" />
                                ) : (
                                  <TrendingDown className="w-5 h-5 text-red-500" />
                                )}
                                <span className={`font-bold text-lg ${mmrChange >= 0 ? 'text-[#e85d2a]' : 'text-red-500'}`}>
                                  {mmrChange >= 0 ? '+' : ''}{mmrChange} MMR
                                </span>
                              </div>
                            </>
                          )}
                          <div className="flex items-center gap-3">
                            <span className="text-[#e85d2a] font-bold">{wins}W</span>
                            <span className="text-red-500 font-bold">{losses}L</span>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-3 ml-4">
                        {!session.is_active && (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDeleteSession(session.id);
                            }}
                            className="px-3 py-2 bg-red-700 hover:bg-red-600 text-white font-bold uppercase text-sm rounded transition-colors duration-200 flex items-center gap-2"
                          >
                            <Trash2 className="w-4 h-4" />
                            Borrar
                          </button>
                        )}
                        {isExpanded ? (
                          <ChevronUp className="w-6 h-6 text-[#e85d2a]" />
                        ) : (
                          <ChevronDown className="w-6 h-6 text-[#e85d2a]" />
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Expanded Game Details */}
                  {isExpanded && games.length > 0 && (
                    <div className="border-t-2 border-[#c23c2a]/30 p-4 bg-[#0a0a0a]">
                      <h4 className="text-white font-bold mb-3 uppercase tracking-wide">Juegos en esta sesión:</h4>
                      <div className="space-y-2">
                        {games.map((game, index) => (
                          <div
                            key={game.id}
                            className={`flex items-center gap-4 p-3 ${
                              game.is_win ? 'bg-[#1a1a1a] border-l-4 border-[#e85d2a]' : 'bg-[#1a1a1a] border-l-4 border-red-600'
                            }`}
                          >
                            <span className="text-gray-500 font-mono text-sm font-bold">#{index + 1}</span>
                            {game.is_win ? (
                              <Trophy className="w-4 h-4 text-[#e85d2a]" />
                            ) : (
                              <TrendingDown className="w-4 h-4 text-red-500" />
                            )}
                            <span className="text-white font-bold uppercase">{game.is_win ? 'Victoria' : 'Derrota'}</span>
                            <span className={`font-bold ${game.mmr_change >= 0 ? 'text-[#e85d2a]' : 'text-red-500'}`}>
                              {game.mmr_change >= 0 ? '+' : ''}{game.mmr_change} MMR
                            </span>
                            <span className="text-gray-500 text-sm ml-auto">
                              {formatDate(game.created_at)}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Export Modal */}
      {showExportModal && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4">
          <div className="bg-[#0a0a0a] border-2 border-[#c23c2a] max-w-md w-full shadow-2xl shadow-[#c23c2a]/50">
            {/* Modal Header */}
            <div className="flex items-center justify-between p-6 border-b-2 border-[#c23c2a]/30">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-[#c23c2a]/20 rounded">
                  <FileDown className="w-6 h-6 text-[#e85d2a]" />
                </div>
                <h3 className="text-xl font-bold text-white uppercase tracking-wider">Exportar Datos</h3>
              </div>
              <button
                onClick={() => setShowExportModal(false)}
                className="p-2 hover:bg-[#1a1a1a] rounded transition-colors"
              >
                <X className="w-5 h-5 text-gray-400 hover:text-white" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 space-y-4">
              {(!sessions || sessions.length === 0) ? (
                <div className="text-center py-8">
                  <div className="inline-block p-4 bg-[#1a1a1a] rounded-full mb-4">
                    <Download className="w-12 h-12 text-gray-600" />
                  </div>
                  <p className="text-gray-400 text-lg mb-2">No hay datos que exportar</p>
                  <p className="text-sm text-gray-500">Comienza una sesión para generar datos</p>
                </div>
              ) : (
                <>
                  <p className="text-gray-300">
                    Se descargará un archivo JSON con todos tus datos:
                  </p>
                  <ul className="space-y-2 text-gray-400">
                    <li className="flex items-center gap-2">
                      <div className="w-2 h-2 bg-[#e85d2a] rounded-full"></div>
                      <span><strong className="text-white">{stats?.totalSessions || 0}</strong> sesiones</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <div className="w-2 h-2 bg-[#e85d2a] rounded-full"></div>
                      <span><strong className="text-white">{stats?.totalGames || 0}</strong> juegos</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <div className="w-2 h-2 bg-[#e85d2a] rounded-full"></div>
                      <span>Todas las estadísticas</span>
                    </li>
                  </ul>
                  <div className="bg-[#1a1a1a] border-l-4 border-[#e85d2a] p-4 mt-4">
                    <p className="text-sm text-gray-400">
                      💡 <strong className="text-white">Tip:</strong> Guarda este archivo en un lugar seguro para poder restaurar tus datos en el futuro.
                    </p>
                  </div>
                </>
              )}
            </div>

            {/* Modal Footer */}
            <div className="flex gap-3 p-6 border-t-2 border-[#c23c2a]/30">
              <button
                onClick={() => setShowExportModal(false)}
                className="flex-1 px-4 py-3 bg-[#1a1a1a] hover:bg-[#2a2a2a] text-white font-bold uppercase text-sm tracking-wider transition-colors border-2 border-[#c23c2a]/30"
              >
                {(!sessions || sessions.length === 0) ? 'Cerrar' : 'Cancelar'}
              </button>
              {sessions && sessions.length > 0 && (
                <button
                  onClick={handleExport}
                  className="flex-1 px-4 py-3 bg-[#c23c2a] hover:bg-[#e85d2a] text-white font-bold uppercase text-sm tracking-wider transition-all duration-200 shadow-lg shadow-[#c23c2a]/50 hover:shadow-[#e85d2a]/50 border-b-4 border-[#8b2a1f] hover:border-[#b84520] flex items-center justify-center gap-2"
                >
                  <Download className="w-4 h-4" />
                  Exportar
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Import Modal */}
      {showImportModal && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4">
          <div className="bg-[#0a0a0a] border-2 border-[#c23c2a] max-w-md w-full shadow-2xl shadow-[#c23c2a]/50">
            {/* Modal Header */}
            <div className="flex items-center justify-between p-6 border-b-2 border-[#c23c2a]/30">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-[#c23c2a]/20 rounded">
                  <FileUp className="w-6 h-6 text-[#e85d2a]" />
                </div>
                <h3 className="text-xl font-bold text-white uppercase tracking-wider">Importar Datos</h3>
              </div>
              <button
                onClick={() => setShowImportModal(false)}
                className="p-2 hover:bg-[#1a1a1a] rounded transition-colors"
              >
                <X className="w-5 h-5 text-gray-400 hover:text-white" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 space-y-4">
              <p className="text-gray-300">
                Selecciona un archivo de respaldo para restaurar tus datos.
              </p>
              
              <div className="bg-red-900/20 border-l-4 border-red-600 p-4">
                <div className="flex items-start gap-3">
                  <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="text-red-400 font-bold mb-1">⚠️ Advertencia</p>
                    <p className="text-sm text-red-300">
                      Esta acción reemplazará todos tus datos actuales. Asegúrate de exportar tus datos antes si quieres conservarlos.
                    </p>
                  </div>
                </div>
              </div>

              <div 
                className={`border-2 border-dashed p-6 text-center transition-all cursor-pointer ${
                  isDragging 
                    ? 'bg-[#c23c2a]/20 border-[#e85d2a] scale-105' 
                    : 'bg-[#1a1a1a] border-[#c23c2a]/50 hover:border-[#e85d2a]'
                }`}
                onClick={handleImportClick}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
              >
                <Upload className={`w-12 h-12 mx-auto mb-3 transition-transform ${
                  isDragging ? 'text-[#e85d2a] scale-110' : 'text-[#e85d2a]'
                }`} />
                <p className="text-white font-bold mb-1">
                  {isDragging ? '¡Suelta el archivo aquí!' : 'Arrastra y suelta tu archivo'}
                </p>
                <p className="text-sm text-gray-400">
                  {isDragging ? 'Archivo JSON de respaldo' : 'o haz clic para seleccionar'}
                </p>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="flex gap-3 p-6 border-t-2 border-[#c23c2a]/30">
              <button
                onClick={() => setShowImportModal(false)}
                className="flex-1 px-4 py-3 bg-[#1a1a1a] hover:bg-[#2a2a2a] text-white font-bold uppercase text-sm tracking-wider transition-colors border-2 border-[#c23c2a]/30"
              >
                Cancelar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Confirmation Modal */}
      {showConfirmModal && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4">
          <div className="bg-[#0a0a0a] border-2 border-[#c23c2a] max-w-md w-full shadow-2xl shadow-[#c23c2a]/50">
            {/* Modal Header */}
            <div className="flex items-center justify-between p-6 border-b-2 border-[#c23c2a]/30">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-red-900/20 rounded">
                  <AlertCircle className="w-6 h-6 text-red-500" />
                </div>
                <h3 className="text-xl font-bold text-white uppercase tracking-wider">Confirmar Importación</h3>
              </div>
            </div>

            {/* Modal Body */}
            <div className="p-6 space-y-4">
              <p className="text-gray-300 text-lg">
                ¿Estás seguro de que quieres importar estos datos?
              </p>
              
              <div className="bg-red-900/20 border-l-4 border-red-600 p-4">
                <div className="flex items-start gap-3">
                  <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="text-red-400 font-bold mb-2">⚠️ Esta acción reemplazará todos tus datos actuales:</p>
                    <ul className="space-y-1 text-sm text-red-300">
                      <li>• {stats?.totalSessions || 0} sesiones actuales</li>
                      <li>• {stats?.totalGames || 0} juegos actuales</li>
                      <li>• Todas las estadísticas</li>
                    </ul>
                  </div>
                </div>
              </div>

              <div className="bg-[#1a1a1a] border-l-4 border-[#e85d2a] p-4">
                <p className="text-sm text-gray-400">
                  💡 <strong className="text-white">Recomendación:</strong> Exporta tus datos actuales antes de continuar si quieres conservarlos.
                </p>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="flex gap-3 p-6 border-t-2 border-[#c23c2a]/30">
              <button
                onClick={handleCancelImport}
                className="flex-1 px-4 py-3 bg-[#1a1a1a] hover:bg-[#2a2a2a] text-white font-bold uppercase text-sm tracking-wider transition-colors border-2 border-[#c23c2a]/30"
              >
                Cancelar
              </button>
              <button
                onClick={handleConfirmImport}
                className="flex-1 px-4 py-3 bg-red-700 hover:bg-red-600 text-white font-bold uppercase text-sm tracking-wider transition-all duration-200 shadow-lg shadow-red-700/50 hover:shadow-red-600/50 border-b-4 border-red-900 hover:border-red-800 flex items-center justify-center gap-2"
              >
                <Upload className="w-4 h-4" />
                Sí, Importar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
