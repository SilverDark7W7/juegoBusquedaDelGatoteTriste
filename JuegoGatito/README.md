# Susana y su Gatote Triste: Sabores del Corazón

RPG 3D de exploración, cocina y combate por turnos construido con **Three.js**, **Vite**, **Tailwind CSS** y **Web Audio API**, organizado bajo una arquitectura **MVC (Model-View-Controller)** desacoplada mediante un `EventBus`.

## Estructura MVC

```
src/
├── main.js                       # Composition root (inicializa Models, Views y Controllers)
├── core/
│   └── EventBus.js               # Pub/Sub para desacoplar capas
├── data/                         # Datos estáticos y configuración del juego
│   ├── audioData.js
│   ├── enemiesData.js
│   ├── lettersData.js
│   ├── mapData.js
│   └── recipesData.js
├── models/                       # MODEL: Estado y reglas puras (sin DOM ni Three.js)
│   ├── CombatModel.js
│   ├── CookingModel.js
│   ├── GameStateModel.js
│   ├── PlayerModel.js
│   ├── SaveModel.js
│   └── WorldModel.js
├── views/                        # VIEW: Presentación 3D, UI DOM/Canvas y Audio
│   ├── AudioView.js
│   ├── three/
│   │   ├── ModelFactory.js
│   │   ├── Scene3DView.js
│   │   └── TextureFactory.js
│   └── ui/
│       ├── CombatView.js
│       ├── CookingView.js
│       ├── HudView.js
│       ├── MinimapView.js
│       ├── ModalsView.js
│       └── PortraitsSvg.js
└── controllers/                  # CONTROLLER: Entrada y orquestación Model <-> View
    ├── CombatController.js
    ├── CookingController.js
    ├── ExplorationController.js
    ├── GameController.js
    └── InputController.js
```

## Comandos

```bash
npm install      # Instala dependencias
npm run dev      # Inicia servidor de desarrollo Vite
npm run build    # Genera build de producción en dist/
npm test         # Ejecuta pruebas unitarias de los Models
```

## Controles

- **WASD / ↑↓:** Caminar
- **Mouse (arrastrar o Ratón Libre) / ←→ / Q:** Girar cámara 360°
- **V:** Alternar 1ª / 3ª persona
- **E / Espacio:** Interactuar / Cocinar / Abrir cofres y puertas
- **F:** Maullar (pista hacia el Gatote Negro)
- **C:** Recetario · **M:** Diario de Cartitas
