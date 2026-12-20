import {
  createIcons,
  Backpack,
  BookOpen,
  Compass,
  Crown,
  Eye,
  EyeOff,
  Flame,
  Footprints,
  Gamepad2,
  Gem,
  Heart,
  HeartPulse,
  Info,
  KeyRound,
  Mail,
  Map as MapIcon,
  Maximize2,
  Menu,
  MousePointer2,
  Music,
  Pause,
  Play,
  RotateCcw,
  Save,
  Settings,
  Shield,
  ShieldAlert,
  Skull,
  SlidersHorizontal,
  Sparkles,
  Star,
  Store,
  Swords,
  Trophy,
  User,
  Utensils,
  Volume2,
  VolumeX,
  Wand2,
  Wind,
  X,
  Zap,
  Check,
  AlertTriangle,
  Crosshair,
  ChevronDown,
  ChevronUp,
} from 'lucide';

export const GAME_ICON_SET = {
  Backpack,
  BookOpen,
  Compass,
  Crown,
  Eye,
  EyeOff,
  Flame,
  Footprints,
  Gamepad2,
  Gem,
  Heart,
  HeartPulse,
  Info,
  KeyRound,
  Mail,
  Map: MapIcon,
  Maximize2,
  Menu,
  MousePointer2,
  Music,
  Pause,
  Play,
  RotateCcw,
  Save,
  Settings,
  Shield,
  ShieldAlert,
  Skull,
  SlidersHorizontal,
  Sparkles,
  Star,
  Store,
  Swords,
  Trophy,
  User,
  Utensils,
  Volume2,
  VolumeX,
  Wand2,
  Wind,
  X,
  Zap,
  Check,
  AlertTriangle,
  Crosshair,
  ChevronDown,
  ChevronUp,
};

/**
 * Convierte todos los nodos `<i data-lucide="...">` en SVG vectoriales nítidos.
 */
export function refreshGameIcons(root = null) {
  if (typeof document === 'undefined') return;
  try {
    createIcons({
      icons: GAME_ICON_SET,
      attrs: {
        'stroke-width': 2.2,
        'aria-hidden': 'true',
      },
      ...(root ? { root } : {}),
    });
  } catch {
    // Ignorar en entornos sin DOM (tests headless)
  }
}

/**
 * Devuelve un nodo `<i data-lucide="...">` listo para hidratar o renderizar en plantillas.
 */
export function iconTag(name, cls = 'w-3.5 h-3.5') {
  return `<i data-lucide="${name}" class="game-icon ${cls}"></i>`;
}
