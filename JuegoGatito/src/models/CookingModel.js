import { RECIPES_DATA } from '../data/recipesData.js';

export const LASANA_SEQUENCE = [
  { key: 'pasta', label: '🟨 Colocar lámina de pasta', mode: 'tap' },
  { key: 'salsa', label: '🍅 Esparcir salsa boloñesa', mode: 'spread' },
  { key: 'bechamel', label: '🥛 Esparcir bechamel cremosa', mode: 'spread' },
  { key: 'pasta', label: '🟨 Segunda lámina de pasta', mode: 'tap' },
  { key: 'salsa', label: '🍅 Segunda capa de boloñesa', mode: 'spread' },
  { key: 'bechamel', label: '🥛 Capa final de bechamel', mode: 'spread' },
];

export class CookingModel {
  constructor(bus) {
    this.bus = bus;
    this.reset();
  }

  reset() {
    this.activeRecipe = null;
    this.template = null;
    this.phase = 1;
    this.totalPhases = 3;
    this.progress = 0;
    this.quality = 100;
    this.label = 'Progreso del platillo';
    this.subtitle = '';
    this.completed = false;
    this.state = {};
  }

  start(recipeKey) {
    const recipe = RECIPES_DATA[recipeKey];
    if (!recipe) return null;

    this.activeRecipe = recipeKey;
    this.template = recipe.cookTemplate || recipeKey;
    this.phase = 1;
    this.totalPhases = 3;
    this.progress = 0;
    this.quality = 100;
    this.completed = false;
    this.label = 'Paso 1/3 · Preparación';

    if (this.template === 'chocolate') {
      this.subtitle =
        recipeKey === 'chocolate'
          ? 'Paso 1/3: Echa las 3 onzas de chocolate y vierte la leche tibia en la olla.'
          : `Paso 1/3: Prepara la base de ${recipe.name}: agrega los 3 ingredientes y vierte el caldo/infusión.`;
      this.state = {
        barsAdded: [false, false, false],
        milkLevel: 0,
        heat: 58,
        flameLevel: 'medium',
        heatDriftPhase: 0,
        foam: 0,
        combo: 0,
        cheeseMelted: 0,
        cheeseTarget: 4,
      };
    } else if (this.template === 'huevos') {
      this.subtitle =
        recipeKey === 'huevos'
          ? 'Paso 1/3: Casca los 3 huevitos en el tazón (si cae una cascarita, quítala de un toque).'
          : `Paso 1/3: Prepara la masa de ${recipe.name} al ritmo en la zona verde (3 toques).`;
      this.state = {
        cracked: 0,
        shellPiece: false,
        sweetPos: 0,
        sweetDir: 1,
        whisk: 0,
        salted: false,
        buttered: false,
        panSpots: [
          { id: 0, cook: 18, folded: false, x: 24, y: 34 },
          { id: 1, cook: 46, folded: false, x: 64, y: 30 },
          { id: 2, cook: 10, folded: false, x: 46, y: 54 },
          { id: 3, cook: 34, folded: false, x: 26, y: 72 },
          { id: 4, cook: 24, folded: false, x: 72, y: 68 },
        ],
        panHeat: 58,
        panMode: 'gentle',
      };
    } else if (this.template === 'atun') {
      this.subtitle =
        recipeKey === 'atun'
          ? 'Paso 1/3: Desliza el cuchillo sobre los tomates para cortarlos en cubitos jugosos.'
          : `Paso 1/3: Pica los ingredientes frescos para ${recipe.name} en la tabla.`;
      this.state = {
        tomatoes: [
          { id: 0, cuts: 0 },
          { id: 1, cuts: 0 },
          { id: 2, cuts: 0 },
          { id: 3, cuts: 0 },
        ],
        lidOpen: 0,
        flaked: [false, false, false, false],
        mixPos: 0,
        mixDir: 1,
        sauteHits: 0,
        seasoned: false,
      };
    } else if (this.template === 'lasana') {
      this.subtitle =
        recipeKey === 'lasana'
          ? 'Paso 1/3: Arma los 2 pisos de lasaña colocando pasta y esparciendo cada salsa con el cucharón.'
          : `Paso 1/3: Arma las capas de ${recipe.name} paso a paso con mucho sazón.`;
      this.state = {
        step: 0,
        spreadPct: 0,
        layers: [],
        grated: 0,
        bake: 0,
        ovenHigh: true,
      };
    }

    return this.getSnapshot();
  }

  stop() {
    this.reset();
  }

  penalizeQuality(amount) {
    this.quality = Math.max(45, this.quality - amount);
  }

  getQualityRating() {
    if (this.quality >= 88) {
      return {
        stars: '⭐⭐⭐',
        title: 'Obra Maestra del Corazón',
        bonusPortion: true,
      };
    }
    if (this.quality >= 68) {
      return {
        stars: '⭐⭐',
        title: 'Delicioso',
        bonusPortion: false,
      };
    }
    return {
      stars: '⭐',
      title: 'Hecho con Cariño',
      bonusPortion: false,
    };
  }

  getSnapshot() {
    return {
      recipeKey: this.activeRecipe,
      template: this.template || this.activeRecipe,
      recipe: this.activeRecipe ? RECIPES_DATA[this.activeRecipe] : null,
      phase: this.phase,
      totalPhases: this.totalPhases,
      progress: Math.max(0, Math.min(100, Math.round(this.progress))),
      quality: Math.round(this.quality),
      rating: this.getQualityRating(),
      label: this.label,
      subtitle: this.subtitle,
      completed: this.completed,
      state: structuredClone(this.state),
    };
  }

  // ==========================================================
  // 1. CHOCOLATE CON QUESO (3 fases)
  // ==========================================================
  addChocolateBar(index) {
    if (this.template !== 'chocolate' || this.phase !== 1 || this.completed) return null;
    if (this.state.barsAdded[index]) return null;
    this.state.barsAdded[index] = true;
    this.updateChocolatePhase1Progress();
    return { sfx: 'pop', phaseChanged: this.phase === 2, snapshot: this.getSnapshot() };
  }

  pourMilk(amount = 14) {
    if (this.template !== 'chocolate' || this.phase !== 1 || this.completed) return null;
    this.state.milkLevel = Math.min(100, this.state.milkLevel + amount);
    const prevPhase = this.phase;
    this.updateChocolatePhase1Progress();
    return {
      sfx: 'pour',
      phaseChanged: this.phase !== prevPhase,
      snapshot: this.getSnapshot(),
    };
  }

  updateChocolatePhase1Progress() {
    const barsCount = this.state.barsAdded.filter(Boolean).length;
    const ratio = (barsCount / 3) * 0.55 + (this.state.milkLevel / 100) * 0.45;
    this.progress = Math.round(ratio * 33);
    this.label = `Paso 1/3 · Chocolate ${barsCount}/3 · Leche ${Math.round(this.state.milkLevel)}%`;
    if (barsCount === 3 && this.state.milkLevel >= 100) {
      this.phase = 2;
      this.progress = 33;
      this.state.heat = 58;
      this.state.flameLevel = 'medium';
      this.state.heatDriftPhase = 0;
      this.label = 'Paso 2/3 · Espumando con molinillo';
      this.subtitle =
        'Paso 2/3: Regula la llama (Bajo enfría · Medio estabiliza · Alto calienta) y bate con el molinillo en la zona verde.';
    }
  }

  stokeChocolateFire(level = null) {
    if (this.template !== 'chocolate' || this.phase < 2 || this.completed) return null;
    if (level === 'low' || level === 'medium' || level === 'high') {
      this.state.flameLevel = level;
    } else {
      const order = ['low', 'medium', 'high'];
      const nextIdx = (order.indexOf(this.state.flameLevel) + 1) % order.length;
      this.state.flameLevel = order[nextIdx];
    }
    // Pequeño empujón táctil inmediato sin teletransportar fuera de la zona verde
    const nudge = this.state.flameLevel === 'high' ? 2.5 : this.state.flameLevel === 'low' ? -2.5 : 0;
    this.state.heat = Math.max(18, Math.min(96, this.state.heat + nudge));
    return { sfx: 'sizzle', snapshot: this.getSnapshot() };
  }

  whiskChocolate(intensity = 8) {
    if (this.template !== 'chocolate' || this.phase !== 2 || this.completed) return null;
    const inSweet = this.state.heat >= 44 && this.state.heat <= 74;
    if (inSweet) {
      this.state.combo = Math.min(8, (this.state.combo || 0) + 1);
    } else {
      this.state.combo = 0;
      this.penalizeQuality(1.1);
    }
    const comboMult = inSweet ? 1 + Math.min(0.35, this.state.combo * 0.06) : 0.55;
    this.state.foam = Math.min(100, this.state.foam + intensity * comboMult);
    // Batir vigorosamente sube poco a poco el calor de la olla (invita a bajar a Fuego Bajo un instante)
    this.state.heat = Math.min(96, this.state.heat + 1.55);

    this.progress = 33 + Math.round((this.state.foam / 100) * 37);
    this.label = `Paso 2/3 · Espuma cremosa ${Math.round(this.state.foam)}%`;

    let phaseChanged = false;
    if (this.state.foam >= 100) {
      this.phase = 3;
      this.progress = 70;
      this.state.combo = 0;
      this.state.flameLevel = 'medium';
      this.state.heat = Math.max(54, Math.min(66, this.state.heat));
      this.label = 'Paso 3/3 · Derritiendo queso fresco (0/4)';
      this.subtitle =
        'Paso 3/3: ¡Mantén el calor en la zona verde (44–76°) y derrite los 4 cubitos de queso!';
      phaseChanged = true;
    }
    return { sfx: 'bubble', inSweet, combo: this.state.combo, phaseChanged, snapshot: this.getSnapshot() };
  }

  dropCheeseCube() {
    if (this.template !== 'chocolate' || this.phase !== 3 || this.completed) return null;
    const inSweet = this.state.heat >= 44 && this.state.heat <= 76;
    if (!inSweet) {
      this.penalizeQuality(6);
      return { sfx: 'hit', melted: false, snapshot: this.getSnapshot() };
    }
    this.state.cheeseMelted += 1;
    // Cada cubito de queso frío enfría un poco el chocolate: usa Fuego Alto si baja de 44°
    this.state.heat = Math.max(22, this.state.heat - 5);
    this.progress = 70 + Math.round((this.state.cheeseMelted / this.state.cheeseTarget) * 30);
    this.label = `Paso 3/3 · Queso derretido ${this.state.cheeseMelted}/${this.state.cheeseTarget}`;
    if (this.state.cheeseMelted >= this.state.cheeseTarget) {
      this.progress = 100;
      this.completed = true;
    }
    return { sfx: 'heal', melted: true, snapshot: this.getSnapshot() };
  }

  tickChocolate() {
    if (this.template !== 'chocolate' || this.phase < 2 || this.completed) return null;
    this.state.heatDriftPhase = (this.state.heatDriftPhase || 0) + 0.18;
    const wave = Math.sin(this.state.heatDriftPhase) * 0.42;

    // Física térmica progresiva: Bajo enfría suavemente, Medio estabiliza y Alto calienta progresivamente
    let flameDelta = 0;
    if (this.state.flameLevel === 'high') {
      flameDelta = 1.45 + Math.max(0, (86 - this.state.heat) * 0.015);
    } else if (this.state.flameLevel === 'low') {
      flameDelta = -1.45 - Math.max(0, (this.state.heat - 30) * 0.015);
    } else if (this.phase === 3) {
      // En fase 3 el queso absorbe calor suavemente, invitando a subir a Fuego Alto cuando baje
      flameDelta = (50 - this.state.heat) * 0.035 + wave - 0.35;
    } else {
      // En fase 2 el fuego medio mantiene un hervor suave alrededor del centro ideal
      flameDelta = (58 - this.state.heat) * 0.045 + wave + 0.12;
    }

    this.state.heat = Math.max(18, Math.min(96, this.state.heat + flameDelta));
    if (this.state.heat > 82 || this.state.heat < 26) this.penalizeQuality(0.35);
    return this.getSnapshot();
  }

  // ==========================================================
  // 2. HUEVOS REVUELTOS (3 fases)
  // ==========================================================
  tickHuevos() {
    if (this.template !== 'huevos' || this.completed) return null;
    if (this.phase === 1) {
      const speed = 3.5 + this.state.cracked * 0.45;
      this.state.sweetPos += this.state.sweetDir * speed;
      if (this.state.sweetPos >= 94) {
        this.state.sweetPos = 94;
        this.state.sweetDir = -1;
      } else if (this.state.sweetPos <= 0) {
        this.state.sweetPos = 0;
        this.state.sweetDir = 1;
      }
      return this.getSnapshot();
    }

    if (this.phase === 3) {
      const targetHeat =
        this.state.panMode === 'fast' ? 84 : this.state.panMode === 'low' ? 36 : 58;
      this.state.panHeat += (targetHeat - this.state.panHeat) * 0.2;
      const heatRate =
        this.state.panMode === 'fast' ? 2.65 : this.state.panMode === 'low' ? 0.55 : 1.5;
      for (const spot of this.state.panSpots) {
        if (spot.folded) continue;
        spot.cook = Math.min(118, spot.cook + heatRate);
        if (spot.cook > 104) {
          this.penalizeQuality(0.4);
        }
      }
      return this.getSnapshot();
    }

    return null;
  }

  crackEggPrecision() {
    if (this.template !== 'huevos' || this.phase !== 1 || this.completed) return null;
    if (this.state.shellPiece) {
      this.state.shellPiece = false;
      return { sfx: 'pop', removedShell: true, phaseChanged: false, snapshot: this.getSnapshot() };
    }

    const pos = this.state.sweetPos;
    const perfect = pos >= 38 && pos <= 62;
    if (!perfect) {
      this.penalizeQuality(8);
      this.state.shellPiece = true;
    }

    this.state.cracked += 1;
    this.progress = Math.round((this.state.cracked / 3) * 30);
    this.label = `Paso 1/3 · Huevitos cascados ${this.state.cracked}/3`;

    let phaseChanged = false;
    if (this.state.cracked >= 3 && !this.state.shellPiece) {
      phaseChanged = this.advanceHuevosToPhase2();
    }

    return {
      sfx: 'crack',
      perfect,
      shellDropped: this.state.shellPiece,
      phaseChanged,
      snapshot: this.getSnapshot(),
    };
  }

  removeShellPiece() {
    if (this.template !== 'huevos' || this.phase !== 1 || !this.state.shellPiece) return null;
    this.state.shellPiece = false;
    let phaseChanged = false;
    if (this.state.cracked >= 3) {
      phaseChanged = this.advanceHuevosToPhase2();
    }
    return { sfx: 'pop', phaseChanged, snapshot: this.getSnapshot() };
  }

  advanceHuevosToPhase2() {
    this.phase = 2;
    this.progress = 30;
    this.label = 'Paso 2/3 · Batir y sazonar';
    this.subtitle =
      'Paso 2/3: Mueve el tenedor en círculos sobre el bowl para batir, agrega sal y derrite mantequilla.';
    return true;
  }

  whiskEggs(amount = 8) {
    if (this.template !== 'huevos' || this.phase !== 2 || this.completed) return null;
    this.state.whisk = Math.min(100, this.state.whisk + amount);
    const prevPhase = this.phase;
    this.updateHuevosPhase2();
    return { sfx: 'bubble', phaseChanged: this.phase !== prevPhase, snapshot: this.getSnapshot() };
  }

  addEggSeasoning(kind) {
    if (this.template !== 'huevos' || this.phase !== 2 || this.completed) return null;
    if (kind === 'salt') this.state.salted = true;
    if (kind === 'butter') this.state.buttered = true;
    const prevPhase = this.phase;
    this.updateHuevosPhase2();
    return {
      sfx: kind === 'butter' ? 'sizzle' : 'pop',
      phaseChanged: this.phase !== prevPhase,
      snapshot: this.getSnapshot(),
    };
  }

  updateHuevosPhase2() {
    const ratio =
      (this.state.whisk / 100) * 0.6 +
      (this.state.salted ? 0.2 : 0) +
      (this.state.buttered ? 0.2 : 0);
    this.progress = 30 + Math.round(ratio * 35);
    this.label = `Paso 2/3 · Batido ${Math.round(this.state.whisk)}%`;

    if (this.state.whisk >= 100 && this.state.salted && this.state.buttered) {
      this.phase = 3;
      this.progress = 65;
      this.label = 'Paso 3/3 · Doblando en sartén (0/5)';
      this.subtitle =
        'Paso 3/3: ¡Pasa la espátula por las zonas doradas burbujeantes de la sartén antes de que se quemen!';
    }
  }

  stokePanHeat(mode = null) {
    if (this.template !== 'huevos' || this.phase !== 3 || this.completed) return null;
    if (mode === 'low' || mode === 'gentle' || mode === 'fast') {
      this.state.panMode = mode;
    } else {
      const order = ['low', 'gentle', 'fast'];
      const nextIdx = (order.indexOf(this.state.panMode) + 1) % order.length;
      this.state.panMode = order[nextIdx];
    }
    return { sfx: 'sizzle', snapshot: this.getSnapshot() };
  }

  foldPanSpot(spotId) {
    if (this.template !== 'huevos' || this.phase !== 3 || this.completed) return null;
    const spot = this.state.panSpots.find((s) => s.id === spotId);
    if (!spot || spot.folded) return null;
    if (spot.cook < 55) {
      return { sfx: 'bubble', folded: false, ready: false, snapshot: this.getSnapshot() };
    }
    spot.folded = true;
    if (spot.cook > 102) this.penalizeQuality(8);

    const doneCount = this.state.panSpots.filter((s) => s.folded).length;
    this.progress = 65 + Math.round((doneCount / this.state.panSpots.length) * 35);
    this.label = `Paso 3/3 · Porciones esponjosas ${doneCount}/${this.state.panSpots.length}`;
    if (doneCount >= this.state.panSpots.length) {
      this.progress = 100;
      this.completed = true;
    }
    return { sfx: 'sizzle', folded: true, ready: true, snapshot: this.getSnapshot() };
  }

  // ==========================================================
  // 3. ATÚN CON TOMATE (3 fases)
  // ==========================================================
  sliceTomato(id) {
    if (this.template !== 'atun' || this.phase !== 1 || this.completed) return null;
    const tom = this.state.tomatoes.find((t) => t.id === id);
    if (!tom || tom.cuts >= 2) return null;
    tom.cuts += 1;

    const totalCuts = this.state.tomatoes.reduce((sum, t) => sum + t.cuts, 0);
    this.progress = Math.round((totalCuts / 8) * 36);
    this.label = `Paso 1/3 · Cortes de tomate ${totalCuts}/8`;

    let phaseChanged = false;
    if (totalCuts >= 8) {
      this.phase = 2;
      this.progress = 36;
      this.label = 'Paso 2/3 · Abrir lata y desmenuzar';
      this.subtitle =
        'Paso 2/3: Tira de la anilla para abrir la lata de atún y desmenuza los 4 lomos.';
      phaseChanged = true;
    }
    return { sfx: 'slice', cuts: tom.cuts, phaseChanged, snapshot: this.getSnapshot() };
  }

  pullCanTab(amount = 26) {
    if (this.template !== 'atun' || this.phase !== 2 || this.completed) return null;
    if (this.state.lidOpen >= 100) return null;
    this.state.lidOpen = Math.min(100, this.state.lidOpen + amount);
    this.updateAtunPhase2();
    return { sfx: 'crack', opened: this.state.lidOpen >= 100, snapshot: this.getSnapshot() };
  }

  flakeTuna(index) {
    if (this.template !== 'atun' || this.phase !== 2 || this.completed) return null;
    if (this.state.lidOpen < 100 || this.state.flaked[index]) return null;
    this.state.flaked[index] = true;
    const prevPhase = this.phase;
    this.updateAtunPhase2();
    return { sfx: 'pop', phaseChanged: this.phase !== prevPhase, snapshot: this.getSnapshot() };
  }

  updateAtunPhase2() {
    const flakedCount = this.state.flaked.filter(Boolean).length;
    const ratio = (this.state.lidOpen / 100) * 0.4 + (flakedCount / 4) * 0.6;
    this.progress = 36 + Math.round(ratio * 32);
    this.label =
      this.state.lidOpen < 100
        ? `Paso 2/3 · Abriendo lata (${Math.round(this.state.lidOpen)}%)`
        : `Paso 2/3 · Atún desmenuzado ${flakedCount}/4`;

    if (this.state.lidOpen >= 100 && flakedCount >= 4) {
      this.phase = 3;
      this.progress = 68;
      this.label = 'Paso 3/3 · Sofreír al punto (0/3)';
      this.subtitle =
        'Paso 3/3: ¡Saltea en la zona verde (3 veces) y termina con orégano y limón aromático!';
    }
  }

  tickAtunNeedle() {
    if (this.template !== 'atun' || this.phase !== 3 || this.completed) return null;
    const speed = 3.6 + this.state.sauteHits * 0.55;
    this.state.mixPos += this.state.mixDir * speed;
    if (this.state.mixPos >= 94) {
      this.state.mixPos = 94;
      this.state.mixDir = -1;
    } else if (this.state.mixPos <= 0) {
      this.state.mixPos = 0;
      this.state.mixDir = 1;
    }
    return this.getSnapshot();
  }

  attemptAtunSaute() {
    if (this.template !== 'atun' || this.phase !== 3 || this.completed) return null;
    if (this.state.sauteHits >= 3) return null;
    if (this.state.mixPos >= 37 && this.state.mixPos <= 63) {
      this.state.sauteHits += 1;
      this.progress = 68 + Math.round((this.state.sauteHits / 3) * 24);
      this.label = `Paso 3/3 · Sofreído perfecto ${this.state.sauteHits}/3`;
      return { sfx: 'sizzle', hit: true, snapshot: this.getSnapshot() };
    }
    this.penalizeQuality(9);
    return { sfx: 'hit', hit: false, snapshot: this.getSnapshot() };
  }

  finishAtunSeasoning() {
    if (this.template !== 'atun' || this.phase !== 3 || this.completed) return null;
    if (this.state.sauteHits < 3) return null;
    this.state.seasoned = true;
    this.progress = 100;
    this.completed = true;
    this.label = '¡Atún con tomate listo!';
    return { sfx: 'heal', snapshot: this.getSnapshot() };
  }

  // ==========================================================
  // 4. LASAÑA CASERA (3 fases)
  // ==========================================================
  applyLasanaLayerAction(kind, spreadDelta = 20) {
    if (this.template !== 'lasana' || this.phase !== 1 || this.completed) return null;
    const expected = LASANA_SEQUENCE[this.state.step];
    if (!expected) return null;

    if (kind !== expected.key) {
      this.penalizeQuality(6);
      return { sfx: 'hit', valid: false, layerFinished: false, phaseChanged: false, snapshot: this.getSnapshot() };
    }

    let layerFinished = false;
    if (expected.mode === 'tap') {
      this.state.layers.push(expected.key);
      this.state.step += 1;
      this.state.spreadPct = 0;
      layerFinished = true;
    } else {
      this.state.spreadPct = Math.min(100, this.state.spreadPct + spreadDelta);
      if (this.state.spreadPct >= 100) {
        this.state.layers.push(expected.key);
        this.state.step += 1;
        this.state.spreadPct = 0;
        layerFinished = true;
      }
    }

    const frac = (this.state.step + this.state.spreadPct / 100) / LASANA_SEQUENCE.length;
    this.progress = Math.round(frac * 45);
    this.label = `Paso 1/3 · Capas armadas ${this.state.step}/${LASANA_SEQUENCE.length}`;

    let phaseChanged = false;
    if (this.state.step >= LASANA_SEQUENCE.length) {
      this.phase = 2;
      this.progress = 45;
      this.label = 'Paso 2/3 · Rallando queso mozzarella (0%)';
      this.subtitle =
        'Paso 2/3: ¡Desliza el queso arriba y abajo sobre el rallador para cubrir la lasaña!';
      phaseChanged = true;
    }

    return {
      sfx: expected.mode === 'tap' ? 'chop' : 'pour',
      valid: true,
      layerFinished,
      addedKey: layerFinished ? expected.key : null,
      phaseChanged,
      snapshot: this.getSnapshot(),
    };
  }

  grateCheese(amount = 10) {
    if (this.template !== 'lasana' || this.phase !== 2 || this.completed) return null;
    this.state.grated = Math.min(100, this.state.grated + amount);
    this.progress = 45 + Math.round((this.state.grated / 100) * 30);
    this.label = `Paso 2/3 · Queso rallado ${Math.round(this.state.grated)}%`;

    let phaseChanged = false;
    if (this.state.grated >= 100) {
      this.phase = 3;
      this.progress = 75;
      this.label = 'Paso 3/3 · Gratinando en el horno';
      this.subtitle =
        'Paso 3/3: ¡Observa el queso burbujear en el horno y sácala justo en el gratinado dorado (64%–86%)!';
      phaseChanged = true;
    }
    return { sfx: 'grate', phaseChanged, snapshot: this.getSnapshot() };
  }

  toggleOvenFlame(mode = null) {
    if (this.template !== 'lasana' || this.phase !== 3 || this.completed) return null;
    if (mode === 'high') this.state.ovenHigh = true;
    else if (mode === 'low') this.state.ovenHigh = false;
    else this.state.ovenHigh = !this.state.ovenHigh;
    return { sfx: 'sizzle', snapshot: this.getSnapshot() };
  }

  tickLasanaOven() {
    if (this.template !== 'lasana' || this.phase !== 3 || this.completed) return null;
    const rate = this.state.ovenHigh ? 2.15 : 0.78;
    this.state.bake = Math.min(100, this.state.bake + rate);
    this.progress = 75 + Math.min(24, Math.round((this.state.bake / 80) * 24));
    if (this.state.bake >= 96) {
      // Auto-reset slightly if overbaked so player can try pulling cleanly, with quality penalty
      this.penalizeQuality(12);
      this.state.bake = 46;
    }
    return this.getSnapshot();
  }

  pullLasanaFromOven() {
    if (this.template !== 'lasana' || this.phase !== 3 || this.completed) return null;
    if (this.state.bake >= 64 && this.state.bake <= 86) {
      this.progress = 100;
      this.completed = true;
      return { sfx: 'ding', hit: true, snapshot: this.getSnapshot() };
    }
    this.penalizeQuality(10);
    return { sfx: 'hit', hit: false, snapshot: this.getSnapshot() };
  }
}
