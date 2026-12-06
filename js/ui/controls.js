/**
 * Playback Controls & Keyboard Shortcuts Controller.
 */

export class ControlsController {
  /**
   * @param {import('../player/player.js').Player} player
   * @param {Object} elements
   */
  constructor(player, elements) {
    this.player = player;
    this.elements = elements;
    this.initEvents();
  }

  initEvents() {
    const { btnPlayPause, btnPrev, btnNext, btnRestart, btnEnd, scrubber, speedGroup } = this.elements;

    if (btnPlayPause) {
      btnPlayPause.addEventListener('click', () => {
        if (this.player.state === 'playing') {
          this.player.pause();
        } else {
          this.player.play();
        }
      });
    }

    if (btnPrev) {
      btnPrev.addEventListener('click', () => this.player.prev());
    }

    if (btnNext) {
      btnNext.addEventListener('click', () => this.player.next());
    }

    if (btnRestart) {
      btnRestart.addEventListener('click', () => this.player.restart());
    }

    if (btnEnd) {
      btnEnd.addEventListener('click', () => this.player.jumpToEnd());
    }

    if (scrubber) {
      scrubber.addEventListener('input', (e) => {
        const val = Number.parseInt(e.target.value, 10);
        this.player.goTo(val);
      });
    }

    if (speedGroup) {
      speedGroup.querySelectorAll('.speed-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          speedGroup.querySelectorAll('.speed-btn').forEach(b => b.classList.remove('is-active'));
          btn.classList.add('is-active');
          const spd = Number.parseFloat(btn.getAttribute('data-speed'));
          this.player.setSpeed(spd);
        });
      });
    }

    // Player state sync
    this.player.on('stateChange', ({ state }) => {
      if (btnPlayPause) {
        if (state === 'playing') {
          btnPlayPause.innerHTML = '❚❚ <span class="sr-only">Pause</span>';
          btnPlayPause.setAttribute('aria-label', 'Pause playback');
        } else {
          btnPlayPause.innerHTML = '▶ <span class="sr-only">Play</span>';
          btnPlayPause.setAttribute('aria-label', 'Start playback');
        }
      }
    });

    this.player.on('stepChange', ({ index, total }) => {
      if (scrubber) {
        scrubber.max = Math.max(0, total - 1);
        scrubber.value = index;
      }
    });

    // Keyboard Shortcuts
    document.addEventListener('keydown', (e) => {
      const activeTag = document.activeElement ? document.activeElement.tagName.toLowerCase() : '';
      if (activeTag === 'input' || activeTag === 'select' || activeTag === 'textarea') {
        return; // Don't trigger shortcuts while typing
      }

      if (e.code === 'Space') {
        e.preventDefault();
        if (this.player.state === 'playing') this.player.pause();
        else this.player.play();
      } else if (e.code === 'ArrowRight') {
        e.preventDefault();
        this.player.next();
      } else if (e.code === 'ArrowLeft') {
        e.preventDefault();
        this.player.prev();
      } else if (e.code === 'Home') {
        e.preventDefault();
        this.player.restart();
      } else if (e.code === 'End') {
        e.preventDefault();
        this.player.jumpToEnd();
      }
    });
  }
}
