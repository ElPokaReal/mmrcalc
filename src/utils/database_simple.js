// Simple localStorage-based database (no SQL.js dependency)
const STORAGE_KEYS = {
  SESSIONS: 'dota2_sessions',
  GAMES: 'dota2_games',
  COUNTERS: 'dota2_counters'
};

// Helper functions
const getFromStorage = (key) => {
  try {
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : null;
  } catch (error) {
    console.error(`Error reading ${key}:`, error);
    return null;
  }
};

const saveToStorage = (key, data) => {
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch (error) {
    console.error(`Error saving ${key}:`, error);
  }
};

const getCounters = () => {
  return getFromStorage(STORAGE_KEYS.COUNTERS) || { sessionId: 0, gameId: 0 };
};

const updateCounters = (counters) => {
  saveToStorage(STORAGE_KEYS.COUNTERS, counters);
};

// Initialize database
export const initDatabase = async () => {
  // Initialize storage if needed
  if (!getFromStorage(STORAGE_KEYS.SESSIONS)) {
    saveToStorage(STORAGE_KEYS.SESSIONS, []);
  }
  if (!getFromStorage(STORAGE_KEYS.GAMES)) {
    saveToStorage(STORAGE_KEYS.GAMES, []);
  }
  if (!getFromStorage(STORAGE_KEYS.COUNTERS)) {
    saveToStorage(STORAGE_KEYS.COUNTERS, { sessionId: 0, gameId: 0 });
  }
  return true;
};

export const saveDatabase = () => {
  // No-op for compatibility
  return true;
};

// Session operations
export const startSession = async (startMmr) => {
  await initDatabase();
  
  const sessions = getFromStorage(STORAGE_KEYS.SESSIONS) || [];
  
  // Check if there's an active session
  const activeSession = sessions.find(s => s.is_active === 1);
  if (activeSession) {
    throw new Error('There is already an active session');
  }

  const counters = getCounters();
  counters.sessionId += 1;
  
  const newSession = {
    id: counters.sessionId,
    start_mmr: startMmr,
    end_mmr: null,
    start_time: new Date().toISOString(),
    end_time: null,
    is_active: 1,
    created_at: new Date().toISOString()
  };

  sessions.push(newSession);
  saveToStorage(STORAGE_KEYS.SESSIONS, sessions);
  updateCounters(counters);

  return newSession;
};

export const endSession = async (endMmr) => {
  await initDatabase();
  
  const sessions = getFromStorage(STORAGE_KEYS.SESSIONS) || [];
  const activeSession = sessions.find(s => s.is_active === 1);
  
  if (!activeSession) {
    throw new Error('No active session found');
  }

  activeSession.end_mmr = endMmr;
  activeSession.end_time = new Date().toISOString();
  activeSession.is_active = 0;

  saveToStorage(STORAGE_KEYS.SESSIONS, sessions);
  return activeSession;
};

export const getActiveSession = () => {
  const sessions = getFromStorage(STORAGE_KEYS.SESSIONS) || [];
  return sessions.find(s => s.is_active === 1) || null;
};

export const getSessionById = (id) => {
  const sessions = getFromStorage(STORAGE_KEYS.SESSIONS) || [];
  return sessions.find(s => s.id === id) || null;
};

export const getAllSessions = () => {
  const sessions = getFromStorage(STORAGE_KEYS.SESSIONS) || [];
  return sessions.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
};

// Game operations
export const addGame = async (sessionId, mmrChange, isWin, notes = '') => {
  await initDatabase();
  
  const games = getFromStorage(STORAGE_KEYS.GAMES) || [];
  const counters = getCounters();
  counters.gameId += 1;

  const newGame = {
    id: counters.gameId,
    session_id: sessionId,
    mmr_change: mmrChange,
    is_win: isWin ? 1 : 0,
    notes: notes,
    created_at: new Date().toISOString()
  };

  games.push(newGame);
  saveToStorage(STORAGE_KEYS.GAMES, games);
  updateCounters(counters);
};

export const getGamesBySession = (sessionId) => {
  const games = getFromStorage(STORAGE_KEYS.GAMES) || [];
  return games
    .filter(g => g.session_id === sessionId)
    .sort((a, b) => new Date(a.created_at) - new Date(b.created_at));
};

export const deleteGame = (gameId) => {
  const games = getFromStorage(STORAGE_KEYS.GAMES) || [];
  const filtered = games.filter(g => g.id !== gameId);
  saveToStorage(STORAGE_KEYS.GAMES, filtered);
};

export const deleteSession = (sessionId) => {
  // Delete all games in the session first
  const games = getFromStorage(STORAGE_KEYS.GAMES) || [];
  const filteredGames = games.filter(g => g.session_id !== sessionId);
  saveToStorage(STORAGE_KEYS.GAMES, filteredGames);
  
  // Delete the session
  const sessions = getFromStorage(STORAGE_KEYS.SESSIONS) || [];
  const filteredSessions = sessions.filter(s => s.id !== sessionId);
  saveToStorage(STORAGE_KEYS.SESSIONS, filteredSessions);
};

// Statistics
export const getStatistics = () => {
  const games = getFromStorage(STORAGE_KEYS.GAMES) || [];
  const sessions = getFromStorage(STORAGE_KEYS.SESSIONS) || [];
  
  const totalGames = games.length;
  const wins = games.filter(g => g.is_win === 1).length;
  const losses = games.filter(g => g.is_win === 0).length;
  const totalMmrChange = games.reduce((sum, g) => sum + g.mmr_change, 0);
  const totalSessions = sessions.filter(s => s.is_active === 0).length;

  return {
    totalGames,
    wins,
    losses,
    totalMmrChange,
    totalSessions
  };
};

// Predictive Statistics
export const getPredictiveStats = () => {
  const games = getFromStorage(STORAGE_KEYS.GAMES) || [];
  
  if (games.length === 0) {
    return {
      avgMmrPerGame: 0,
      avgWinMmr: 25,
      avgLossMmr: -25,
      winRate: 0
    };
  }

  const wins = games.filter(g => g.is_win === 1);
  const losses = games.filter(g => g.is_win === 0);
  
  const totalMmrChange = games.reduce((sum, g) => sum + g.mmr_change, 0);
  const avgMmrPerGame = totalMmrChange / games.length;
  
  const avgWinMmr = wins.length > 0 
    ? wins.reduce((sum, g) => sum + g.mmr_change, 0) / wins.length 
    : 25;
  
  const avgLossMmr = losses.length > 0 
    ? losses.reduce((sum, g) => sum + g.mmr_change, 0) / losses.length 
    : -25;
  
  const winRate = (wins.length / games.length) * 100;

  return {
    avgMmrPerGame,
    avgWinMmr,
    avgLossMmr,
    winRate
  };
};

// Export/Import functionality
export const exportData = () => {
  const data = {
    version: '1.0',
    exportDate: new Date().toISOString(),
    sessions: getFromStorage(STORAGE_KEYS.SESSIONS) || [],
    games: getFromStorage(STORAGE_KEYS.GAMES) || [],
    counters: getFromStorage(STORAGE_KEYS.COUNTERS) || { sessionId: 0, gameId: 0 }
  };
  
  const jsonString = JSON.stringify(data, null, 2);
  const blob = new Blob([jsonString], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  
  const link = document.createElement('a');
  link.href = url;
  link.download = `dota2-mmr-backup-${new Date().toISOString().split('T')[0]}.json`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};

export const importData = (file, skipConfirmation = false) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    
    reader.onload = (e) => {
      try {
        const data = JSON.parse(e.target.result);
        
        // Validate data structure
        if (!data.sessions || !data.games || !data.counters) {
          reject(new Error('Formato de archivo inválido'));
          return;
        }
        
        // Check if there's existing data
        const currentSessions = getFromStorage(STORAGE_KEYS.SESSIONS) || [];
        const currentGames = getFromStorage(STORAGE_KEYS.GAMES) || [];
        const hasExistingData = currentSessions.length > 0 || currentGames.length > 0;
        
        // If there's existing data and we haven't skipped confirmation, ask for it
        if (hasExistingData && !skipConfirmation) {
          reject(new Error('NEEDS_CONFIRMATION'));
          return;
        }
        
        // Import data
        saveToStorage(STORAGE_KEYS.SESSIONS, data.sessions);
        saveToStorage(STORAGE_KEYS.GAMES, data.games);
        saveToStorage(STORAGE_KEYS.COUNTERS, data.counters);
        
        resolve({
          sessions: data.sessions.length,
          games: data.games.length
        });
      } catch (error) {
        reject(new Error('Error al leer el archivo: ' + error.message));
      }
    };
    
    reader.onerror = () => {
      reject(new Error('Error al leer el archivo'));
    };
    
    reader.readAsText(file);
  });
};
