# University Student Record Management System (BST Visualizer)

An interactive teaching tool and academic coursework project demonstrating how a university registry uses **Binary Search Trees (BST)**, **AVL Trees**, and **Hash Tables** to manage student records containing Roll Numbers, Names, Courses, and Marks.

Directly addresses:
1. **BST Mechanics**: Search, Insert, 3-Case Deletion, and Ascending In-Order Traversal ($\Theta(N)$).
2. **BST vs. Hash Table**: Searching, Updating, and the fundamental $O(N \log N)$ sorting penalty of hash tables.
3. **Time & Space Complexity**: Best, average, and worst-case derivations (including degenerate $O(N)$ skewed trees and hash collision clustering).
4. **Data Structure Recommendation**: Rigorous academic justification for Self-Balancing Trees (AVL).

Built strictly with **HTML5, CSS3, and vanilla JavaScript (ES modules)**. No backend, zero external dependencies, 100% offline-first.

---

## Features

- **Rich Student Record Nodes:** Primary key (`rollNumber`), satellite data (`name`, `course`, `marks`, `gpa`), height/balance metrics, and accessible visual badges.
- **Dynamic 2D Tree Layout:** Collision-free hierarchical layout algorithm with smooth cubic Bézier SVG connectors.
- **All Three Deletion Cases:** Step-by-step animation of Leaf Unlink (Case 1), Single Child Splice (Case 2), and In-Order Successor Swap (Case 3).
- **Sequential Skew Preset:** Visually demonstrates the $O(N)$ linked list degeneration when roll numbers arrive in increasing order.
- **AVL Self-Balancing Mode:** Live balance factor tracking ($\text{BF} \in \{-1, 0, +1\}$) with single (LL, RR) and double (LR, RL) rotations.
- **Side-by-Side Compare Workspace:** Runs concurrent operations on BST and Chained Hash Table, illustrating why BST is superior for sorted transcripts.
- **Deterministic Step Engine:** Play, pause, step forward, step backward, scrubber scrubbing, and $0.25\times$ to $4\times$ speed controls with 100% frame reversibility.
- **100% Test Coverage:** 26 automated unit tests running natively via `node --test`.

---

## Folder Structure

```
bst-visualizer/
├── index.html                     # Home page, project overview, quick-launch viva demos
├── visualizer.html                # Main single-tree interactive visualizer workspace
├── compare.html                   # Side-by-side concurrent BST vs. Hash Table comparison
├── learn.html                     # Interactive textbook: theory, proofs, viva Q&A
├── package.json                   # ES module declaration & test script
├── ARCHITECTURE.md                # Complete technical architecture specification
├── README.md                      # This project documentation and demo guide
├── css/
│   ├── tokens.css                 # Color tokens, themes, typography, and tree state tokens
│   ├── base.css                   # CSS reset, accessibility focus rings, container layouts
│   ├── components.css             # Navigation, buttons, badges, modals, toolbars
│   └── visualizer.css             # SVG tree canvas, animated Bézier connectors, pseudocode
├── js/
│   ├── core/
│   │   ├── studentRecord.js       # StudentRecord entity class (roll, name, course, marks, gpa)
│   │   ├── bstNode.js             # BSTNode definition (key, payload, left, right, parent, height)
│   │   ├── treeLayout.js          # Collision-free Reingold-Tilford 2D coordinate engine
│   │   ├── validate.js            # Input constraints and duplicate roll number detection
│   │   └── presets.js             # Curated academic presets (Skewed, Balanced, AVL, Deletion)
│   ├── algorithms/
│   │   ├── stepRecorder.js        # Immutable snapshot recorder & state deep-cloner
│   │   ├── bstOperations.js       # BST Search, Insert, 3-Case Deletion, In-Order Traversal
│   │   ├── avlOperations.js       # AVL height calculation, balance factor, LL/RR/LR/RL rotations
│   │   ├── hashTableOperations.js # Hash computation, collision chaining, bucket dump-and-sort
│   │   └── reference.js           # Verification reference using JavaScript Map
│   ├── player/
│   │   └── player.js              # Playback controller, bi-directional scrubber, speed timer
│   ├── ui/
│   │   ├── treeRenderer.js        # SVG tree & animated Bézier branch connector engine
│   │   ├── hashRenderer.js        # SVG/DOM renderer for hash table buckets and chains
│   │   ├── controls.js            # Playback buttons, scrubber bar, speed segmented control
│   │   ├── pseudocode.js          # Synchronized code highlight panel
│   │   ├── narration.js           # Screen-reader step narration announcer (aria-live)
│   │   ├── counters.js            # Live metric cards (comparisons, moves, height, rotations)
│   │   ├── inputPanel.js          # Student record entry form & action selector
│   │   ├── nav.js                 # Unified top navigation bar
│   │   ├── helpModal.js           # Keyboard shortcuts and color/badge legend modal
│   │   └── theme.js               # Dark/light theme & reduced motion manager
│   └── pages/
│       ├── visualizerPage.js      # Controller for visualizer.html
│       ├── comparePage.js         # Controller for compare.html
│       └── learnPage.js           # Controller for learn.html
└── tests/
    ├── studentRecord.test.js      # Record validation & parsing tests
    ├── bst.test.js                # BST invariant, search, insert, 3-case delete tests
    ├── avl.test.js                # Height balance and rotation invariance tests
    ├── hashTable.test.js          # Hash table collision and dump-and-sort tests
    ├── steps.test.js              # Snapshot immutability & frame reversibility tests
    └── player.test.js             # Player state transitions and timer tests
```

---

## How to Run Locally

Because the project uses modern ES modules (`import`/`export`), modern browsers enforce CORS security policies and do not allow module loading directly via double-clicking `file://` URLs.

### Option 1: Python HTTP Server (Recommended)
From the project directory:
```bash
python -m http.server 8000
```
Then open [http://localhost:8000/bst-visualizer/](http://localhost:8000/bst-visualizer/) in Chrome, Edge, or Firefox.

### Option 2: VS Code Live Server
Open the project folder in VS Code, right-click `bst-visualizer/index.html`, and select **"Open with Live Server"**.

---

## Running the Automated Test Suite

Run the full automated test suite with Node.js's built-in test runner:
```bash
cd bst-visualizer
npm test
```
Or directly from the root workspace:
```bash
node --test bst-visualizer/tests/*.test.js
```

---

## 5-Minute Viva Demonstration Script

1. **Minute 1: In-Order Traversal & Sorted Reporting**
   * Open `visualizer.html?preset=balanced`.
   * Click **Display Ascending**. Point out to the examiner that In-Order traversal ($\text{Left} \rightarrow \text{Root} \rightarrow \text{Right}$) naturally streams records in strictly increasing roll number order in $\Theta(N)$ time.
2. **Minute 2: Tricky Case 3 Deletion (Successor Swap)**
   * Select **Delete Record** for Roll Number `1050` (the root with 2 children).
   * Step through the animation: watch the blue pointer find the In-Order Successor (`1065`), copy its data to the root, and splice the leaf out.
3. **Minute 3: The Flaw of Naive BST (Skewed Tree)**
   * Switch preset to **Sequential Skew (Degenerate List)**.
   * Point out how sequential roll numbers (`1001, 1002, 1003...`) collapse the tree into an $O(N)$ linked list with height $H = N$.
   * Toggle **Mode: AVL Balanced** to show how rotations keep height bounded to $O(\log N)$.
4. **Minute 4: BST vs. Hash Table Comparison**
   * Open `compare.html`.
   * Click **Display Ascending**: show that while BST traverses in $\Theta(N)$ time, the Hash Table must dump all buckets and run an $O(N \log N)$ sorting phase.
