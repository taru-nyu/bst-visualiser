/**
 * Live Metric Counter Cards Controller.
 * Displays key comparisons, pointer moves, tree height, and rotations.
 */

export class CountersController {
  /**
   * @param {Object} elements
   * @param {HTMLElement} elements.comparisons
   * @param {HTMLElement} elements.pointerMoves
   * @param {HTMLElement} elements.treeHeight
   * @param {HTMLElement} elements.rotations
   */
  constructor(elements) {
    this.elements = elements;
  }

  update(counters = {}, treeRoot = null) {
    if (this.elements.comparisons) {
      this.elements.comparisons.textContent = counters.comparisons || 0;
    }
    if (this.elements.pointerMoves) {
      this.elements.pointerMoves.textContent = counters.pointerMoves || 0;
    }
    if (this.elements.rotations) {
      this.elements.rotations.textContent = counters.rotations || counters.hashCollisions || 0;
    }
    if (this.elements.treeHeight) {
      this.elements.treeHeight.textContent = treeRoot ? treeRoot.height : 0;
    }
  }

  reset() {
    this.update({
      comparisons: 0,
      pointerMoves: 0,
      rotations: 0
    }, null);
  }
}
