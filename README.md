<div align="center">

![Christmas Magic Lab](docs/banner.svg)

# Christmas Magic Lab

**Una felicitación navideña interactiva en 3D: una bola de nieve de cristal, música, mensajes que cambian en cada visita y un deseo hecho con cariño.**

[![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white)](https://vite.dev/)
[![Three.js](https://img.shields.io/badge/Three.js-R3F-000000?logo=threedotjs&logoColor=white)](https://threejs.org/)
[![Framer Motion](https://img.shields.io/badge/Framer_Motion-animations-ff4fd8)](https://www.framer.com/motion/)
[![License](https://img.shields.io/badge/uso-personal-ffd166)](#licencia)

</div>

---

## ✨ Qué es

**Christmas Magic Lab** es una experiencia web navideña premium, cinematográfica e interactiva construida alrededor de una **bola de nieve de cristal en 3D**. No es una postal estática: es un pequeño mundo que se puede tocar, girar, agitar y descubrir.

La experiencia guía al visitante por cuatro escenas:

1. **Carga** — una entrada suave con una frase navideña aleatoria.
2. **Intro** — un mensaje personal sobre un cielo de auroras y partículas doradas.
3. **Explorar** — la bola de cristal interactiva: girar, hacer zoom, descubrir secretos, agitar la nieve, activar/desactivar efectos y escuchar música.
4. **Mensaje y final** — un agradecimiento de corazón y un cierre de *Feliz Navidad* con un deseo que **cambia en cada visita**.

> 💌 **Cada vez que se abre el enlace, el deseo final y la dedicatoria son distintos.** La experiencia elige mensajes aleatorios para que cada visita se sienta única.

---

## 📸 Capturas

<div align="center">

| Intro | Explorar |
|---|---|
| ![Intro](docs/screenshots/intro.png) | ![Explore](docs/screenshots/explore.png) |

| Mensaje | Final (deseo aleatorio) |
|---|---|
| ![Mensaje](docs/screenshots/message.png) | ![Final](docs/screenshots/final.png) |

| Modo sin nieve (Papá Noel en trineo) | Móvil |
|---|---|
| ![Papá Noel](docs/screenshots/santa.png) | ![Móvil](docs/screenshots/mobile.png) |

</div>

---

## 🎄 Funcionalidades

- **Bola de nieve 3D en cristal** con refracción/transmisión, reflejos, brillo y base iluminada.
- **Interacción real**: arrastrar para girar, rueda/pellizco para zoom, agitar la bola para una tormenta de nieve.
- **5 secretos ocultos** (estrella, regalos, árbol, terminal, constelación git) con mensajes sorpresa.
- **Mensajes aleatorios en cada visita** (38 mensajes en total):
  - 8 frases de carga
  - 8 saludos navideños durante la exploración
  - 14 deseos de final
  - 8 dedicatorias universales
- **Música navideña alegre** estilo caja de música (*Jingle Bells*, dominio público) generada con Web Audio API — sin archivos de audio externos. Empieza con un gesto del usuario y puede silenciarse.
- **Modo sin nieve**: al desactivar la nieve aparece **Papá Noel en trineo** dando vueltas alrededor de la bola con regalos.
- **Controles de experiencia**: nieve, rotación automática, brillo, música y agitar.
- **Compartir**: copiar/enviar el enlace (Web Share API + fallback al portapapeles).
- **Responsive**: escritorio, tablet y móvil.
- **Accesible y cuidadoso**: respeta `prefers-reduced-motion`, soporte táctil, fallback si no hay WebGL.
- **Sin recursos externos**: fuentes autoalojadas, música sintetizada, favicon propio en SVG. Todo funciona en local.

---

## 🧱 Stack tecnológico

| Capa | Tecnología |
|---|---|
| UI | React 19 + JSX |
| Bundler | Vite 8 |
| 3D | Three.js + React Three Fiber + Drei |
| Postprocesado | @react-three/postprocessing (Bloom, Vignette, Noise) |
| Animación UI | Framer Motion |
| Estilos | CSS moderno (custom properties, clamp, grid/flex, safe-area) |
| Tipografías | @fontsource (Cormorant Garamond + Inter), autoalojadas |
| Audio | Web Audio API (melodía sintetizada, sin mp3) |
| Estado | Store propio con `useSyncExternalStore` + bus de efectos |
| Lint/Formato | ESLint 9 (flat config) + Prettier |

---

## 📁 Estructura del proyecto

```text
christmas-3d-experience/
├── docs/
│   ├── banner.svg                 # Banner animado del README
│   └── screenshots/               # Capturas de la experiencia
├── frontend/
│   ├── public/
│   │   └── favicon.svg            # Favicon propio (bola de nieve)
│   ├── src/
│   │   ├── components/
│   │   │   ├── atoms/             # Botón, chip, iconos, marca
│   │   │   └── organisms/         # Intro, HUD, mensaje, final, toasts, fallback...
│   │   ├── config/
│   │   │   ├── copy.js            # Todos los textos y mensajes aleatorios
│   │   │   ├── experienceConfig.js# Presets de calidad, cámara, tiempos
│   │   │   └── palette.js         # Paleta de color
│   │   ├── hooks/                 # Tier de dispositivo, shake, secretos, interacción
│   │   ├── scene/
│   │   │   ├── globe/             # Bola, cristal, base, interior, Papá Noel
│   │   │   ├── particles/         # Nieve, polvo mágico, chispas
│   │   │   ├── effects/           # Postprocesado
│   │   │   ├── CameraRig.jsx      # Cámara y transiciones
│   │   │   ├── ExperienceCanvas.jsx
│   │   │   ├── EnvironmentStudio.jsx
│   │   │   ├── LightingRig.jsx
│   │   │   ├── FloorStage.jsx
│   │   │   └── SkyDome.jsx
│   │   ├── services/              # Música (Web Audio) y compartir
│   │   ├── state/                 # Store global + bus de efectos
│   │   ├── styles/                # Estilos globales
│   │   ├── utils/                 # Matemáticas y random
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── eslint.config.js
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
├── .gitignore
├── .prettierrc.json
├── package.json
└── package-lock.json
```

---

## 🚀 Puesta en marcha

### Requisitos

- Node.js 18+ (recomendado 20+)
- npm

### Instalar y ejecutar

```bash
npm install
npm run dev
```

Abre la URL que muestra Vite (normalmente `http://localhost:5173`).

### Otros comandos

```bash
npm run build        # Build de producción
npm run preview      # Previsualizar el build
npm run lint         # Lint
npm run format       # Formatear con Prettier
```

---

## 🎁 Mensajes aleatorios

El corazón del proyecto es que **cada visita se siente distinta**. Los textos se centralizan en `frontend/src/config/copy.js` y se eligen al azar:

- **Carga**: frases como *«Encendiendo las luces del árbol…»* o *«Puliendo el brillo dorado…»*.
- **Exploración**: saludos navideños que aparecen como pequeños toasts.
- **Final**: un deseo y una dedicatoria diferentes cada vez, con una nota que invita a volver a abrirlo.

---

## 🎨 Detalles de diseño

- Paleta **navy / nieve / dorado champagne / esmeralda** con ambiente nocturno y aurora.
- Cristal con transmisión, reflejos y *clearcoat*.
- Nieve interior y exterior por partículas (shader), con tormenta al agitar.
- Iluminación cálida + luz interior para que el árbol y los regalos destaquen.
- Música de caja de música generada por código (sin assets de audio).
- Interfaz de cristal (*glassmorphism*) coherente en todos los overlays.

---

## ☁️ Despliegue en Vercel

1. Importa el repositorio en Vercel.
2. Configura:
   - **Root Directory:** `frontend`
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
3. Despliega y comparte el enlace.

---

## Licencia

Proyecto personal creado con cariño por **Patri** (Patricia Aparicio Díaz).

Este proyecto nace como un regalo: una forma de dar las gracias y compartir un poquito de magia con quien llegue hasta aquí.  
Si te inspira, si te saca una sonrisa o si te hace querer crear algo bonito, entonces ya ha cumplido su misión.

<div align="center">

![Feliz Navidad](docs/footer.svg)

</div>
