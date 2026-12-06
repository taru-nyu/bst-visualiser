/**
 * Immutable Step Snapshot Recorder for University Student Record System Visualizer.
 * Creates immutable deep-copied state records for deterministic time-travel scrubbing.
 */

import { cloneTree, flattenTree } from '../core/bstNode.js';
import { calculateTreeLayout } from '../core/treeLayout.js';

export class StepRecorder {
  constructor() {
    this.steps = [];
    this.counters = {
      comparisons: 0,
      pointerMoves: 0,
      rotations: 0,
      nodesCreated: 0,
      nodesDeleted: 0,
      hashComputations: 0,
      hashCollisions: 0
    };
  }

  /**
   * Records an immutable snapshot of the current state.
   * @param {Object} params
   * @param {string} params.action - Action identifier from taxonomy
   * @param {string} params.phase - Operational phase ('search'|'insert'|'delete'|'rotate'|'traverse'|'hash')
   * @param {number} params.line - Pseudocode line to highlight
   * @param {string} params.narration - Human-readable step explanation
   * @param {import('../core/bstNode.js').BSTNode|null} [params.root=null] - Current tree root
   * @param {Object} [params.pointers={}] - Active pointer markers { current, compare, successor, parent }
   * @param {Array} [params.inOrderList=[]] - Accumulated in-order records
   * @param {Array} [params.hashTable=null] - Hash table bucket snapshot if applicable
   * @param {Object} [params.counterDeltas={}] - Increments to apply before recording
   */
  record({
    action,
    phase = 'general',
    line = 1,
    narration = '',
    root = null,
    pointers = {},
    inOrderList = [],
    hashTable = null,
    counterDeltas = {}
  }) {
    // Apply counter deltas
    for (const [key, val] of Object.entries(counterDeltas)) {
      if (this.counters[key] !== undefined) {
        this.counters[key] += val;
      }
    }

    // Deep clone tree so later mutations never affect this step
    const clonedRoot = cloneTree(root);
    let layout = null;
    let serializedNodes = [];

    if (clonedRoot) {
      layout = calculateTreeLayout(clonedRoot);
      const flat = flattenTree(clonedRoot);
      serializedNodes = flat.map(node => ({
        id: node.id,
        rollNumber: node.rollNumber,
        record: node.record.clone(),
        leftId: node.left ? node.left.id : null,
        rightId: node.right ? node.right.id : null,
        parentId: node.parent ? node.parent.id : null,
        height: node.height,
        balanceFactor: node.balanceFactor,
        state: node.state,
        x: node.x,
        y: node.y
      }));
    }

    // Serialize hash table if provided
    let serializedHash = null;
    if (hashTable) {
      serializedHash = hashTable.map((bucket, bucketIdx) => ({
        index: bucketIdx,
        chain: bucket.map(item => ({
          rollNumber: item.rollNumber,
          record: item.record.clone(),
          state: item.state || 'normal'
        }))
      }));
    }

    const step = {
      id: this.steps.length,
      action,
      phase,
      line,
      narration,
      tree: {
        rootId: clonedRoot ? clonedRoot.id : null,
        nodes: serializedNodes,
        layout: layout ? {
          width: layout.treeWidth,
          height: layout.treeHeight,
          viewBox: layout.viewBox
        } : null
      },
      pointers: { ...pointers },
      counters: { ...this.counters },
      inOrderList: inOrderList.map(r => (typeof r.clone === 'function' ? r.clone() : { ...r })),
      hashTable: serializedHash
    };

    this.steps.push(step);
    return step;
  }

  /**
   * Returns all recorded steps.
   * @returns {Array<Object>}
   */
  getSteps() {
    return this.steps;
  }

  /**
   * Returns the total step count.
   * @returns {number}
   */
  get count() {
    return this.steps.length;
  }

  /**
   * Resets recorder state and counters.
   */
  reset() {
    this.steps = [];
    this.counters = {
      comparisons: 0,
      pointerMoves: 0,
      rotations: 0,
      nodesCreated: 0,
      nodesDeleted: 0,
      hashComputations: 0,
      hashCollisions: 0
    };
  }
}
