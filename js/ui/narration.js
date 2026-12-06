/**
 * Narration Banner Controller.
 * Updates human-readable explanation and step indicator.
 */

export class NarrationController {
  /**
   * @param {HTMLElement} textElement
   * @param {HTMLElement} stepTagElement
   */
  constructor(textElement, stepTagElement) {
    this.textElement = textElement;
    this.stepTagElement = stepTagElement;
  }

  update(narrationText, currentIndex, totalSteps) {
    if (this.textElement) {
      this.textElement.textContent = narrationText || 'Ready. Select an action or press play.';
    }
    if (this.stepTagElement) {
      if (totalSteps > 0) {
        this.stepTagElement.textContent = `Step ${currentIndex + 1} / ${totalSteps}`;
      } else {
        this.stepTagElement.textContent = 'Step 0 / 0';
      }
    }
  }
}
