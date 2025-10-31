# ⚡ Comandos Rápidos

## 🌐 Desarrollo Web (navegador)

```bash
# Instalar dependencias
bun install

# Ejecutar en navegador
bun run dev
```

Abre: http://localhost:5173

---

## 🖥️ Aplicación de Escritorio con Tauri

### Primera vez (Setup):

1. **Instalar Rust** (solo una vez):
   - Descarga: https://www.rust-lang.org/tools/install
   - Ejecuta `rustup-init.exe`
   - Presiona Enter

2. **Instalar dependencias**:
```bash
bun install
```

3. **Inicializar Tauri**:
```bash
bun run tauri init
```

### Uso diario:

```bash
# Probar en ventana de escritorio (con hot-reload)
bun run tauri:dev

# Crear ejecutable .exe (5-8 MB)
bun run tauri:build
```

**El .exe estará en**: `src-tauri/target/release/bundle/`

---

## 📦 Archivos Generados

Después de `bun run tauri:build`:

```
src-tauri/target/release/bundle/
├── msi/
│   └── Dota 2 MMR Tracker_1.0.0_x64_en-US.msi
└── nsis/
    └── Dota 2 MMR Tracker_1.0.0_x64-setup.exe  ← Instalador (5-8 MB)
```

---

## 🎯 Uso Rápido

### Para desarrollo web:
```bash
bun run dev
```

### Para desarrollo desktop:
```bash
bun run tauri:dev
```

### Para crear .exe:
```bash
bun run tauri:build
```

---

## 📊 Ventajas de Tauri

- ✅ **Súper ligero**: 5-8 MB (vs 180 MB con Electron)
- ✅ **Rápido**: Arranque instantáneo
- ✅ **Menos RAM**: ~50-100 MB
- ✅ **localStorage**: Funciona perfectamente
- ✅ **Todas las imágenes**: Incluidas automáticamente

**¡Eso es todo!** 🚀

Ver [TAURI_SETUP.md](./TAURI_SETUP.md) para guía detallada.
