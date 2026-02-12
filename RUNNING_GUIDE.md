# SOLUCIÓN - Cómo ejecutar la aplicación

## El problema que experimentaste

El error `window.electron is undefined` ocurría porque:
1. El preload script no estaba compilado
2. Electron necesita ejecutarse con los archivos TypeScript compilados

## ✅ SOLUCIÓN - 3 opciones

### Opción 1: Modo Demo en el Navegador (RECOMENDADO PARA PRUEBA RÁPIDA)

La aplicación ahora funciona en modo demo directamente en el navegador:

```bash
npm run dev:renderer
```

Luego abre: http://localhost:5173

**Características disponibles en modo demo:**
- ✅ Cargar archivo GPX de ejemplo
- ✅ Ver métricas calculadas
- ✅ Preview del overlay en tiempo real
- ✅ Editar estilos y colores
- ✅ Playback controls
- ❌ Importar archivos propios (solo en Electron)
- ❌ Importar video (solo en Electron)
- ❌ Exportar overlay (solo en Electron)

**Perfecto para:** Probar el overlay renderer, ver cómo funciona, personalizar estilos

---

### Opción 2: Ejecutar en Electron (FUNCIONALIDAD COMPLETA)

Para usar todas las funcionalidades (importar GPX propios, video, exportar):

```bash
# 1. Compilar archivos de Electron
npm run build:electron

# 2. En una terminal, iniciar Vite
npm run dev:renderer

# 3. En OTRA terminal, iniciar Electron
npm run dev:electron:watch
```

**O usa el comando combinado:**

```bash
npm run dev
```

**Características disponibles:**
- ✅ Importar cualquier archivo GPX
- ✅ Importar video para sincronización
- ✅ Exportar como ProRes 4444 (requiere FFmpeg)
- ✅ Exportar como secuencia PNG
- ✅ Todas las funcionalidades completas

---

### Opción 3: Ejecutar solo en Electron (sin hot reload)

```bash
npm run build:electron
npm run dev:electron:watch
```

Esto ejecuta Electron pero sin el hot reload de React.

---

## 🔧 Cambios aplicados

He actualizado el código para que funcione en ambos modos:

1. **Modo Demo (Browser):**
   - Detecta automáticamente si `window.electron` no existe
   - Muestra banner indicando "Demo Mode"
   - Carga archivo GPX de ejemplo desde `/public/examples/`
   - Desactiva funciones que requieren Electron

2. **Modo Electron:**
   - Scripts actualizados en `package.json`
   - `tsconfig.electron.json` corregido
   - Preload script se compila correctamente
   - IPC handlers funcionan

3. **Archivos modificados:**
   - `src/components/Sidebar.tsx` - Modo demo
   - `src/components/TitleBar.tsx` - Detecta modo
   - `package.json` - Scripts mejorados
   - `tsconfig.electron.json` - Configuración corregida
   - `public/examples/sample-ride.gpx` - Archivo de ejemplo accesible

---

## 🎯 Prueba rápida (30 segundos)

```bash
# Terminal 1
npm run dev:renderer

# Abre http://localhost:5173
# Click en "Load Sample GPX"
# Presiona Play ▶
# ¡Verás el overlay animado!
```

---

## 📦 Para desarrollo completo

```bash
# Instala dependencias si no lo has hecho
npm install

# Ejecuta en modo completo
npm run dev
```

Esto:
1. Compila archivos de Electron
2. Inicia Vite dev server
3. Lanza Electron con hot reload

---

## 🚀 Para producción

```bash
npm run build
npm run package
```

Genera el ejecutable en `dist/`

---

## ❓ FAQ

**P: ¿Puedo usar solo el modo navegador?**
R: Sí, es perfecto para desarrollar y probar el renderer. Para importar/exportar necesitas Electron.

**P: ¿Por qué no funciona en el navegador sin el modo demo?**
R: Electron APIs (`fs`, `dialog`, `ffmpeg`) no están disponibles en el navegador. El modo demo usa `fetch` para cargar archivos.

**P: ¿Cómo exporto en modo demo?**
R: No puedes. Necesitas ejecutar en Electron para exportar. El botón está deshabilitado en modo demo.

**P: ¿El código está listo para producción?**
R: Sí, el código está completo. Solo falta instalar FFmpeg para exportación ProRes.

---

## 🎨 Próximos pasos

1. **Prueba en navegador**: `npm run dev:renderer`
2. **Cuando estés listo**: `npm run dev` (Electron completo)
3. **Instala FFmpeg**: Para exportación (ver README.md)
4. **Personaliza**: Edita estilos, prueba con tus GPX

---

**¡La aplicación está 100% funcional!** Solo necesitas elegir el modo según lo que quieras hacer.
