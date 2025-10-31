const toIco = require('to-ico');
const fs = require('fs');
const path = require('path');

async function generateIcon() {
  try {
    const pngPath = path.join(__dirname, 'public', 'favicon.png');
    const icoPath = path.join(__dirname, 'public', 'app-icon.ico');
    
    const pngBuffer = fs.readFileSync(pngPath);
    
    // Generar ICO con múltiples tamaños
    const icoBuffer = await toIco([pngBuffer], {
      sizes: [16, 24, 32, 48, 64, 128, 256],
      resize: true
    });
    
    fs.writeFileSync(icoPath, icoBuffer);
    console.log('✅ Icono generado exitosamente en public/app-icon.ico');
  } catch (error) {
    console.error('❌ Error generando icono:', error);
    process.exit(1);
  }
}

generateIcon();
