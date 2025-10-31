# 🎮 Guía de Instalación y Uso - Dota 2 MMR Tracker

## 📋 Pasos para Instalar y Ejecutar

### 1. Instalar Dependencias

Abre una terminal en la carpeta del proyecto y ejecuta:

```bash
npm install
```

O si usas bun:
```bash
bun install
```

### 2. Iniciar el Servidor de Desarrollo

```bash
npm run dev
```

O con bun:
```bash
bun run dev
```

### 3. Abrir en el Navegador

La aplicación se abrirá automáticamente en `http://localhost:5173`

---

## 🎯 Cómo Usar la Aplicación

### 📊 Calculadora de MMR

1. **Navega a la pestaña "MMR Calculator"**
2. **Ingresa tu MMR actual** en el campo de texto
3. **Haz clic en "Calculate"**
4. **Visualiza**:
   - Tu rango actual con imagen
   - Cuánto MMR necesitas para el siguiente nivel
   - Cuántas victorias aproximadas necesitas
   - Cuánto MMR puedes perder antes de bajar de rango

**Ejemplo**: Si ingresas `3500`, verás que estás en **Legend II** y necesitas `42 MMR` (aprox. 2 victorias) para llegar a **Legend III**.

---

### 🎮 Rastreador de Sesiones (Jornada Dotera)

#### **Iniciar una Sesión**

1. **Ve a la pestaña "Gaming Session"**
2. **Ingresa tu MMR inicial** (ej: 3500)
3. **Haz clic en "Start Session"**

#### **Registrar Partidas**

Después de cada partida, tienes 3 opciones:

##### Opción 1: Victoria Estándar
- Haz clic en **"Win (+25 MMR)"**
- Se agregará automáticamente +25 MMR

##### Opción 2: Derrota Estándar
- Haz clic en **"Loss (-25 MMR)"**
- Se restará automáticamente -25 MMR

##### Opción 3: MMR Personalizado ⭐
**Esta es la funcionalidad especial que pediste:**

1. Haz clic en **"Custom MMR"**
2. Ingresa el cambio de MMR:
   - Para victorias con más MMR: `30`, `35`, `40`, etc.
   - Para derrotas con menos MMR: `-20`, `-15`, etc.
   - Para derrotas normales: `-25`
3. Haz clic en **"Save"**

**Ejemplos de uso**:
- Ganaste y te dieron 30 MMR → Ingresa: `30`
- Perdiste pero solo perdiste 20 MMR → Ingresa: `-20`
- Ganaste pero solo ganaste 20 MMR → Ingresa: `20`

#### **Durante la Sesión Verás**:
- **MMR Actual**: Tu MMR actualizado en tiempo real
- **Cambio Total**: Cuánto MMR has ganado/perdido en la sesión
- **Victorias y Derrotas**: Contador de W/L
- **Rango Actual**: Tu medalla actualizada con imagen
- **Historial de Partidas**: Lista de todas las partidas con opción de eliminar

#### **Terminar la Sesión**

1. Cuando termines de jugar, haz clic en **"End Session"**
2. La sesión se guardará automáticamente en el historial

---

### 📈 Historial de Sesiones

1. **Ve a la pestaña "History"**
2. **Visualiza tus estadísticas globales**:
   - Total de sesiones
   - Total de partidas jugadas
   - Victorias y derrotas totales
   - Cambio total de MMR
   - Tasa de victorias (%)
   - MMR promedio por partida

3. **Explora tus sesiones anteriores**:
   - Haz clic en una sesión para expandirla
   - Ve todas las partidas de esa sesión
   - Elimina sesiones antiguas si lo deseas

---

## 💾 Almacenamiento de Datos

- **Todos los datos se guardan localmente** en tu navegador (localStorage)
- **No se envía nada a internet**
- **Los datos persisten** incluso si cierras el navegador
- **Para limpiar datos**: Borra el localStorage del navegador o elimina sesiones manualmente

---

## 📱 Instalar como Aplicación (PWA)

### En Windows/Mac (Chrome/Edge):
1. Abre la aplicación en el navegador
2. Busca el ícono de instalación (⊕) en la barra de direcciones
3. Haz clic en "Instalar"
4. La aplicación se instalará como una app nativa

### En Android:
1. Abre en Chrome
2. Menú (⋮) → "Agregar a pantalla de inicio"

### En iPhone/iPad:
1. Abre en Safari
2. Botón compartir → "Agregar a pantalla de inicio"

---

## 🎨 Características de la Interfaz

- **Diseño oscuro** optimizado para sesiones largas de juego
- **Responsive**: Funciona en móvil, tablet y desktop
- **Animaciones suaves** para mejor experiencia
- **Colores intuitivos**:
  - 🟢 Verde = Victorias / MMR ganado
  - 🔴 Rojo = Derrotas / MMR perdido
  - 🔵 Azul = Información general
  - 🟣 Morado = Siguiente medalla
  - 🟠 Naranja = Advertencias de derank

---

## 🐛 Solución de Problemas

### Las imágenes de medallas no se ven
- Verifica que todas las imágenes `.webp` estén en la carpeta `public/`
- Recarga la página con Ctrl+F5

### Los datos no se guardan
- Verifica que tu navegador permita localStorage
- No uses modo incógnito (los datos se borran al cerrar)

### La aplicación no carga
- Verifica que las dependencias estén instaladas: `npm install`
- Limpia la caché: `npm run build` y vuelve a `npm run dev`

---

## 🚀 Compilar para Producción

```bash
npm run build
```

Los archivos compilados estarán en `dist/`. Puedes:
- Subirlos a un hosting (Netlify, Vercel, GitHub Pages)
- Servirlos con cualquier servidor web
- Compartirlos con amigos

---

## 📊 Ejemplo de Flujo Completo

1. **Abro la app** → Voy a "Gaming Session"
2. **Inicio sesión** con MMR 3500
3. **Juego y gano** → Clic en "Win (+25 MMR)" → Ahora tengo 3525
4. **Juego y pierdo** → Clic en "Loss (-25 MMR)" → Ahora tengo 3500
5. **Juego y gano con bonus** → Clic en "Custom MMR" → Ingreso `30` → Ahora tengo 3530
6. **Juego y pierdo menos** → Clic en "Custom MMR" → Ingreso `-20` → Ahora tengo 3510
7. **Termino de jugar** → Clic en "End Session"
8. **Veo mi historial** → Voy a "History" → Veo que gané 10 MMR en total (2W-2L)

---

## 🎯 Consejos de Uso

- **Inicia una sesión** cada vez que vayas a jugar varias partidas seguidas
- **Usa el MMR personalizado** cuando el juego te dé más o menos MMR del estándar
- **Revisa tu historial** para analizar tu progreso semanal/mensual
- **Instala como PWA** para acceso rápido desde el escritorio
- **Usa la calculadora** para establecer metas de MMR

---

## 🏆 ¡Disfruta rastreando tu camino a Immortal!

Si tienes dudas o sugerencias, no dudes en preguntar.
