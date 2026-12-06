/**
 * Playback State Machine and Scrubber Controller for BST Visualizer.
 * Supports play, pause, step-forward, step-back, jump-to-end, variable speeds,
 * and deterministic time-travel with exact frame identity.
 */

export class Player {
  constructor() {
    this.steps = [];
    this.currentIndex = 0;
    this.speed = 1.0;
    this.state = 'empty'; // 'empty' | 'ready' | 'playing' | 'paused' | 'finished'
    this.timer = null;
    this.listeners = new Map();
  }

  /**
   * Registers an event listener ('stepChange', 'stateChange', 'finish').
   * @param {string} event
   * @param {Function} callback
   * @returns {Function} Unsubscribe function
   */
  on(event, callback) {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, []);
    }
    this.listeners.get(event).push(callback);
    return () => this.off(event, callback);
  }

  off(event, callback) {
    const list = this.listeners.get(event);
    if (!list) return;
    const idx = list.indexOf(callback);
    if (idx !== -1) list.splice(idx, 1);
  }

  emit(event, data) {
    const list = this.listeners.get(event);
    if (list) {
      for (const cb of list) {
        cb(data);
      }
    }
  }

  setState(newState) {
    if (this.state !== newState) {
      this.state = newState;
      this.emit('stateChange', { state: this.state });
    }
  }

  /**
   * Loads a new step sequence into the player.
   * @param {Array<Object>} steps
   */
  load(steps) {
    this.clearTimer();
    this.steps = Array.isArray(steps) ? steps : [];
    this.currentIndex = 0;
    if (this.steps.length > 0) {
      this.setState('ready');
      this.emitStep();
    } else {
      this.setState('empty');
    }
  }

  clearTimer() {
    if (this.timer) {
      clearTimeout(this.timer);
      this.timer = null;
    }
  }

  getCurrentStep() {
    if (this.steps.length === 0) return null;
    return this.steps[this.currentIndex] || null;
  }

  emitStep() {
    const step = this.getCurrentStep();
    if (step) {
      this.emit('stepChange', {
        step,
        index: this.currentIndex,
        total: this.steps.length,
        isFirst: this.currentIndex === 0,
        isLast: this.currentIndex === this.steps.length - 1
      });
    }
  }

  setSpeed(newSpeed) {
    this.speed = Math.max(0.25, Math.min(4.0, Number(newSpeed) || 1.0));
    if (this.state === 'playing') {
      this.clearTimer();
      this.scheduleNext();
    }
  }

  getInterval() {
    const baseDuration = 1000;
    return Math.max(150, Math.round(baseDuration / this.speed));
  }

  play() {
    if (this.state === 'playing' || this.steps.length === 0) return;
    if (this.currentIndex >= this.steps.length - 1) {
      this.currentIndex = 0;
    }
    this.setState('playing');
    this.scheduleNext();
  }

  pause() {
    if (this.state !== 'playing') return;
    this.clearTimer();
    this.setState('paused');
  }

  scheduleNext() {
    this.clearTimer();
    this.timer = setTimeout(() => {
      if (this.state !== 'playing') return;
      if (this.currentIndex < this.steps.length - 1) {
        this.currentIndex++;
        this.emitStep();
        this.scheduleNext();
      } else {
        this.clearTimer();
        this.setState('finished');
        this.emit('finish', { total: this.steps.length });
      }
    }, this.getInterval());
  }

  next() {
    this.pause();
    if (this.currentIndex < this.steps.length - 1) {
      this.currentIndex++;
      if (this.currentIndex === this.steps.length - 1) {
        this.setState('finished');
      } else {
        this.setState('paused');
      }
      this.emitStep();
    }
  }

  prev() {
    this.pause();
    if (this.currentIndex > 0) {
      this.currentIndex--;
      this.setState('paused');
      this.emitStep();
    }
  }

  goTo(targetIndex) {
    this.pause();
    const idx = Math.max(0, Math.min(this.steps.length - 1, Number(targetIndex) || 0));
    this.currentIndex = idx;
    if (this.currentIndex === this.steps.length - 1) {
      this.setState('finished');
    } else {
      this.setState('paused');
    }
    this.emitStep();
  }

  restart() {
    this.pause();
    this.currentIndex = 0;
    this.setState('ready');
    this.emitStep();
  }

  jumpToEnd() {
    this.pause();
    if (this.steps.length > 0) {
      this.currentIndex = this.steps.length - 1;
      this.setState('finished');
      this.emitStep();
    }
  }
}
