# University Student Record Management System (BST Visualizer): Architecture Document

**Academic Data Structures & Algorithms Visualizer | Version 1.0 | 24 November 2026**  
**Core Technologies: HTML5, CSS3 Custom Properties, Vanilla ES6 JavaScript (ES Modules), SVG Rendering**  
**Status: Complete Architectural Specification | Target: University Exam & Viva Excellence**

---

## 1. System Overview & Architectural Principles

The **University Student Record Management System Visualizer** is an academic visual laboratory engineered to illustrate, animate, and compare the operational mechanics of:
1. **Unbalanced Binary Search Tree (BST)** (Standard insertion, 3-case deletion, in-order traversal, and the sequential degenerate tree flaw)
2. **Self-Balancing AVL Tree** (Height tracking, balance factor calculation, and single/double rotations)
3. **Chained Hash Table** (Direct hashing, collision chaining, and the $O(N \log N)$ sorting requirement for ordered display)

### Core Architectural Principles
* **Pure Client-Side Vanilla JS**: Zero frameworks, zero external dependencies, zero compilation steps. Pure ES modules running locally via Python/VS Code Live Server or static hosting.
* **Decoupled State & Snapshot Recording**: Tree algorithms do not touch the DOM or SVG. They manipulate pure in-memory data structures and emit an array of immutable `Step` snapshots.
* **Deterministic Bi-Directional Scrubbing**: Because every step is an immutable snapshot, stepping forward, stepping backward, jumping to steps, or changing speed is 100% deterministic with zero state drift.
* **Accessible & Academic Showmanship**: Every visual cue (colors, badges, animations) uses redundant non-color symbols, high-contrast WCAG 2.1 AA palettes, live pseudocode synchronization, and accessible screen-reader narration (`aria-live`).

---

## 2. High-Level Data Flow & Architecture

```
                          [ USER INPUT / PRESET ]
                                     |
                                     v
                       +---------------------------+
                       |   Record Parser & Valid   |
                       |  (js/core/studentRecord)  |
                       +---------------------------+
                                     |
                        Valid Student Record(s)
                                     |
               +---------------------+---------------------+
               |                     |                     |
               v                     v                     v
      +-----------------+   +-----------------+   +-----------------+
      |  bstOperations  |   |  avlOperations  |   | hashTableOps    |
      | (Search/Insert/ |   | (Self-Balance   |   | (Bucket Chaining|
      |  3-Case Delete) |   |  LL/RR/LR/RL)   |   |  Dump-and-Sort) |
      +-----------------+   +-----------------+   +-----------------+
               |                     |                     |
               +---------------------+---------------------+
                                     |
                                     v
                       +---------------------------+
                       |       stepRecorder        |
                       |  (Generates Immutable     |
                       |   Step Snapshots)         |
                       +---------------------------+
                                     |
                               Array of Steps
                                     |
                                     v
                       +---------------------------+
                       |       playerEngine        |
                       | (State machine, timer,    |
                       |  index scrubber, speed)   |
                       +---------------------------+
                                     |
                     Dispatches step snapshot to UI
                                     |
         +----------------+----------+---------+----------------+
         |                |                    |                |
         v                v                    v                v
+----------------+ +----------------+ +----------------+ +----------------+
|  treeRenderer  | |  pseudocode.js | |  narration.js  | |  counters.js   |
| (SVG Tree &    | | (Highlights    | | (Screen-reader | | (Comparisons,  |
|  Bézier Links) | |  active line)  | |  step banner)  | |  Moves, Height)|
+----------------+ +----------------+ +----------------+ +----------------+
```

---

## 3. Directory & File Organization

```
bst-visualizer/
├── index.html                     # Home page, project overview, quick-start viva demos
├── visualizer.html                # Main single-tree interactive visualizer workspace
├── compare.html                   # Side-by-side concurrent BST vs. Hash Table comparison
├── learn.html                     # Interactive textbook: theory, proofs, viva Q&A
├── package.json                   # ES module config & test script
├── ARCHITECTURE.md                # This document: full architectural specification
├── css/
│   ├── tokens.css                 # Colors, typography, spacing, accessible state tokens
│   ├── base.css                   # Global reset, typography, containers, dark theme
│   ├── components.css             # Buttons, inputs, forms, badges, modals, toolbars
│   └── visualizer.css             # SVG tree canvas, animated Bézier paths, pseudocode
├── js/
│   ├── core/
│   │   ├── studentRecord.js       # StudentRecord class, validation, GPA calculation
│   │   ├── bstNode.js             # BSTNode definition (key, payload, left, right, height)
│   │   ├── treeLayout.js          # Collision-free Reingold-Tilford 2D coordinate engine
│   │   ├── validate.js            # Input constraints and duplicate detection
│   │   └── presets.js             # Curated academic presets (Skewed, Balanced, Deletion)
│   ├── algorithms/
│   │   ├── stepRecorder.js        # Immutable snapshot builder & state clone engine
│   │   ├── bstOperations.js       # Standard BST Search, Insert, 3-Case Delete, In-Order
│   │   ├── avlOperations.js       # AVL height calculation, balance factor, rotations
│   │   ├── hashTableOperations.js # Hash computation, chaining, dump-and-sort
│   │   └── reference.js           # Verification reference using JS Map
│   ├── player/
│   │   └── player.js              # Playback controller and state machine
│   ├── ui/
│   │   ├── treeRenderer.js        # SVG tree & animated Bézier branch renderer
│   │   ├── hashRenderer.js        # SVG/DOM renderer for hash table buckets and chains
│   │   ├── controls.js            # Playback toolbar, scrubber, speed controls
│   │   ├── pseudocode.js          # Synchronized code highlight panel
│   │   ├── narration.js           # Step narration announcer (aria-live)
│   │   ├── counters.js            # Live metric cards (comparisons, moves, height)
│   │   ├── inputPanel.js          # Student record entry form & action selector
│   │   ├── nav.js                 # Unified top navigation bar
│   │   ├── helpModal.js           # Keyboard shortcuts and color/badge legend modal
│   │   └── theme.js               # Dark/light theme & reduced motion manager
│   └── pages/
│       ├── visualizerPage.js      # Page controller for visualizer.html
│       ├── comparePage.js         # Page controller for compare.html
│       └── learnPage.js           # Page controller for learn.html
└── tests/
    ├── studentRecord.test.js      # Record validation & parsing tests
    ├── bst.test.js                # BST invariant, search, insert, 3-case delete tests
    ├── avl.test.js                # Height balance and rotation tests
    ├── steps.test.js              # Invariant and snapshot immutability tests
    └── player.test.js             # Player state transitions and timer tests
```

---

## 4. Module Responsibilities & JSDoc Contracts

### 4.1 `core/studentRecord.js`
* **Role**: Entity class for individual student records.
* **Contract**:
  ```javascript
  export class StudentRecord {
    /**
     * @param {number} rollNumber - Unique integer key (1-9999).
     * @param {string} name - Student full name (2-24 chars).
     * @param {string} course - Course code (e.g. CS101).
     * @param {number} marks - Numerical marks (0-100).
     */
    constructor(rollNumber, name, course, marks) { ... }
    get gpa() { return Math.min(4.0, Number((this.marks / 25).toFixed(2))); }
    clone() { ... }
  }
  ```

### 4.2 `core/bstNode.js`
* **Role**: Node representation in memory.
* **Contract**:
  ```javascript
  export class BSTNode {
    /**
     * @param {StudentRecord} record - Satellite data containing primary rollNumber.
     */
    constructor(record) {
      this.id = 'N_' + Math.random().toString(36).substr(2, 9);
      this.record = record;
      this.rollNumber = record.rollNumber;
      this.left = null;
      this.right = null;
      this.parent = null;
      this.height = 1;
      this.x = 0;
      this.y = 0;
    }
  }
  ```

### 4.3 `core/treeLayout.js` (Reingold-Tilford 2D Coordinate Engine)
* **Role**: Computes collision-free $(x, y)$ coordinates for every tree node so subtrees never visually collide.
* **Algorithm**:
  1. Post-order DFS traversal determines relative widths of left and right subtrees.
  2. Sibling subtrees maintain a contour gap of at least $80\text{px}$.
  3. Pre-order traversal sets vertical separation $\Delta Y = 88\text{px}$ and shifts the root to center horizontally.
* **Contract**:
  ```javascript
  /**
   * @param {BSTNode|null} root - Root of the tree to layout.
   * @param {number} containerWidth - Available SVG pixel width.
   * @returns {Map<string, {x: number, y: number}>} Map of node id to coordinates.
   */
  export function calculateTreeLayout(root, containerWidth = 900) { ... }
  ```

### 4.4 `algorithms/stepRecorder.js`
* **Role**: Captures immutable snapshots of tree states.
* **Contract**:
  ```javascript
  export class StepRecorder {
    constructor() { this.steps = []; }
    record({ action, phase, line, narration, root, pointers, counters }) {
      this.steps.push({
        id: this.steps.length,
        action,
        phase,
        line,
        narration,
        treeSnapshot: deepCloneTree(root),
        pointers: { ...pointers },
        counters: { ...counters }
      });
    }
    getSteps() { return this.steps; }
  }
  ```

### 4.5 `algorithms/bstOperations.js`
* **Role**: Implements Search, Insert, Deletion (3 cases), and In-Order Traversal while recording steps.
* **Contract**:
  ```javascript
  export function searchRecord(root, targetRoll, recorder) { ... }
  export function insertRecord(root, newRecord, recorder) { ... }
  export function deleteRecord(root, targetRoll, recorder) { ... }
  export function inOrderTraversal(root, recorder) { ... }
  ```

### 4.6 `ui/treeRenderer.js`
* **Role**: Pure functional SVG drawing engine.
* **Contract**:
  ```javascript
  /**
   * @param {SVGSVGElement} svgRoot - SVG element to draw into.
   * @param {Object} step - Current immutable step snapshot.
   * @param {Object} options - { scale, reducedMotion, theme }
   */
  export function renderTreeStep(svgRoot, step, options = {}) { ... }
  ```

---

## 5. Visual State & Accessible Cue Taxonomy

To meet university presentation standards and WCAG 2.1 AA accessibility guidelines, color is **never** the sole visual indicator. Every state incorporates an explicit badge or outline change:

| State | Fill Token | Border | Badge / Shape Indicator | Meaning |
| :--- | :--- | :--- | :--- | :--- |
| **Normal** | `--node-default-bg` | 1.5px solid | None | Dormant node in the tree |
| **Compare** | `--node-compare-bg` | 3px solid amber | Pulsing Pointer tag | Node being evaluated against target |
| **Match** | `--node-match-bg` | 3px solid green | Checkmark badge (`✓`) | Target record found successfully |
| **Target Delete** | `--node-target-bg` | 3px dashed red | Cross badge (`✕`) | Node designated for deletion |
| **Successor** | `--node-successor-bg` | 3px solid cyan | Star badge (`★`) | In-order successor selected for swap |
| **Rotating** | `--node-rotate-bg` | 3px solid purple| Circular arc arrow | Node acting as pivot in AVL rotation |
| **Traversed** | `--node-traversed-bg` | 2px solid indigo | Order number pill (`#1`, `#2`)| Node visited during in-order traversal |

---

## 6. Verification and Testing Strategy

The project employs Node.js's built-in test runner (`node --test`) without any third-party test libraries:
1. **`tests/studentRecord.test.js`**: Validates input bounds, roll number integer constraints, course codes, and GPA calculation.
2. **`tests/bst.test.js`**:
   - Asserts the BST invariant across 200 random insertions.
   - Tests Case 1 deletion (leaf).
   - Tests Case 2 deletion (single child: left-only and right-only).
   - Tests Case 3 deletion (two children: root deletion, subtree deletion, successor selection).
   - Verifies In-Order traversal strictly outputs ascending roll numbers.
3. **`tests/avl.test.js`**:
   - Verifies that inserting sequential keys `1001` through `1020` triggers rebalancing rotations and maintains height $H \le 1.44 \log_2(N + 2)$.
4. **`tests/steps.test.js`**:
   - Confirms that every recorded step is immutable and that re-stepping backward and forward produces identical frames.

---
*End of Architecture Specification — University Student Record Management System (BST)*
