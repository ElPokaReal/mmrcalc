# Dota 2 MMR Tracker

A Progressive Web App (PWA) to track your Dota 2 MMR and manage your gaming sessions with local SQLite database.

## Features

### 1. **MMR Calculator**
- Enter your current MMR and discover your rank
- See how much MMR you need for the next rank
- Calculate how many wins you need to rank up
- Derank warnings (how much MMR you can lose before deranking)
- Support for all ranks from Herald to Immortal

### 2. **Session Tracker**
- **Start Gaming Session**: Begin a session with your starting MMR
- **Add Games**: 
  - Quick button for win (+25 MMR)
  - Quick button for loss (-25 MMR)
  - **Manual MMR entry**: Enter custom values (positive or negative) for variable MMR gains/losses
- **Real-time visualization**:
  - Current MMR
  - Total MMR change in session
  - Win/loss counter
  - Current rank with image
- **Game history**: See all games in current session
- **End Session**: Finish session and save all data

### 3. **Session History**
- **Global Statistics**:
  - Total completed sessions
  - Total games played
  - Total wins and losses
  - Total MMR change
  - Win rate (%)
  - Average MMR per game
- **Session List**: 
  - View all previous sessions
  - Session details (start MMR, end MMR, duration)
  - Expand to see individual games
  - Delete old sessions

### 4. **PWA (Progressive Web App)**
- Install on your device (PC, mobile, tablet)
- Works offline after first load
- Local database with SQLite (data saved in browser)
- Responsive design for all devices

## 🚀 Installation

### Prerequisites
- Node.js (v16 or higher) or Bun
- npm, yarn, or bun

### Installation Steps

1. **Install dependencies**:
   ```bash
   npm install
   # or
   bun install
   ```

2. **Start development server**:
   ```bash
   npm run dev
   # or
   bun run dev
   ```

3. **Open browser** at `http://localhost:5173`

---

## 🖥️ Desktop Application (Tauri)

### Prerequisites

1. **Install Rust** (one-time setup):
   - Download: https://www.rust-lang.org/tools/install
   - Run `rustup-init.exe` and press Enter

### Setup Tauri

```bash
# Install dependencies
bun install

# Initialize Tauri
bun run tauri init
```

### Create Windows Executable (.exe)

```bash
# Build executable (5-8 MB)
bun run tauri:build
```

The executable will be in `src-tauri/target/release/bundle/`:
- **msi/** - Windows installer
- **nsis/** - Alternative installer (5-8 MB)

### Test Desktop App in Development

```bash
bun run tauri:dev
```

See [TAURI_SETUP.md](./TAURI_SETUP.md) for detailed instructions.

### Why Tauri?
- ✅ **30x smaller**: 5-8 MB vs 180 MB (Electron)
- ✅ **Faster**: Instant startup
- ✅ **Less RAM**: ~50-100 MB
- ✅ **localStorage works perfectly**
- ✅ **All images included**

## 📦 Build for Production

```bash
npm run build
```

Built files will be in the `dist/` folder.

## 🛠️ Technologies Used

- **React 19** - UI Framework
- **Vite** - Build tool and dev server
- **Tailwind CSS 4** - Styling
- **localStorage** - Browser-based data persistence
- **Lucide React** - Icons
- **Vite PWA Plugin** - PWA functionality

## 📖 Usage

### MMR Calculator
1. Go to "MMR Calculator" tab
2. Enter your current MMR
3. Click "Calculate"
4. View your current rank and goals

### Start Gaming Session
1. Go to "Gaming Session" tab
2. Enter your starting MMR
3. Click "Start Session"
4. After each game:
   - Click "Win (+25 MMR)" if you won
   - Click "Loss (-25 MMR)" if you lost
   - Or click "Custom MMR" to enter a custom value (e.g., +30, -20)
5. When done playing, click "End Session"

### View History
1. Go to "History" tab
2. View your overall statistics
3. Explore your previous sessions
4. Click on a session to see game details

## 📱 Install as PWA

### Desktop (Chrome/Edge):
1. Open app in browser
2. Look for install icon in address bar
3. Click "Install"

### Android:
1. Open in Chrome
2. Menu (⋮) → "Add to Home screen"

### iOS (Safari):
1. Open in Safari
2. Share button → "Add to Home Screen"

## 📄 License

MIT License - Open source project

## 🙏 Credits

- Medal images: Valve Corporation (Dota 2)
- Developed with ❤️ for the Dota 2 community

---

**Good luck on your journey to Immortal! 🏆**

For detailed instructions in Spanish, see [INSTRUCCIONES.md](./INSTRUCCIONES.md)
