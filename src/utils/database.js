let db = null;
let SQL = null;

// Initialize SQL.js
export const initDatabase = async () => {
  if (db) return db;
  
  try {
    const initSqlJs = await import('sql.js');
    SQL = await initSqlJs.default({
      locateFile: file => `https://sql.js.org/dist/${file}`
    });

    // Try to load existing database from localStorage
    const savedDb = localStorage.getItem('dota2_mmr_db');
    if (savedDb) {
      const uint8Array = new Uint8Array(JSON.parse(savedDb));
      db = new SQL.Database(uint8Array);
    } else {
      db = new SQL.Database();
      createTables();
    }

    return db;
  } catch (error) {
    console.error('Error initializing database:', error);
    throw error;
  }
};

// Create tables
const createTables = () => {
  db.run(`
    CREATE TABLE IF NOT EXISTS sessions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      start_mmr INTEGER NOT NULL,
      end_mmr INTEGER,
      start_time TEXT NOT NULL,
      end_time TEXT,
      is_active INTEGER DEFAULT 1,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS games (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      session_id INTEGER NOT NULL,
      mmr_change INTEGER NOT NULL,
      is_win INTEGER NOT NULL,
      notes TEXT,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (session_id) REFERENCES sessions(id)
    )
  `);

  saveDatabase();
};

// Save database to localStorage
export const saveDatabase = () => {
  if (!db) return;
  const data = db.export();
  const buffer = Array.from(data);
  localStorage.setItem('dota2_mmr_db', JSON.stringify(buffer));
};

// Session operations
export const startSession = async (startMmr) => {
  await initDatabase();
  
  // Check if there's an active session
  const activeSession = db.exec(`
    SELECT * FROM sessions WHERE is_active = 1 LIMIT 1
  `);
  
  if (activeSession.length > 0) {
    throw new Error('There is already an active session');
  }

  const stmt = db.prepare(`
    INSERT INTO sessions (start_mmr, start_time, is_active)
    VALUES (?, ?, 1)
  `);
  
  stmt.run([startMmr, new Date().toISOString()]);
  stmt.free();
  saveDatabase();

  return getActiveSession();
};

export const endSession = async (endMmr) => {
  await initDatabase();
  
  const activeSession = getActiveSession();
  if (!activeSession) {
    throw new Error('No active session found');
  }

  db.run(`
    UPDATE sessions 
    SET end_mmr = ?, end_time = ?, is_active = 0
    WHERE id = ?
  `, [endMmr, new Date().toISOString(), activeSession.id]);
  
  saveDatabase();
  return getSessionById(activeSession.id);
};

export const getActiveSession = () => {
  if (!db) return null;
  
  const result = db.exec(`
    SELECT * FROM sessions WHERE is_active = 1 LIMIT 1
  `);
  
  if (result.length === 0 || result[0].values.length === 0) {
    return null;
  }

  const columns = result[0].columns;
  const values = result[0].values[0];
  
  return columns.reduce((obj, col, index) => {
    obj[col] = values[index];
    return obj;
  }, {});
};

export const getSessionById = (id) => {
  if (!db) return null;
  
  const result = db.exec(`
    SELECT * FROM sessions WHERE id = ? LIMIT 1
  `, [id]);
  
  if (result.length === 0 || result[0].values.length === 0) {
    return null;
  }

  const columns = result[0].columns;
  const values = result[0].values[0];
  
  return columns.reduce((obj, col, index) => {
    obj[col] = values[index];
    return obj;
  }, {});
};

export const getAllSessions = () => {
  if (!db) return [];
  
  const result = db.exec(`
    SELECT * FROM sessions ORDER BY created_at DESC
  `);
  
  if (result.length === 0) return [];

  const columns = result[0].columns;
  return result[0].values.map(values => {
    return columns.reduce((obj, col, index) => {
      obj[col] = values[index];
      return obj;
    }, {});
  });
};

// Game operations
export const addGame = async (sessionId, mmrChange, isWin, notes = '') => {
  await initDatabase();
  
  const stmt = db.prepare(`
    INSERT INTO games (session_id, mmr_change, is_win, notes)
    VALUES (?, ?, ?, ?)
  `);
  
  stmt.run([sessionId, mmrChange, isWin ? 1 : 0, notes]);
  stmt.free();
  saveDatabase();
};

export const getGamesBySession = (sessionId) => {
  if (!db) return [];
  
  const result = db.exec(`
    SELECT * FROM games WHERE session_id = ? ORDER BY created_at ASC
  `, [sessionId]);
  
  if (result.length === 0) return [];

  const columns = result[0].columns;
  return result[0].values.map(values => {
    return columns.reduce((obj, col, index) => {
      obj[col] = values[index];
      return obj;
    }, {});
  });
};

export const deleteGame = (gameId) => {
  if (!db) return;
  
  db.run(`DELETE FROM games WHERE id = ?`, [gameId]);
  saveDatabase();
};

export const deleteSession = (sessionId) => {
  if (!db) return;
  
  // Delete all games in the session first
  db.run(`DELETE FROM games WHERE session_id = ?`, [sessionId]);
  // Delete the session
  db.run(`DELETE FROM sessions WHERE id = ?`, [sessionId]);
  saveDatabase();
};

// Statistics
export const getStatistics = () => {
  if (!db) return null;
  
  const totalGamesResult = db.exec(`
    SELECT COUNT(*) as total FROM games
  `);
  
  const winsResult = db.exec(`
    SELECT COUNT(*) as wins FROM games WHERE is_win = 1
  `);
  
  const lossesResult = db.exec(`
    SELECT COUNT(*) as losses FROM games WHERE is_win = 0
  `);
  
  const totalMmrChangeResult = db.exec(`
    SELECT SUM(mmr_change) as total_change FROM games
  `);
  
  const sessionsResult = db.exec(`
    SELECT COUNT(*) as total_sessions FROM sessions WHERE is_active = 0
  `);

  return {
    totalGames: totalGamesResult[0]?.values[0]?.[0] || 0,
    wins: winsResult[0]?.values[0]?.[0] || 0,
    losses: lossesResult[0]?.values[0]?.[0] || 0,
    totalMmrChange: totalMmrChangeResult[0]?.values[0]?.[0] || 0,
    totalSessions: sessionsResult[0]?.values[0]?.[0] || 0
  };
};
