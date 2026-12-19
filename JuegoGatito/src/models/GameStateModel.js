export const GAME_PHASES = Object.freeze({
  START: 'start',
  EXPLORING: 'exploring',
  COMBAT: 'combat',
  COOKING: 'cooking',
  REUNION: 'reunion',
  DEFEAT: 'defeat',
});

export class GameStateModel {
  constructor(bus) {
    this.bus = bus;
    this.phase = GAME_PHASES.START;
    this.thirdPerson = false;
    this.rescued = false;
    this.meowPulse = 0;
  }

  get isStarted() {
    return this.phase !== GAME_PHASES.START;
  }

  get canExplore() {
    return this.phase === GAME_PHASES.EXPLORING;
  }

  setPhase(nextPhase) {
    if (this.phase === nextPhase) return;
    const prevPhase = this.phase;
    this.phase = nextPhase;
    this.bus?.emit('game:phaseChanged', { prevPhase, phase: nextPhase });
  }

  toggleCameraMode() {
    this.thirdPerson = !this.thirdPerson;
    this.bus?.emit('camera:modeChanged', { thirdPerson: this.thirdPerson });
    return this.thirdPerson;
  }

  markRescued() {
    this.rescued = true;
    this.setPhase(GAME_PHASES.REUNION);
  }

  triggerMeowPulse() {
    this.meowPulse = 2.2;
  }

  tick(dt) {
    if (this.meowPulse > 0) {
      this.meowPulse = Math.max(0, this.meowPulse - dt);
    }
  }

  reset({ keepStarted = true } = {}) {
    this.rescued = false;
    this.meowPulse = 0;
    this.phase = keepStarted ? GAME_PHASES.EXPLORING : GAME_PHASES.START;
    this.bus?.emit('game:phaseChanged', { prevPhase: null, phase: this.phase });
  }
}
