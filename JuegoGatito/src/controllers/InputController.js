export class InputController {
  constructor({ canvas, canControl, callbacks }) {
    this.canvas = canvas;
    this.canControl = canControl;
    this.callbacks = callbacks;

    this.keys = {};
    this.joystick = { x: 0, y: 0, active: false, pointerId: null };

    this.isDragging = false;
    this.lastX = 0;
    this.lastY = 0;
    this.activeLookTouchId = null;

    // Cola de giro suavizado sincronizada con requestAnimationFrame (evita tirones en móvil)
    this.pendingLookYaw = 0;
    this.pendingLookPitch = 0;
    this.touchLookVelX = 0;

    this.mouseSensitivity = 1.0;
    this.invertY = false;

    this.joyBase = document.getElementById('joystick-base');
    this.joyKnob = document.getElementById('joystick-knob');

    this.bindEvents();
    this.bindJoystick();
  }

  setLookSettings({ mouseSensitivity, invertY } = {}) {
    if (mouseSensitivity !== undefined) {
      this.mouseSensitivity = Math.max(0.35, Math.min(2.5, Number(mouseSensitivity) || 1.0));
    }
    if (invertY !== undefined) {
      this.invertY = Boolean(invertY);
    }
  }

  bindEvents() {
    // Rotate hint dismiss
    const rotateHint = document.getElementById('rotate-hint');
    const dismissBtn = document.getElementById('btn-dismiss-rotate');
    if (dismissBtn && rotateHint) {
      dismissBtn.addEventListener('click', () => rotateHint.classList.add('dismissed'));
    }

    // Fullscreen toggle (en HUD y desde la pantalla de inicio)
    const fsBtn = document.getElementById('btn-fullscreen');
    const startFsBtn = document.getElementById('btn-start-fullscreen');
    const syncFsLabel = () => {
      const isFs = Boolean(document.fullscreenElement || document.webkitFullscreenElement);
      if (startFsBtn) {
        startFsBtn.textContent = isFs ? '⛶ Salir Pantalla Completa' : '⛶ Pantalla Completa';
      }
      if (fsBtn) {
        fsBtn.classList.toggle('active', isFs);
      }
    };
    if (fsBtn) {
      fsBtn.addEventListener('click', () => this.toggleFullscreen());
    }
    if (startFsBtn) {
      startFsBtn.addEventListener('click', () => this.toggleFullscreen());
    }
    document.addEventListener('fullscreenchange', syncFsLabel);
    document.addEventListener('webkitfullscreenchange', syncFsLabel);
    syncFsLabel();

    // Mouse drag & Pointer Lock look
    this.canvas.addEventListener('mousedown', (e) => {
      if (!this.canControl()) return;
      this.isDragging = true;
      this.lastX = e.clientX;
      this.lastY = e.clientY;
    });

    window.addEventListener('mousemove', (e) => {
      if (!this.canControl()) return;
      const ySign = this.invertY ? -1 : 1;
      if (document.pointerLockElement === this.canvas) {
        this.pendingLookYaw += e.movementX * 0.0028 * this.mouseSensitivity;
        this.pendingLookPitch += e.movementY * ySign * 0.0028 * this.mouseSensitivity;
      } else if (this.isDragging) {
        this.pendingLookYaw += (e.clientX - this.lastX) * 0.0048 * this.mouseSensitivity;
        this.pendingLookPitch += (e.clientY - this.lastY) * ySign * 0.0048 * this.mouseSensitivity;
        this.lastX = e.clientX;
        this.lastY = e.clientY;
      }
    });

    window.addEventListener('mouseup', () => {
      this.isDragging = false;
    });

    // Independent multi-touch camera look on 3D canvas (works simultaneously with left-thumb joystick!)
    this.canvas.addEventListener(
      'touchstart',
      (e) => {
        if (!this.canControl()) return;
        if (this.activeLookTouchId === null && e.changedTouches.length > 0) {
          this.activeLookTouchId = e.changedTouches[0].identifier;
          this.lastX = e.changedTouches[0].clientX;
          this.lastY = e.changedTouches[0].clientY;
          this.touchLookVelX = 0;
        }
      },
      { passive: true }
    );

    this.canvas.addEventListener(
      'touchmove',
      (e) => {
        if (!this.canControl() || this.activeLookTouchId === null) return;
        const ySign = this.invertY ? -1 : 1;
        for (const t of e.changedTouches) {
          if (t.identifier === this.activeLookTouchId) {
            const dx = t.clientX - this.lastX;
            const dy = t.clientY - this.lastY;
            const dYaw = dx * 0.0064 * this.mouseSensitivity;
            const dPitch = dy * ySign * 0.0052 * this.mouseSensitivity;
            this.pendingLookYaw += dYaw;
            this.pendingLookPitch += dPitch;
            this.touchLookVelX = this.touchLookVelX * 0.55 + dYaw * 0.45;
            this.lastX = t.clientX;
            this.lastY = t.clientY;
          }
        }
      },
      { passive: true }
    );

    const endLookTouch = (e) => {
      for (const t of e.changedTouches) {
        if (t.identifier === this.activeLookTouchId) {
          this.activeLookTouchId = null;
        }
      }
    };
    this.canvas.addEventListener('touchend', endLookTouch);
    this.canvas.addEventListener('touchcancel', endLookTouch);

    // Pointer lock button (PC)
    const btnLock = document.getElementById('btn-pointer-lock');
    if (btnLock) {
      btnLock.addEventListener('click', () => {
        if (!this.canControl()) return;
        try {
          if (document.pointerLockElement === this.canvas) {
            document.exitPointerLock();
          } else if (this.canvas.requestPointerLock) {
            this.canvas.requestPointerLock();
          }
        } catch {
          this.callbacks.onPointerLockError?.();
        }
      });
    }

    document.addEventListener('pointerlockchange', () => {
      this.callbacks.onPointerLockChange?.(document.pointerLockElement === this.canvas);
    });

    // Keyboard controls
    window.addEventListener('keydown', (e) => {
      const key = e.key.toLowerCase();
      const wasDown = Boolean(this.keys[key]);
      this.keys[key] = true;

      if (key === 'escape' && !wasDown) {
        this.callbacks.onEscape?.();
        return;
      }
      if ((key === 'h' || key === '?') && !wasDown) {
        if (this.callbacks.onToggleControls?.()) {
          e.preventDefault();
          return;
        }
      }

      if (!this.canControl()) return;

      if (key === 'e' || e.code === 'Space') {
        e.preventDefault();
        this.callbacks.onInteract?.();
      } else if (key === 'shift' && !wasDown) {
        this.callbacks.onDash?.();
      } else if ((key === 'x' || key === 'control') && !wasDown) {
        e.preventDefault();
        this.callbacks.onToggleStealth?.();
      } else if (key === 'v') {
        e.preventDefault();
        this.callbacks.onToggleCamera?.();
      } else if (key === 'm') {
        e.preventDefault();
        this.callbacks.onToggleMap?.();
      } else if (key === 'j') {
        e.preventDefault();
        this.callbacks.onToggleJournal?.();
      } else if (key === 'p' || key === 'tab') {
        e.preventDefault();
        this.callbacks.onToggleStats?.();
      } else if (key === 'r') {
        e.preventDefault();
        this.callbacks.onToggleEquipment?.();
      } else if (key === 'b' || key === 'i') {
        e.preventDefault();
        this.callbacks.onToggleBackpack?.();
      } else if (key === 'c') {
        e.preventDefault();
        this.callbacks.onToggleCookbook?.();
      } else if (key === 'f') {
        e.preventDefault();
        this.callbacks.onMeow?.();
      } else if (key === 'g') {
        e.preventDefault();
        this.callbacks.onQuickSave?.();
      } else if (key === 'u' && !wasDown) {
        e.preventDefault();
        this.callbacks.onToggleHudClean?.();
      }
    });

    window.addEventListener('keyup', (e) => {
      this.keys[e.key.toLowerCase()] = false;
    });

    window.addEventListener('blur', () => this.clearInputs());
  }

  bindJoystick() {
    if (!this.joyBase || !this.joyKnob) return;

    const updateFromPoint = (clientX, clientY) => {
      const rect = this.joyBase.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const maxR = rect.width * 0.36;

      let dx = clientX - cx;
      let dy = clientY - cy;
      const dist = Math.hypot(dx, dy);
      if (dist > maxR) {
        dx = (dx / dist) * maxR;
        dy = (dy / dist) * maxR;
      }

      this.joyKnob.style.transform = `translate(${dx}px, ${dy}px)`;
      const nx = dx / maxR;
      const ny = dy / maxR;
      const deadzone = 0.14;
      this.joystick.x = Math.abs(nx) < deadzone ? 0 : nx;
      this.joystick.y = Math.abs(ny) < deadzone ? 0 : ny;
    };

    const resetJoystick = () => {
      this.joystick.active = false;
      this.joystick.pointerId = null;
      this.joystick.x = 0;
      this.joystick.y = 0;
      this.joyKnob.style.transform = 'translate(0px, 0px)';
    };

    this.joyBase.addEventListener('pointerdown', (e) => {
      if (!this.canControl()) return;
      e.preventDefault();
      e.stopPropagation();
      this.joystick.active = true;
      this.joystick.pointerId = e.pointerId;
      this.joyBase.setPointerCapture?.(e.pointerId);
      updateFromPoint(e.clientX, e.clientY);
    });

    this.joyBase.addEventListener('pointermove', (e) => {
      if (!this.joystick.active || e.pointerId !== this.joystick.pointerId) return;
      e.preventDefault();
      updateFromPoint(e.clientX, e.clientY);
    });

    const onPointerEnd = (e) => {
      if (e.pointerId !== this.joystick.pointerId) return;
      resetJoystick();
    };
    this.joyBase.addEventListener('pointerup', onPointerEnd);
    this.joyBase.addEventListener('pointercancel', onPointerEnd);
  }

  async enterFullscreen() {
    try {
      if (document.fullscreenElement || document.webkitFullscreenElement) return;
      const el = document.documentElement;
      if (el.requestFullscreen) {
        await el.requestFullscreen();
      } else if (el.webkitRequestFullscreen) {
        el.webkitRequestFullscreen();
      }
      if (screen.orientation?.lock) {
        screen.orientation.lock('landscape').catch(() => {});
      }
    } catch {
      // Fullscreen may not be supported on some mobile browsers (e.g. iOS Safari)
    }
  }

  async toggleFullscreen() {
    try {
      if (!document.fullscreenElement && !document.webkitFullscreenElement) {
        await this.enterFullscreen();
      } else if (document.exitFullscreen) {
        await document.exitFullscreen();
      } else if (document.webkitExitFullscreen) {
        document.webkitExitFullscreen();
      }
    } catch {
      // Fullscreen may not be supported on some mobile browsers (e.g. iOS Safari)
    }
  }

  consumeSmoothLook(dt) {
    // Interpolación exponencial ultra-fluida independiente de la tasa de refresco
    const blend = Math.min(1, 1 - Math.exp(-dt * 24));
    let yawStep = this.pendingLookYaw * blend;
    let pitchStep = this.pendingLookPitch * blend;
    this.pendingLookYaw -= yawStep;
    this.pendingLookPitch -= pitchStep;

    // Inercia suave breve al soltar un giro lateral rápido en pantalla táctil
    if (this.activeLookTouchId === null && Math.abs(this.touchLookVelX) > 0.0004) {
      yawStep += this.touchLookVelX * Math.min(1, dt * 20);
      this.touchLookVelX *= Math.exp(-dt * 12);
    } else if (this.activeLookTouchId === null) {
      this.touchLookVelX = 0;
    }

    if (Math.abs(this.pendingLookYaw) < 0.00005) this.pendingLookYaw = 0;
    if (Math.abs(this.pendingLookPitch) < 0.00005) this.pendingLookPitch = 0;
    return { yawStep, pitchStep };
  }

  getMovementAxes() {
    let turn = 0;
    if (this.keys['arrowleft'] || this.keys['q']) turn += 1;
    if (this.keys['arrowright']) turn -= 1;

    let forward = 0;
    if (this.keys['w'] || this.keys['arrowup']) forward += 1;
    if (this.keys['s'] || this.keys['arrowdown']) forward -= 1;

    let strafe = 0;
    if (this.keys['d']) strafe += 1;
    if (this.keys['a']) strafe -= 1;

    // Combine with analog virtual joystick (-y is forward, +x is strafe right)
    forward = Math.max(-1, Math.min(1, forward - this.joystick.y));
    strafe = Math.max(-1, Math.min(1, strafe + this.joystick.x));
    const sprint = Boolean(this.keys['shift']);

    return { turn, forward, strafe, sprint };
  }

  clearInputs() {
    Object.keys(this.keys).forEach((k) => {
      this.keys[k] = false;
    });
    this.joystick.active = false;
    this.joystick.pointerId = null;
    this.joystick.x = 0;
    this.joystick.y = 0;
    if (this.joyKnob) this.joyKnob.style.transform = 'translate(0px, 0px)';
    this.isDragging = false;
    this.activeLookTouchId = null;
    this.pendingLookYaw = 0;
    this.pendingLookPitch = 0;
    this.touchLookVelX = 0;
  }

  exitPointerLock() {
    if (document.pointerLockElement) {
      document.exitPointerLock();
    }
  }
}
