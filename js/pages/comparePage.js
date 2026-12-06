/**
 * Controller for compare.html workspace.
 * Executes concurrent operations across Binary Search Tree (or AVL) and Chained Hash Table,
 * supporting presets, random generation, custom student entry, live hash slot prediction, and click-to-fill.
 */

import { setupNavigation } from '../ui/nav.js';
import { initTheme } from '../ui/theme.js';
import { initHelpModal } from '../ui/helpModal.js';
import { BenchmarkModal } from '../ui/benchmarkModal.js';
import { renderTreeStep } from '../ui/treeRenderer.js';
import { renderHashTable } from '../ui/hashRenderer.js';
import { PRESETS, generateRandomRoster } from '../core/presets.js';
import { StudentRecord, validateStudentRecord } from '../core/studentRecord.js';
import { StepRecorder } from '../algorithms/stepRecorder.js';
import { insertRecord, searchRecord, deleteRecord, inOrderTraversal } from '../algorithms/bstOperations.js';
import { avlInsertRecord } from '../algorithms/avlOperations.js';
import { ChainedHashTable } from '../algorithms/hashTableOperations.js';

export class ComparePage {
  constructor() {
    this.bstRoot = null;
    this.mode = 'bst'; // 'bst' | 'avl'
    this.currentRecords = [...PRESETS.balanced.records];
    this.hashTable = new ChainedHashTable(7);
    this.initDOM();
  }

  initDOM() {
    setupNavigation('compare');
    initTheme(document.getElementById('themeToggle'));
    initHelpModal(document.getElementById('btnHelp'), document.getElementById('helpModalBackdrop'));

    this.benchmarkModal = new BenchmarkModal();
    const btnBenchmark = document.getElementById('btnBenchmark');
    if (btnBenchmark) {
      btnBenchmark.addEventListener('click', () => this.benchmarkModal.open());
    }

    this.svgTree = document.getElementById('compareSvgTree');
    this.hashContainer = document.getElementById('compareHashContainer');
    this.treeModeBadge = document.getElementById('compareTreeModeBadge');

    this.btnInsert = document.getElementById('btnCompareInsert');
    this.btnSearch = document.getElementById('btnCompareSearch');
    this.btnDelete = document.getElementById('btnCompareDelete');
    this.btnSorted = document.getElementById('btnCompareSorted');
    this.btnReset = document.getElementById('btnCompareReset');
    this.btnClear = document.getElementById('btnCompareClear');
    this.btnRandom = document.getElementById('btnCompareRandom');
    this.presetSelect = document.getElementById('comparePresetSelect');

    this.btnModeBST = document.getElementById('btnCompareModeBST');
    this.btnModeAVL = document.getElementById('btnCompareModeAVL');

    // Custom entry elements
    this.toggleCustomForm = document.getElementById('toggleCompareCustomForm');
    this.customFormBody = document.getElementById('compareFormBody');
    this.customFormIcon = document.getElementById('compareCustomFormIcon');
    this.inputRoll = document.getElementById('compareInputRoll');
    this.inputName = document.getElementById('compareInputName');
    this.inputCourse = document.getElementById('compareInputCourse');
    this.inputMarks = document.getElementById('compareInputMarks');
    this.selectOp = document.getElementById('compareSelectOp');
    this.btnExecute = document.getElementById('btnCompareExecute');
    this.hashHint = document.getElementById('compareHashHint');

    this.narrationBST = document.getElementById('compareNarrationBST');
    this.narrationHash = document.getElementById('compareNarrationHash');

    this.statBSTCmp = document.getElementById('statBSTCmp');
    this.statBSTMoves = document.getElementById('statBSTMoves');
    this.statHashCmp = document.getElementById('statHashCmp');
    this.statHashCollisions = document.getElementById('statHashCollisions');

    this.initEvents();
    this.initCustomForm();
    this.initModeToggle();
    this.initClickToFill();
    this.loadRecords(PRESETS.balanced.records);
  }

  initEvents() {
    if (this.btnSorted) {
      this.btnSorted.addEventListener('click', () => {
        if (!this.bstRoot) {
          this.narrationBST.textContent = 'Both classrooms are empty. Enroll students or pick a preset first!';
          this.narrationHash.textContent = 'All 7 mailboxes are empty.';
          return;
        }

        const bstRes = inOrderTraversal(this.bstRoot);
        const hashRes = this.hashTable.dumpAndSort();

        const bstLast = bstRes.steps[bstRes.steps.length - 1];
        const hashLast = hashRes.steps[hashRes.steps.length - 1];

        this.updateViews(bstLast, hashLast);

        const summaryBox = document.getElementById('sortedComparisonBanner');
        if (summaryBox) {
          summaryBox.style.display = 'block';
          summaryBox.innerHTML = `
            <div style="font-weight: 700; font-size: 1rem; color: var(--accent); margin-bottom: 6px;">
              🎓 Graduation Day Showdown: The Result
            </div>
            <p style="font-size: 0.9rem; line-height: 1.6; color: var(--text-secondary); margin: 0;">
              • <strong>${this.mode === 'avl' ? 'AVL Balanced Tree' : 'Binary Search Tree'}</strong>: Walked the tree in-order (Left → Desk → Right). Produced all ${bstRes.sortedRecords.length} students in ascending order in <strong>linear Θ(N) time</strong> with zero extra sorting!<br>
              • <strong>Hash Table</strong>: Students were scrambled across mailboxes [B0..B6]. Required dumping all ${this.hashTable.size} students onto the floor and running an <strong>extra O(N log N) sorting algorithm</strong> from scratch!
            </p>
          `;
          summaryBox.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }
      });
    }

    if (this.btnSearch) {
      this.btnSearch.addEventListener('click', () => {
        this.runBoth('search', { rollNumber: 1065 });
      });
    }

    if (this.btnInsert) {
      this.btnInsert.addEventListener('click', () => {
        this.runBoth('insert', { record: new StudentRecord(1035, 'Maya Lin', 'CS101', 90) });
      });
    }

    if (this.btnDelete) {
      this.btnDelete.addEventListener('click', () => {
        this.runBoth('delete', { rollNumber: 1020 });
      });
    }

    if (this.presetSelect) {
      this.presetSelect.addEventListener('change', () => {
        const key = this.presetSelect.value;
        if (PRESETS[key]) {
          this.hideBanner();
          this.loadRecords(PRESETS[key].records);
        }
      });
    }

    if (this.btnRandom) {
      this.btnRandom.addEventListener('click', () => {
        this.hideBanner();
        const roster = generateRandomRoster(7);
        this.loadRecords(roster);
      });
    }

    if (this.btnReset) {
      this.btnReset.addEventListener('click', () => {
        this.hideBanner();
        const key = this.presetSelect ? this.presetSelect.value : 'balanced';
        const records = PRESETS[key] ? PRESETS[key].records : PRESETS.balanced.records;
        this.loadRecords(records);
      });
    }

    if (this.btnClear) {
      this.btnClear.addEventListener('click', () => {
        this.hideBanner();
        this.clearAll();
      });
    }
  }

  initCustomForm() {
    if (this.toggleCustomForm && this.customFormBody) {
      this.toggleCustomForm.addEventListener('click', () => {
        const isOpen = this.customFormBody.classList.toggle('is-open');
        if (this.customFormIcon) this.customFormIcon.textContent = isOpen ? '▲' : '▼';
        if (this.hashHint) {
          this.hashHint.classList.toggle('is-visible', isOpen);
        }
        this.updateHashPreview();
      });
    }

    if (this.selectOp) {
      this.selectOp.addEventListener('change', () => {
        const op = this.selectOp.value;
        if (op === 'search') {
          this.btnExecute.textContent = '🔍 Search Student';
          this.inputName.disabled = true;
          this.inputCourse.disabled = true;
          this.inputMarks.disabled = true;
        } else if (op === 'delete') {
          this.btnExecute.textContent = '✕ Remove Student';
          this.inputName.disabled = true;
          this.inputCourse.disabled = true;
          this.inputMarks.disabled = true;
        } else {
          this.btnExecute.textContent = '+ Enroll Student';
          this.inputName.disabled = false;
          this.inputCourse.disabled = false;
          this.inputMarks.disabled = false;
        }
        this.updateHashPreview();
      });
    }

    if (this.inputRoll) {
      this.inputRoll.addEventListener('input', () => this.updateHashPreview());
    }

    if (this.btnExecute) {
      this.btnExecute.addEventListener('click', () => {
        const op = this.selectOp ? this.selectOp.value : 'insert';
        const roll = Number.parseInt(this.inputRoll.value, 10);
        const name = this.inputName.value.trim() || `Student ${roll}`;
        const course = this.inputCourse.value.trim() || 'CS101';
        const marksRaw = Number.parseFloat(this.inputMarks.value);
        const marks = Number.isNaN(marksRaw) ? 85 : marksRaw;

        if (Number.isNaN(roll) || roll < 1) {
          alert('Please enter a valid positive Roll Number.');
          this.inputRoll.focus();
          return;
        }

        if (op === 'insert') {
          const rec = new StudentRecord(roll, name, course, marks);
          const val = validateStudentRecord(rec);
          if (!val.valid) {
            alert(val.errors.join('\n'));
            return;
          }
          this.runBoth('insert', { record: rec });
        } else if (op === 'search') {
          this.runBoth('search', { rollNumber: roll });
        } else if (op === 'delete') {
          this.runBoth('delete', { rollNumber: roll });
        }
      });
    }
  }

  initModeToggle() {
    if (this.btnModeBST && this.btnModeAVL) {
      this.btnModeBST.addEventListener('click', () => {
        if (this.mode === 'bst') return;
        this.mode = 'bst';
        this.btnModeBST.classList.add('is-active');
        this.btnModeAVL.classList.remove('is-active');
        if (this.treeModeBadge) this.treeModeBadge.textContent = 'Standard BST';
        this.loadRecords(this.currentRecords);
      });

      this.btnModeAVL.addEventListener('click', () => {
        if (this.mode === 'avl') return;
        this.mode = 'avl';
        this.btnModeAVL.classList.add('is-active');
        this.btnModeBST.classList.remove('is-active');
        if (this.treeModeBadge) this.treeModeBadge.textContent = 'AVL Balanced';
        this.loadRecords(this.currentRecords);
      });
    }
  }

  initClickToFill() {
    const pickRoll = (rollText) => {
      const roll = Number.parseInt(rollText, 10);
      if (Number.isNaN(roll) || !this.inputRoll) return;
      this.inputRoll.value = roll;
      if (this.customFormBody && !this.customFormBody.classList.contains('is-open')) {
        this.customFormBody.classList.add('is-open');
        if (this.customFormIcon) this.customFormIcon.textContent = '▲';
        if (this.hashHint) this.hashHint.classList.add('is-visible');
      }
      this.updateHashPreview();
    };

    if (this.svgTree) {
      this.svgTree.addEventListener('click', (e) => {
        const nodeGroup = e.target.closest('.node-group');
        if (nodeGroup) {
          pickRoll(nodeGroup.getAttribute('data-roll'));
        }
      });
    }

    if (this.hashContainer) {
      this.hashContainer.addEventListener('click', (e) => {
        const chip = e.target.closest('.hash-node-chip');
        if (chip) {
          pickRoll(chip.getAttribute('data-roll'));
        }
      });
    }
  }

  runBoth(op, payload) {
    this.hideBanner();

    if (op === 'insert') {
      const { record } = payload;
      const existingIdx = this.currentRecords.findIndex(r => r.rollNumber === record.rollNumber);
      if (existingIdx !== -1) {
        this.currentRecords[existingIdx] = record.clone();
      } else {
        this.currentRecords.push(record.clone());
      }

      const bstRes = this.mode === 'avl'
        ? avlInsertRecord(this.bstRoot, record)
        : insertRecord(this.bstRoot, record);
      this.bstRoot = bstRes.newRoot;

      const hashSteps = this.hashTable.insert(record);
      this.updateViews(bstRes.steps[bstRes.steps.length - 1], hashSteps[hashSteps.length - 1]);
    } else if (op === 'search') {
      const { rollNumber } = payload;
      const bstRes = searchRecord(this.bstRoot, rollNumber);
      const hashRes = this.hashTable.search(rollNumber);
      this.updateViews(bstRes.steps[bstRes.steps.length - 1], hashRes.steps[hashRes.steps.length - 1]);
    } else if (op === 'delete') {
      const { rollNumber } = payload;
      this.currentRecords = this.currentRecords.filter(r => r.rollNumber !== rollNumber);
      const bstRes = deleteRecord(this.bstRoot, rollNumber);
      this.bstRoot = bstRes.newRoot;
      const hashRes = this.hashTable.delete(rollNumber);
      this.updateViews(bstRes.steps[bstRes.steps.length - 1], hashRes.steps[hashRes.steps.length - 1]);
    }

    this.updateHashPreview();
  }

  loadRecords(records) {
    this.bstRoot = null;
    this.hashTable = new ChainedHashTable(7);
    this.currentRecords = records.map(r => r.clone());

    if (this.currentRecords.length === 0) {
      this.clearAll();
      return;
    }

    const bstRecorder = new StepRecorder();
    const hashRecorder = new StepRecorder();
    let lastBST = null;
    let lastHash = null;

    for (const rec of this.currentRecords) {
      const bRes = this.mode === 'avl'
        ? avlInsertRecord(this.bstRoot, rec, bstRecorder)
        : insertRecord(this.bstRoot, rec, bstRecorder);
      this.bstRoot = bRes.newRoot;
      lastBST = bRes.steps[bRes.steps.length - 1];

      const hSteps = this.hashTable.insert(rec, hashRecorder);
      lastHash = hSteps[hSteps.length - 1];
    }

    this.updateViews(lastBST, lastHash);
    this.updateHashPreview();
  }

  clearAll() {
    this.bstRoot = null;
    this.hashTable = new ChainedHashTable(7);
    this.currentRecords = [];

    const emptyHash = new StepRecorder().record({
      action: 'INIT',
      phase: 'hash',
      narration: 'All 7 mailboxes cleared. Enroll a student above or load a preset!',
      hashTable: this.hashTable.buckets
    });

    renderTreeStep(this.svgTree, null);
    renderHashTable(this.hashContainer, emptyHash);

    if (this.narrationBST) this.narrationBST.textContent = 'Tree cleared. Enroll a student above or load a preset!';
    if (this.narrationHash) this.narrationHash.textContent = 'All 7 mailboxes cleared. Ready for custom entries!';
    if (this.statBSTCmp) this.statBSTCmp.textContent = '0';
    if (this.statBSTMoves) this.statBSTMoves.textContent = '0';
    if (this.statHashCmp) this.statHashCmp.textContent = '0';
    if (this.statHashCollisions) this.statHashCollisions.textContent = '0';

    this.updateHashPreview();
  }

  updateHashPreview() {
    if (!this.hashHint || !this.inputRoll) return;
    const roll = Number.parseInt(this.inputRoll.value, 10);

    if (Number.isNaN(roll) || roll < 1) {
      this.hashHint.textContent = '📮 Enter a valid positive Roll Number to preview its Hash mailbox.';
      return;
    }

    const slot = this.hashTable.hash(roll);
    const bucket = this.hashTable.buckets[slot] || [];
    const exactMatch = bucket.find(item => item.rollNumber === roll);
    const op = this.selectOp ? this.selectOp.value : 'insert';

    if (exactMatch) {
      this.hashHint.innerHTML = `<span>📮 <strong>${roll} % 7 = ${slot}</strong> &rarr; Currently in <strong>[B${slot}]</strong> (${exactMatch.record.name}). ${op === 'insert' ? 'Enrolling will update grades in place.' : 'Ready to search/remove.'}</span>`;
    } else if (bucket.length > 0 && op === 'insert') {
      const names = bucket.map(i => `${i.rollNumber} (${i.record.name.split(' ')[0]})`).join(', ');
      this.hashHint.innerHTML = `<span style="color: var(--warning);">⚠️ <strong>${roll} % 7 = ${slot}</strong> &rarr; Lands in <strong>[B${slot}]</strong> — will collide &amp; chain behind ${names}!</span>`;
    } else {
      this.hashHint.innerHTML = `<span style="color: var(--success);">✓ <strong>${roll} % 7 = ${slot}</strong> &rarr; Maps directly to <strong>[B${slot}]</strong> (${bucket.length === 0 ? 'Empty slot' : `${bucket.length} item(s) in slot`}).</span>`;
    }
  }

  hideBanner() {
    const summaryBox = document.getElementById('sortedComparisonBanner');
    if (summaryBox) summaryBox.style.display = 'none';
  }

  updateViews(bstStep, hashStep) {
    if (bstStep) {
      renderTreeStep(this.svgTree, bstStep, { showBalanceFactor: this.mode === 'avl' });
      if (this.narrationBST) this.narrationBST.textContent = bstStep.narration;
      if (this.statBSTCmp) this.statBSTCmp.textContent = bstStep.counters.comparisons;
      if (this.statBSTMoves) this.statBSTMoves.textContent = bstStep.counters.pointerMoves;
    }

    if (hashStep) {
      renderHashTable(this.hashContainer, hashStep);
      if (this.narrationHash) this.narrationHash.textContent = hashStep.narration;
      if (this.statHashCmp) this.statHashCmp.textContent = hashStep.counters.comparisons;
      const crowdedBuckets = hashStep.hashTable
        ? hashStep.hashTable.filter(b => b.chain.length > 1).length
        : 0;
      const collisions = Math.max(hashStep.counters.hashCollisions || 0, crowdedBuckets);
      if (this.statHashCollisions) this.statHashCollisions.textContent = collisions;
    }
  }
}

document.addEventListener('DOMContentLoaded', () => {
  window.compareApp = new ComparePage();
});
