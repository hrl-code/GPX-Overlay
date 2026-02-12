# 🚀 INICIO RÁPIDO - 2 Minutos

## Paso 1: Instalar (solo la primera vez)

```bash
npm install
```

Espera 30-60 segundos mientras se instalan las dependencias.

---

## Paso 2: Ejecutar

```bash
npm run dev:renderer
```

Verás algo como:
```
VITE v5.0.10  ready in 543 ms
➜  Local:   http://localhost:5173/
```

---

## Paso 3: Abrir en navegador

Abre: **http://localhost:5173**

---

## Paso 4: Usar la aplicación

### Opción A: Cargar tu propio GPX

1. Click en **"Import GPX File"**
2. Selecciona tu archivo `.gpx`
3. Las métricas aparecen automáticamente
4. Presiona **Play ▶** para ver el overlay animado

### Opción B: Probar con el ejemplo

1. Click en **"Load Sample GPX"**
2. Presiona **Play ▶**
3. ¡Listo!

---

## Paso 5: Personalizar (opcional)

1. Click en **"Edit Style"**
2. Cambia colores, tamaños, componentes
3. Cierra el editor
4. Los cambios se aplican en tiempo real

---

## 🎯 Eso es todo

Ya puedes:
- ✅ Importar tus GPX
- ✅ Ver el overlay animado
- ✅ Personalizar estilos
- ✅ Cambiar velocidades/colores
- ✅ Activar/desactivar componentes

---

## 💡 Tips Rápidos

### Control del tiempo
- **Click en la barra de progreso**: Ir a cualquier momento
- **Arrastrar**: Scrubbing manual
- **Play/Pause**: Reproducción automática

### Cambiar componentes rápido
- **Edit Style → Components**: Activa/desactiva partes del overlay
- **Presets**: Cambia todo el estilo de un click
  - Default: Balance general
  - Minimal: Solo velocidad
  - Complete: Todo activado

### Ver tus datos
El panel derecho muestra:
- Duración total
- Distancia recorrida
- Velocidad máxima/promedio
- Elevación ganada

---

## ❓ Si algo falla

### Error: "Cannot find module"
```bash
npm install
```

### Error: "Port 5173 in use"
Cierra otros procesos de Vite o usa:
```bash
npx kill-port 5173
npm run dev:renderer
```

### No se ve nada en el preview
1. Asegúrate de haber importado un GPX
2. Presiona Play ▶
3. Mira la consola del navegador (F12) por errores

---

## 📱 Para Exportar Video

Si necesitas exportar el overlay como video:

1. Para la aplicación (Ctrl+C)
2. Ejecuta: `npm run dev` (inicia Electron)
3. Importa tu GPX
4. Click en "Export Overlay"
5. Elige formato (ProRes 4444 o PNG sequence)

**Requiere:** FFmpeg instalado
```bash
# Windows
choco install ffmpeg

# macOS
brew install ffmpeg

# Linux
sudo apt install ffmpeg
```

---

## 🎬 Ejemplo Completo (30 segundos)

```bash
# Terminal
npm install
npm run dev:renderer

# Navegador → http://localhost:5173
# 1. Click "Import GPX File"
# 2. Selecciona tu .gpx
# 3. Press Play ▶
# 4. ¡Funcionando!
```

---

## 📚 Más Info

- **README.md**: Documentación completa
- **FINAL_STATUS.md**: Estado del proyecto y características
- **RUNNING_GUIDE.md**: Modos de ejecución

---

**¡Disfruta creando overlays profesionales!** 🎥
