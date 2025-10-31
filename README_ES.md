# Dota 2 MMR Tracker 🎮

Una aplicación web progresiva (PWA) para rastrear tu MMR de Dota 2 y gestionar tus sesiones de juego.

## Características ✨

### 1. **Calculadora de MMR**
- Ingresa tu MMR actual y descubre tu rango
- Visualiza cuánto MMR necesitas para el siguiente rango
- Calcula cuántas victorias necesitas para subir de rango
- Muestra advertencias de derank (cuánto MMR puedes perder antes de bajar de rango)
- Soporte para todos los rangos desde Herald hasta Immortal

### 2. **Rastreador de Sesiones**
- **Iniciar Jornada Dotera**: Comienza una sesión con tu MMR inicial
- **Agregar Partidas**: 
  - Botón rápido para victoria (+25 MMR)
  - Botón rápido para derrota (-25 MMR)
  - **Entrada manual de MMR**: Ingresa valores personalizados (positivos o negativos) para cuando ganes o pierdas más o menos MMR
- **Visualización en tiempo real**:
  - MMR actual
  - Cambio total de MMR en la sesión
  - Contador de victorias y derrotas
  - Rango actual con imagen
- **Historial de partidas**: Ve todas las partidas de la sesión actual
- **Terminar Jornada**: Finaliza la sesión y guarda todos los datos

### 3. **Historial de Sesiones**
- **Estadísticas Globales**:
  - Total de sesiones completadas
  - Total de partidas jugadas
  - Victorias y derrotas totales
  - Cambio total de MMR
  - Tasa de victorias (%)
  - MMR promedio por partida
- **Lista de Sesiones**: 
  - Ve todas tus sesiones anteriores
  - Detalles de cada sesión (MMR inicial, final, duración)
  - Expandir para ver las partidas individuales
  - Eliminar sesiones antiguas

### 4. **PWA (Progressive Web App)**
- Instálala en tu dispositivo (PC, móvil, tablet)
- Funciona offline después de la primera carga
- Base de datos local con SQLite (tus datos se guardan en tu navegador)
- Diseño responsive para todos los dispositivos

## Instalación 🚀

### Requisitos previos
- Node.js (v16 o superior) o Bun
- npm, yarn o bun

### Pasos de instalación

1. **Clona el repositorio** (si aplica) o navega a la carpeta del proyecto

2. **Instala las dependencias**:
   ```bash
   # Con npm
   npm install

   # Con bun
   bun install

   # Con yarn
   yarn install
   ```

3. **Inicia el servidor de desarrollo**:
   ```bash
   # Con npm
   npm run dev

   # Con bun
   bun run dev

   # Con yarn
   yarn dev
   ```

4. **Abre tu navegador** en `http://localhost:5173` (o el puerto que indique la consola)

## Compilación para Producción 📦

```bash
# Con npm
npm run build

# Con bun
bun run build

# Con yarn
yarn build
```

Los archivos compilados estarán en la carpeta `dist/`. Puedes servirlos con cualquier servidor web estático.

## Uso 📖

### Calculadora de MMR
1. Ve a la pestaña "MMR Calculator"
2. Ingresa tu MMR actual
3. Haz clic en "Calculate"
4. Visualiza tu rango actual y los objetivos para subir

### Iniciar una Sesión de Juego
1. Ve a la pestaña "Gaming Session"
2. Ingresa tu MMR inicial
3. Haz clic en "Start Session"
4. Después de cada partida:
   - Haz clic en "Win (+25 MMR)" si ganaste
   - Haz clic en "Loss (-25 MMR)" si perdiste
   - O haz clic en "Custom MMR" para ingresar un valor personalizado (ej: +30, -20)
5. Cuando termines de jugar, haz clic en "End Session"

### Ver Historial
1. Ve a la pestaña "History"
2. Visualiza tus estadísticas generales
3. Explora tus sesiones anteriores
4. Haz clic en una sesión para ver los detalles de las partidas

## Tecnologías Utilizadas 🛠️

- **React 19** - Framework de UI
- **Vite** - Build tool y dev server
- **Tailwind CSS 4** - Estilos y diseño
- **localStorage** - Persistencia de datos en el navegador
- **Lucide React** - Iconos
- **Vite PWA Plugin** - Funcionalidad de PWA

## Estructura del Proyecto 📁

```
mmrcalculator/
├── public/              # Imágenes de medallas y assets estáticos
│   ├── herald-1.webp
│   ├── guardian-1.webp
│   ├── ...
│   └── immortal.webp
├── src/
│   ├── components/      # Componentes de React
│   │   ├── MmrCalculator.jsx
│   │   ├── SessionTracker.jsx
│   │   └── SessionHistory.jsx
│   ├── utils/           # Utilidades y lógica
│   │   ├── database.js  # Gestión de SQLite
│   │   └── ranks.js     # Lógica de rangos y MMR
│   ├── App.jsx          # Componente principal
│   ├── main.jsx         # Punto de entrada
│   └── index.css        # Estilos globales
├── index.html
├── package.json
└── vite.config.js       # Configuración de Vite y PWA
```

## Características de la Base de Datos 💾

La aplicación usa SQLite (via SQL.js) que se ejecuta completamente en tu navegador. Los datos se guardan en `localStorage` y persisten entre sesiones.

### Tablas:
- **sessions**: Almacena las sesiones de juego (MMR inicial, final, fechas)
- **games**: Almacena las partidas individuales (cambio de MMR, victoria/derrota)

### Privacidad:
- Todos los datos se guardan localmente en tu navegador
- No se envía información a ningún servidor
- Puedes limpiar los datos borrando el localStorage del navegador

## Soporte de Navegadores 🌐

- Chrome/Edge (recomendado)
- Firefox
- Safari
- Opera
- Cualquier navegador moderno con soporte para PWA

## Instalación como PWA 📱

### En Desktop (Chrome/Edge):
1. Abre la aplicación en tu navegador
2. Busca el ícono de instalación en la barra de direcciones
3. Haz clic en "Instalar"

### En Móvil (Android):
1. Abre la aplicación en Chrome
2. Toca el menú (⋮)
3. Selecciona "Agregar a pantalla de inicio"

### En iOS (Safari):
1. Abre la aplicación en Safari
2. Toca el botón de compartir
3. Selecciona "Agregar a pantalla de inicio"

## Contribuciones 🤝

Las contribuciones son bienvenidas. Si encuentras algún bug o tienes sugerencias, no dudes en crear un issue o pull request.

## Licencia 📄

Este proyecto es de código abierto y está disponible bajo la licencia MIT.

## Créditos 🙏

- Imágenes de medallas: Valve Corporation (Dota 2)
- Desarrollado con ❤️ para la comunidad de Dota 2

---

**¡Buena suerte en tu camino a Immortal! 🏆**
