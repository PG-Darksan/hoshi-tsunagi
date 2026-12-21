/**
 * Unified Input Controller supporting:
 * - Touch / Mouse floating analog joystick on the canvas
 * - Multi-touch Dash & Pulse buttons
 * - Keyboard (WASD / Arrow keys, Space/Shift = Dash, E/Q = Pulse, Esc/P = Pause)
 */

export class InputController {
  constructor(canvas, { onDash, onPulse, onPause }) {
    this.canvas = canvas;
    this.onDash = onDash;
    this.onPulse = onPulse;
    this.onPause = onPause;

    this.keys = new Set();
    this.pointerId = null;
    this.joyActive = false;
    this.joyOriginX = 0;
    this.joyOriginY = 0;
    this.joyX = 0;
    this.joyY = 0;
    this.joyVecX = 0;
    this.joyVecY = 0;
    this.maxRadius = 56;
    this.deadZone = 6;
    this.enabled = false;

    this._onKeyDown = this._onKeyDown.bind(this);
    this._onKeyUp = this._onKeyUp.bind(this);
    this._onPointerDown = this._onPointerDown.bind(this);
    this._onPointerMove = this._onPointerMove.bind(this);
    this._onPointerUp = this._onPointerUp.bind(this);

    window.addEventListener('keydown', this._onKeyDown, { passive: false });
    window.addEventListener('keyup', this._onKeyUp);

    canvas.addEventListener('pointerdown', this._onPointerDown);
    window.addEventListener('pointermove', this._onPointerMove);
    window.addEventListener('pointerup', this._onPointerUp);
    window.addEventListener('pointercancel', this._onPointerUp);
  }

  setEnabled(flag) {
    this.enabled = flag;
    if (!flag) {
      this.reset();
    }
  }

  reset() {
    this.keys.clear();
    this.pointerId = null;
    this.joyActive = false;
    this.joyVecX = 0;
    this.joyVecY = 0;
  }

  _onKeyDown(e) {
    if (!this.enabled) return;
    const code = e.code;
    if (
      code === 'ArrowUp' ||
      code === 'ArrowDown' ||
      code === 'ArrowLeft' ||
      code === 'ArrowRight' ||
      code === 'Space'
    ) {
      e.preventDefault();
    }

    if (code === 'Escape' || code === 'KeyP') {
      if (!e.repeat && this.onPause) this.onPause();
      return;
    }

    if (code === 'Space' || code === 'ShiftLeft' || code === 'ShiftRight') {
      if (!e.repeat && this.onDash) this.onDash();
      return;
    }

    if (code === 'KeyE' || code === 'KeyQ') {
      if (!e.repeat && this.onPulse) this.onPulse();
      return;
    }

    this.keys.add(code);
  }

  _onKeyUp(e) {
    this.keys.delete(e.code);
  }

  _onPointerDown(e) {
    if (!this.enabled) return;
    if (this.pointerId !== null) return;
    // Only capture primary canvas drags (not UI buttons)
    if (e.target !== this.canvas) return;
    if (e.button !== undefined && e.button !== 0 && e.pointerType === 'mouse') return;

    const rect = this.canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    this.pointerId = e.pointerId;
    this.joyActive = true;
    this.joyOriginX = x;
    this.joyOriginY = y;
    this.joyX = x;
    this.joyY = y;
    this.joyVecX = 0;
    this.joyVecY = 0;
  }

  _onPointerMove(e) {
    if (!this.enabled || !this.joyActive || e.pointerId !== this.pointerId) return;
    const rect = this.canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    let dx = x - this.joyOriginX;
    let dy = y - this.joyOriginY;
    const dist = Math.hypot(dx, dy);

    // Gentle floating follow if thumb travels well beyond joystick rim
    if (dist > this.maxRadius + 28) {
      const pull = dist - (this.maxRadius + 28);
      const nx = dx / dist;
      const ny = dy / dist;
      this.joyOriginX += nx * pull;
      this.joyOriginY += ny * pull;
      dx = x - this.joyOriginX;
      dy = y - this.joyOriginY;
    }

    const clampedDist = Math.min(Math.hypot(dx, dy), this.maxRadius);
    if (clampedDist < this.deadZone) {
      this.joyVecX = 0;
      this.joyVecY = 0;
      this.joyX = this.joyOriginX + dx;
      this.joyY = this.joyOriginY + dy;
    } else {
      const angle = Math.atan2(dy, dx);
      const strength = Math.min(1, (clampedDist - this.deadZone) / (this.maxRadius - this.deadZone));
      this.joyVecX = Math.cos(angle) * strength;
      this.joyVecY = Math.sin(angle) * strength;
      this.joyX = this.joyOriginX + Math.cos(angle) * clampedDist;
      this.joyY = this.joyOriginY + Math.sin(angle) * clampedDist;
    }
  }

  _onPointerUp(e) {
    if (e.pointerId !== this.pointerId) return;
    this.pointerId = null;
    this.joyActive = false;
    this.joyVecX = 0;
    this.joyVecY = 0;
  }

  getMoveVector() {
    let kx = 0;
    let ky = 0;
    if (this.keys.has('KeyA') || this.keys.has('ArrowLeft')) kx -= 1;
    if (this.keys.has('KeyD') || this.keys.has('ArrowRight')) kx += 1;
    if (this.keys.has('KeyW') || this.keys.has('ArrowUp')) ky -= 1;
    if (this.keys.has('KeyS') || this.keys.has('ArrowDown')) ky += 1;

    if (kx !== 0 || ky !== 0) {
      const len = Math.hypot(kx, ky);
      return { x: kx / len, y: ky / len, active: true };
    }

    if (this.joyActive && (this.joyVecX !== 0 || this.joyVecY !== 0)) {
      return { x: this.joyVecX, y: this.joyVecY, active: true };
    }

    return { x: 0, y: 0, active: false };
  }

  getJoystickVisual() {
    if (!this.joyActive) return null;
    return {
      originX: this.joyOriginX,
      originY: this.joyOriginY,
      knobX: this.joyX,
      knobY: this.joyY,
      maxRadius: this.maxRadius,
    };
  }
}
