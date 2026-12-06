/**
 * Controller for visualizer.html workspace.
 * Coordinates input events, algorithmic execution, step recording, and UI rendering.
 */

import { Player } from '../player/player.js';
import { renderTreeStep } from '../ui/treeRenderer.js';
import { PseudocodeController } from '../ui/pseudocode.js';
import { NarrationController } from '../ui/narration.js';
import { CountersController } from '../ui/counters.js';
import { ControlsController } from '../ui/controls.js';
import { setupNavigation } from '../ui/nav.js';
import { initTheme } from '../ui/theme.js';
import { initHelpModal } from '../ui/helpModal.js';
import { BenchmarkModal } from '../ui/benchmarkModal.js';
import { PRESETS } from '../core/presets.js';
import { StudentRecord, validateStudentRecord } from '../core/studentRecord.js';
import { StepRecorder } from '../algorithms/stepRecorder.js';
import { searchRecord, insertRecord, deleteRecord, inOrderTraversal } from '../algorithms/bstOperations.js';
import { avlInsertRecord } from '../algorithms/avlOperations.js';

export class VisualizerPage {
  constructor() {
    this.treeRoot = null;
    this.mode = 'bst'; // 'bst' | 'avl'
    this.player = new Player();
    this.initDOM();
  }

  initDOM() {
    setupNavigation('visualizer');
    initTheme(document.getElementById('themeToggle'));
    initHelpModal(document.getElementById('btnHelp'), document.getElementById('helpModalBackdrop'));

    this.benchmarkModal = new BenchmarkModal();
    const btnBenchmark = document.getElementById('btnBenchmark');
    if (btnBenchmark) {
      btnBenchmark.addEventListener('click', () => this.benchmarkModal.open());
    }

    this.svgTree = document.getElementById('svgTree');

    this.pseudocode = new PseudocodeController(document.getElementById('pseudocodeContainer'));
    this.narration = new NarrationController(
      document.getElementById('narrationText'),
      document.getElementById('narrationStepTag')
    );
    this.counters = new CountersController({
      comparisons: document.getElementById('metricComparisons'),
      pointerMoves: document.getElementById('metricMoves'),
      treeHeight: document.getElementById('metricHeight'),
      rotations: document.getElementById('metricRotations')
    });

    this.rosterChipStrip = document.getElementById('rosterChipStrip');

    // Sidebar tab & story card elements
    this.tabVisualStory = document.getElementById('tabVisualStory');
    this.tabCodeView = document.getElementById('tabCodeView');
    this.visualStoryView = document.getElementById('visualStoryView');
    this.codeViewTab = document.getElementById('codeViewTab');
    this.storyStepBadge = document.getElementById('storyStepBadge');
    this.storyActionTag = document.getElementById('storyActionTag');
    this.storyActionTitle = document.getElementById('storyActionTitle');
    this.storyActionDesc = document.getElementById('storyActionDesc');
    this.storyRuleText = document.getElementById('storyRuleText');

    this.initSidebarTabs();

    this.controls = new ControlsController(this.player, {
      btnPlayPause: document.getElementById('btnPlayPause'),
      btnPrev: document.getElementById('btnPrev'),
      btnNext: document.getElementById('btnNext'),
      btnRestart: document.getElementById('btnRestart'),
      btnEnd: document.getElementById('btnEnd'),
      scrubber: document.getElementById('stepScrubber'),
      speedGroup: document.getElementById('speedSelectorGroup')
    });

    this.initStoryActions();
    this.initCustomForm();
    this.initModeToggle();

    // Hook player step changes
    this.player.on('stepChange', ({ step, index, total }) => {
      renderTreeStep(this.svgTree, step, { showBalanceFactor: this.mode === 'avl' });
      this.narration.update(step.narration, index, total);
      this.pseudocode.highlightLine(step.line);
      this.counters.update(step.counters, this.treeRoot);
      this.updateRosterDrawer(step.inOrderList);

      // Update Live Visual Story Card
      const story = this.getStoryDetails(step);
      if (this.storyActionTag) this.storyActionTag.textContent = story.tag;
      if (this.storyActionTitle) this.storyActionTitle.textContent = story.title;
      if (this.storyActionDesc) this.storyActionDesc.textContent = story.desc;
      if (this.storyRuleText) this.storyRuleText.textContent = story.rule;
      if (this.storyStepBadge) this.storyStepBadge.textContent = total > 0 ? `Step ${index + 1} / ${total}` : 'Step 0 / 0';
    });

    // Default: load sample class
    this.loadRecords(PRESETS.balanced.records);
  }

  initSidebarTabs() {
    if (this.tabVisualStory && this.tabCodeView) {
      this.tabVisualStory.addEventListener('click', () => {
        this.tabVisualStory.classList.add('is-active');
        this.tabCodeView.classList.remove('is-active');
        if (this.visualStoryView) this.visualStoryView.style.display = 'flex';
        if (this.codeViewTab) this.codeViewTab.style.display = 'none';
      });

      this.tabCodeView.addEventListener('click', () => {
        this.tabCodeView.classList.add('is-active');
        this.tabVisualStory.classList.remove('is-active');
        if (this.codeViewTab) this.codeViewTab.style.display = 'block';
        if (this.visualStoryView) this.visualStoryView.style.display = 'none';
      });
    }
  }

  getStoryDetails(step) {
    if (!step) {
      return {
        tag: 'Ready',
        title: 'Classroom Ready',
        desc: '7 students are seated in balanced order. Click any scenario button above to explore.',
        rule: 'In a Binary Search Tree, all smaller roll numbers sit on the left, and all larger roll numbers sit on the right.'
      };
    }

    const action = step.action || '';
    const narration = step.narration || '';

    switch (action) {
      case 'INIT':
        return {
          tag: 'Starting',
          title: 'Starting Operation',
          desc: narration,
          rule: 'Every search, insert, and delete starts at the top desk (the Root).'
        };
      case 'STUDENT_ARRIVES':
        return {
          tag: 'Newcomer',
          title: 'New Student Arrives',
          desc: narration,
          rule: 'A newcomer starts at the front desk and compares roll numbers to find where they belong.'
        };
      case 'COMPARE_NODE':
        return {
          tag: 'Comparing',
          title: 'Checking Desk',
          desc: narration,
          rule: 'Decision Rule: Smaller roll numbers go left ↙; larger roll numbers go right ↘.'
        };
      case 'BRANCH_LEFT':
        return {
          tag: 'Branching',
          title: 'Turning Left ↙',
          desc: narration,
          rule: 'Since this student has a smaller roll number, their desk must be down the left hallway.'
        };
      case 'BRANCH_RIGHT':
        return {
          tag: 'Branching',
          title: 'Turning Right ↘',
          desc: narration,
          rule: 'Since this student has a larger roll number, their desk must be down the right hallway.'
        };
      case 'INSERT_LEAF':
        return {
          tag: 'Seated',
          title: 'New Desk Assigned! 🎉',
          desc: narration,
          rule: 'The student sits down at an empty desk. No existing students need to shift in memory!'
        };
      case 'FOUND_NODE':
        return {
          tag: 'Matched',
          title: 'Student Located! ✓',
          desc: narration,
          rule: 'Found the exact matching roll number.'
        };
      case 'DELETE_CASE_1_LEAF':
        return {
          tag: 'Case 1: Leaf',
          title: 'Clean Removal (No Children)',
          desc: narration,
          rule: 'When a student at the end of a branch leaves, we simply remove their desk.'
        };
      case 'DELETE_CASE_2_ONE_CHILD':
        return {
          tag: 'Case 2: 1 Child',
          title: 'Bypassing Single Child',
          desc: narration,
          rule: 'The departing student had one junior. We connect the parent directly to the junior.'
        };
      case 'FIND_SUCCESSOR':
        return {
          tag: 'Case 3: Replacement',
          title: 'Finding Replacement (Successor)',
          desc: narration,
          rule: 'This student has learners on BOTH sides! We find the next closest student in line (the smallest in their right branch).'
        };
      case 'SUCCESSOR_SWAP':
        return {
          tag: 'Case 3: Promotion',
          title: 'Promoting Replacement Student ★',
          desc: narration,
          rule: 'The replacement moves into the vacant seat. The classroom stays in perfect BST order!'
        };
      case 'TRAVERSE_VISIT':
        return {
          tag: 'Roll Call',
          title: 'Graduation Roll Call 🎓',
          desc: narration,
          rule: 'Walking Left ➔ Current ➔ Right naturally collects every student in exact numerical order.'
        };
      case 'DONE':
        return {
          tag: 'Done',
          title: 'Operation Complete ✨',
          desc: narration,
          rule: 'All records remain in strictly ordered, collision-free Binary Search Tree structure.'
        };
      default:
        return {
          tag: 'Step',
          title: 'Classroom Update',
          desc: narration,
          rule: 'Binary Search Trees eliminate half the remaining classroom at each step.'
        };
    }
  }

  initStoryActions() {
    const btnEnroll = document.getElementById('btnStoryEnroll');
    const btnTraverse = document.getElementById('btnStoryTraverse');
    const btnDelete = document.getElementById('btnStoryDelete');
    const btnSkew = document.getElementById('btnStorySkew');
    const btnClear = document.getElementById('btnClearTree');

    const allStoryBtns = [btnEnroll, btnTraverse, btnDelete, btnSkew];
    const setActive = (activeBtn) => {
      allStoryBtns.forEach(b => { if (b) b.classList.remove('is-active'); });
      if (activeBtn) activeBtn.classList.add('is-active');
    };

    if (btnEnroll) {
      btnEnroll.addEventListener('click', () => {
        setActive(btnEnroll);
        this.animateEnrollClass(PRESETS.balanced.records);
      });
    }

    if (btnTraverse) {
      btnTraverse.addEventListener('click', () => {
        setActive(btnTraverse);
        this.pseudocode.setOperation('traverse');
        const res = inOrderTraversal(this.treeRoot);
        this.player.load(res.steps);
        this.player.play();
      });
    }

    if (btnDelete) {
      btnDelete.addEventListener('click', () => {
        setActive(btnDelete);
        // Ensure tree has nodes before deleting Carol
        if (!this.treeRoot) {
          this.loadRecords(PRESETS.balanced.records);
        }
        this.pseudocode.setOperation('delete');
        // Delete root 1050 (Carol) to show Case 3 successor promotion
        const res = deleteRecord(this.treeRoot, 1050);
        this.treeRoot = res.newRoot;
        this.player.load(res.steps);
        this.player.play();
      });
    }

    if (btnSkew) {
      btnSkew.addEventListener('click', () => {
        setActive(btnSkew);
        this.animateSequentialSkew();
      });
    }

    if (btnClear) {
      btnClear.addEventListener('click', () => {
        this.treeRoot = null;
        renderTreeStep(this.svgTree, null);
        this.narration.update('Classroom cleared. Click any scenario above to begin.', 0, 0);
        this.counters.reset();
        this.updateRosterDrawer([]);
        this.player.load([]);
      });
    }
  }

  initCustomForm() {
    const toggle = document.getElementById('toggleCustomForm');
    const body = document.getElementById('customFormBody');
    const icon = document.getElementById('customFormIcon');
    const btnExecute = document.getElementById('btnExecuteOp');
    const inputRoll = document.getElementById('inputRoll');
    const inputName = document.getElementById('inputName');
    const inputCourse = document.getElementById('inputCourse');
    const inputMarks = document.getElementById('inputMarks');
    const selectOp = document.getElementById('selectOperation');

    if (toggle && body) {
      toggle.addEventListener('click', () => {
        body.classList.toggle('is-open');
        if (icon) icon.textContent = body.classList.contains('is-open') ? '▲' : '▼';
      });
    }

    if (selectOp) {
      selectOp.addEventListener('change', () => {
        const op = selectOp.value;
        if (op === 'search') {
          btnExecute.textContent = '🔍 Search Student';
          inputName.disabled = true;
          inputCourse.disabled = true;
          inputMarks.disabled = true;
        } else if (op === 'delete') {
          btnExecute.textContent = '✕ Remove Student';
          inputName.disabled = true;
          inputCourse.disabled = true;
          inputMarks.disabled = true;
        } else {
          btnExecute.textContent = '+ Enroll Student';
          inputName.disabled = false;
          inputCourse.disabled = false;
          inputMarks.disabled = false;
        }
      });
    }

    if (btnExecute) {
      btnExecute.addEventListener('click', () => {
        const op = selectOp.value;
        const roll = Number.parseInt(inputRoll.value, 10);
        const name = inputName.value.trim() || `Student ${roll}`;
        const course = inputCourse.value.trim() || 'CS101';
        const marks = Number.parseFloat(inputMarks.value) || 85;

        if (Number.isNaN(roll)) {
          alert('Please enter a valid Roll Number.');
          inputRoll.focus();
          return;
        }

        if (op === 'search') {
          this.pseudocode.setOperation('search');
          const res = searchRecord(this.treeRoot, roll);
          this.player.load(res.steps);
          this.player.play();
        } else if (op === 'delete') {
          this.pseudocode.setOperation('delete');
          const res = deleteRecord(this.treeRoot, roll);
          this.treeRoot = res.newRoot;
          this.player.load(res.steps);
          this.player.play();
        } else if (op === 'insert') {
          const rec = new StudentRecord(roll, name, course, marks);
          const val = validateStudentRecord(rec);
          if (!val.valid) {
            alert(val.errors.join('\n'));
            return;
          }

          this.pseudocode.setOperation(this.mode === 'avl' ? 'avl' : 'insert');
          let res;
          if (this.mode === 'avl') {
            res = avlInsertRecord(this.treeRoot, rec);
          } else {
            res = insertRecord(this.treeRoot, rec);
          }
          this.treeRoot = res.newRoot;
          this.player.load(res.steps);
          this.player.play();
        }
      });
    }
  }

  initModeToggle() {
    const btnBST = document.getElementById('btnModeBST');
    const btnAVL = document.getElementById('btnModeAVL');
    const badge = document.getElementById('currentModeBadge');

    if (btnBST && btnAVL) {
      btnBST.addEventListener('click', () => {
        btnBST.classList.add('is-active');
        btnAVL.classList.remove('is-active');
        this.mode = 'bst';
        if (badge) badge.textContent = 'Standard BST';
      });

      btnAVL.addEventListener('click', () => {
        btnAVL.classList.add('is-active');
        btnBST.classList.remove('is-active');
        this.mode = 'avl';
        if (badge) badge.textContent = 'AVL Balanced';
      });
    }
  }

  loadRecords(records) {
    this.treeRoot = null;
    let lastSteps = [];

    for (const record of records) {
      if (this.mode === 'avl') {
        const res = avlInsertRecord(this.treeRoot, record);
        this.treeRoot = res.newRoot;
        lastSteps = res.steps;
      } else {
        const res = insertRecord(this.treeRoot, record);
        this.treeRoot = res.newRoot;
        lastSteps = res.steps;
      }
    }

    this.pseudocode.setOperation(this.mode === 'avl' ? 'avl' : 'insert');
    this.player.load(lastSteps);
    this.player.jumpToEnd();
  }

  animateEnrollClass(records) {
    this.treeRoot = null;
    let allSteps = [];
    this.pseudocode.setOperation(this.mode === 'avl' ? 'avl' : 'insert');
    this.counters.reset();
    this.updateRosterDrawer([]);

    const initRecorder = new StepRecorder();
    initRecorder.record({
      action: 'INIT',
      phase: 'insert',
      line: 1,
      narration: `Starting enrollment for a class of ${records.length} students. Watch how each desk is chosen based on roll number!`,
      root: null,
      callout: {
        nodeId: null,
        text: `Starting Enrollment...`,
        type: 'info'
      }
    });
    allSteps.push(...initRecorder.getSteps());

    for (let i = 0; i < records.length; i++) {
      const record = records[i];
      const recorder = new StepRecorder();

      recorder.record({
        action: 'INIT',
        phase: 'insert',
        line: 1,
        narration: `Student #${i + 1} arrives: [Roll ${record.rollNumber}] ${record.name} (${record.course}, ${record.marks}%). Finding their desk...`,
        root: this.treeRoot,
        callout: {
          nodeId: this.treeRoot ? this.treeRoot.id : null,
          text: `👉 New student: Roll ${record.rollNumber}`,
          type: 'info'
        }
      });

      const res = this.mode === 'avl'
        ? avlInsertRecord(this.treeRoot, record, recorder)
        : insertRecord(this.treeRoot, record, recorder);

      this.treeRoot = res.newRoot;
      allSteps.push(...res.steps);
    }

    this.player.load(allSteps);
    this.player.play();
  }

  animateSequentialSkew() {
    this.treeRoot = null;
    let allSteps = [];
    const records = PRESETS.skewed.records;
    this.pseudocode.setOperation('insert');
    this.counters.reset();
    this.updateRosterDrawer([]);

    const initRecorder = new StepRecorder();
    initRecorder.record({
      action: 'INIT',
      phase: 'insert',
      line: 1,
      narration: `Sequential rolls arriving: 1001, 1002, 1003, 1004... Watch how an unaugmented tree collapses into a single-file line!`,
      root: null,
      callout: {
        nodeId: null,
        text: `The Single-File Line Trap`,
        type: 'compare'
      }
    });
    allSteps.push(...initRecorder.getSteps());

    for (let i = 0; i < records.length; i++) {
      const record = records[i];
      const recorder = new StepRecorder();

      recorder.record({
        action: 'INIT',
        phase: 'insert',
        line: 1,
        narration: `Roll ${record.rollNumber} arrives. Because each roll is larger, every student goes to the right!`,
        root: this.treeRoot,
        callout: {
          nodeId: this.treeRoot ? this.treeRoot.id : null,
          text: `Roll ${record.rollNumber} walks right ↘`,
          type: 'compare'
        }
      });

      const res = insertRecord(this.treeRoot, record, recorder);
      this.treeRoot = res.newRoot;
      allSteps.push(...res.steps);
    }

    const finalRecorder = new StepRecorder();
    finalRecorder.record({
      action: 'DONE',
      phase: 'insert',
      line: 10,
      narration: `Notice the shape: It collapsed into a straight single-file line (Depth = ${records.length})! Looking up student ${records[records.length - 1].rollNumber} now takes ${records.length} steps instead of 2.`,
      root: this.treeRoot,
      callout: {
        nodeId: this.treeRoot ? this.treeRoot.id : null,
        text: `⚠️ Degenerated into O(N) line!`,
        type: 'target'
      }
    });
    allSteps.push(...finalRecorder.getSteps());

    this.player.load(allSteps);
    this.player.play();
  }

  updateRosterDrawer(inOrderList = []) {
    if (!this.rosterChipStrip) return;

    if (!inOrderList || inOrderList.length === 0) {
      this.rosterChipStrip.innerHTML = '<span style="color: var(--muted); font-size: 0.82rem;">Click "2. Print Graduation Roll" above to stream the sorted list.</span>';
      return;
    }

    this.rosterChipStrip.innerHTML = inOrderList.map(item => `
      <div class="roster-chip">
        <span class="roster-chip-roll">[${item.rollNumber}]</span>
        <span class="roster-chip-name">${item.name} (${item.course} · ${item.marks}%)</span>
      </div>
    `).join('');
  }
}

document.addEventListener('DOMContentLoaded', () => {
  window.app = new VisualizerPage();
});
