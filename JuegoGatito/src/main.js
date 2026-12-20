import './styles/main.css';
import { EventBus } from './core/EventBus.js';
import { GameStateModel } from './models/GameStateModel.js';
import { PlayerModel } from './models/PlayerModel.js';
import { WorldModel } from './models/WorldModel.js';
import { CombatModel } from './models/CombatModel.js';
import { CookingModel } from './models/CookingModel.js';
import { SaveModel } from './models/SaveModel.js';
import { SettingsModel } from './models/SettingsModel.js';
import { ProgressModel } from './models/ProgressModel.js';
import { Scene3DView } from './views/three/Scene3DView.js';
import { HudView } from './views/ui/HudView.js';
import { MinimapView } from './views/ui/MinimapView.js';
import { CombatView } from './views/ui/CombatView.js';
import { CookingView } from './views/ui/CookingView.js';
import { ModalsView } from './views/ui/ModalsView.js';
import { IntroCutsceneView } from './views/ui/IntroCutsceneView.js';
import { AudioView } from './views/AudioView.js';
import { GameController } from './controllers/GameController.js';

function bootstrap() {
  const bus = new EventBus();

  // Models
  const gameState = new GameStateModel(bus);
  const playerModel = new PlayerModel(bus);
  const worldModel = new WorldModel(bus);
  const combatModel = new CombatModel(bus);
  const cookingModel = new CookingModel(bus);
  const saveModel = new SaveModel();
  const settingsModel = new SettingsModel();
  const progressModel = new ProgressModel();

  // Views
  const gameCanvas = document.getElementById('game-canvas');
  const minimapCanvas = document.getElementById('minimap-canvas');

  const scene3DView = new Scene3DView(gameCanvas);
  const hudView = new HudView();
  const minimapView = new MinimapView(minimapCanvas);
  const combatView = new CombatView();
  const cookingView = new CookingView();
  const modalsView = new ModalsView();
  const introCutsceneView = new IntroCutsceneView();
  const audioView = new AudioView();

  // Main Controller
  const game = new GameController({
    bus,
    gameState,
    playerModel,
    worldModel,
    combatModel,
    cookingModel,
    saveModel,
    settingsModel,
    progressModel,
    scene3DView,
    hudView,
    minimapView,
    combatView,
    cookingView,
    modalsView,
    introCutsceneView,
    audioView,
    canvas: gameCanvas,
  });

  game.init();
}

window.addEventListener('DOMContentLoaded', bootstrap);
