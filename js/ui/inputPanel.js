/**
 * Input Panel & Operation Dispatcher Controller.
 */

import { StudentRecord, validateStudentRecord } from '../core/studentRecord.js';
import { PRESETS, generateRandomRoster } from '../core/presets.js';

export class InputPanelController {
  /**
   * @param {Object} elements
   * @param {Function} onExecuteOperation - Callback(opType, payload)
   * @param {Function} onLoadPreset - Callback(records)
   * @param {Function} onModeChange - Callback(mode: 'bst'|'avl')
   */
  constructor(elements, { onExecuteOperation, onLoadPreset, onModeChange }) {
    this.elements = elements;
    this.onExecuteOperation = onExecuteOperation;
    this.onLoadPreset = onLoadPreset;
    this.onModeChange = onModeChange;
    this.currentMode = 'bst';
    this.init();
  }

  init() {
    const {
      inputRoll,
      inputName,
      inputCourse,
      inputMarks,
      selectOp,
      btnExecute,
      selectPreset,
      btnRandom,
      btnClear,
      btnModeBST,
      btnModeAVL
    } = this.elements;

    // Mode Toggle (Standard BST vs AVL)
    if (btnModeBST && btnModeAVL) {
      btnModeBST.addEventListener('click', () => {
        btnModeBST.classList.add('is-active');
        btnModeAVL.classList.remove('is-active');
        this.currentMode = 'bst';
        if (this.onModeChange) this.onModeChange('bst');
      });

      btnModeAVL.addEventListener('click', () => {
        btnModeAVL.classList.add('is-active');
        btnModeBST.classList.remove('is-active');
        this.currentMode = 'avl';
        if (this.onModeChange) this.onModeChange('avl');
      });
    }

    // Execute Primary Action
    if (btnExecute) {
      btnExecute.addEventListener('click', () => {
        const op = selectOp ? selectOp.value : 'insert';
        const roll = Number.parseInt(inputRoll.value, 10);
        const name = inputName.value.trim();
        const course = inputCourse.value.trim();
        const marks = Number.parseFloat(inputMarks.value);

        if (op === 'traverse') {
          this.onExecuteOperation('traverse', null);
          return;
        }

        if (Number.isNaN(roll)) {
          alert('Please enter a valid Roll Number.');
          inputRoll.focus();
          return;
        }

        if (op === 'search') {
          this.onExecuteOperation('search', { rollNumber: roll });
        } else if (op === 'delete') {
          this.onExecuteOperation('delete', { rollNumber: roll });
        } else if (op === 'insert') {
          const rec = new StudentRecord(roll, name || `Student ${roll}`, course || 'CS101', Number.isNaN(marks) ? 80 : marks);
          const val = validateStudentRecord(rec);
          if (!val.valid) {
            alert(val.errors.join('\n'));
            return;
          }
          this.onExecuteOperation('insert', { record: rec });
        }
      });
    }

    // Operation Selector change: update button label & input state
    if (selectOp) {
      selectOp.addEventListener('change', () => {
        const op = selectOp.value;
        if (op === 'search') {
          btnExecute.textContent = '🔍 Search Student';
          inputName.disabled = true;
          inputCourse.disabled = true;
          inputMarks.disabled = true;
        } else if (op === 'delete') {
          btnExecute.textContent = '✕ Delete Student';
          inputName.disabled = true;
          inputCourse.disabled = true;
          inputMarks.disabled = true;
        } else if (op === 'traverse') {
          btnExecute.textContent = '📋 Display Ascending';
          inputRoll.disabled = true;
          inputName.disabled = true;
          inputCourse.disabled = true;
          inputMarks.disabled = true;
        } else {
          btnExecute.textContent = '+ Insert Student';
          inputRoll.disabled = false;
          inputName.disabled = false;
          inputCourse.disabled = false;
          inputMarks.disabled = false;
        }
      });
    }

    // Preset Selection
    if (selectPreset) {
      selectPreset.addEventListener('change', () => {
        const presetKey = selectPreset.value;
        if (PRESETS[presetKey]) {
          this.onLoadPreset(PRESETS[presetKey].records);
        }
      });
    }

    // Random Generator
    if (btnRandom) {
      btnRandom.addEventListener('click', () => {
        const roster = generateRandomRoster(7);
        this.onLoadPreset(roster);
      });
    }

    // Clear Tree
    if (btnClear) {
      btnClear.addEventListener('click', () => {
        this.onExecuteOperation('clear', null);
      });
    }
  }
}
