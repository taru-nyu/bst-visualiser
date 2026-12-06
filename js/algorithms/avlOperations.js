/**
 * Self-Balancing AVL Tree Operations with Human Teacher Narration.
 * Enforces Height-Balance Invariant: |BalanceFactor| <= 1.
 * Explains rotations simply as leveling out a leaning tree.
 */

import { BSTNode } from '../core/bstNode.js';
import { StepRecorder } from './stepRecorder.js';

function getHeight(node) {
  return node ? node.height : 0;
}

function getBalanceFactor(node) {
  return node ? getHeight(node.left) - getHeight(node.right) : 0;
}

function updateNodeHeight(node) {
  if (node) {
    node.height = 1 + Math.max(getHeight(node.left), getHeight(node.right));
  }
}

function rotateRight(y, recorder, root) {
  const x = y.left;
  const T2 = x ? x.right : null;

  y.state = 'rotate';
  if (x) x.state = 'rotate';

  recorder.record({
    action: 'ROTATE_RIGHT',
    phase: 'rotate',
    line: 14,
    narration: `The tree is leaning too far to the LEFT at [${y.rollNumber}]. Executing a Right Rotation: [${x.rollNumber}] rises as the new leader, bringing the branches back into balance!`,
    root,
    pointers: { current: y.id, pivot: x ? x.id : null },
    counterDeltas: { rotations: 1 }
  });

  if (x) {
    x.right = y;
    x.parent = y.parent;
  }
  y.parent = x;
  y.left = T2;
  if (T2) T2.parent = y;

  updateNodeHeight(y);
  if (x) updateNodeHeight(x);

  y.state = 'normal';
  if (x) x.state = 'normal';

  return x;
}

function rotateLeft(x, recorder, root) {
  const y = x.right;
  const T2 = y ? y.left : null;

  x.state = 'rotate';
  if (y) y.state = 'rotate';

  recorder.record({
    action: 'ROTATE_LEFT',
    phase: 'rotate',
    line: 15,
    narration: `The tree is leaning too far to the RIGHT at [${x.rollNumber}]. Executing a Left Rotation: [${y.rollNumber}] rises as the new leader, leveling the tree back out!`,
    root,
    pointers: { current: x.id, pivot: y ? y.id : null },
    counterDeltas: { rotations: 1 }
  });

  if (y) {
    y.left = x;
    y.parent = x.parent;
  }
  x.parent = y;
  x.right = T2;
  if (T2) T2.parent = x;

  updateNodeHeight(x);
  if (y) updateNodeHeight(y);

  x.state = 'normal';
  if (y) y.state = 'normal';

  return y;
}

export function avlInsertRecord(root, newRecord, recorder = new StepRecorder()) {
  recorder.record({
    action: 'INIT',
    phase: 'insert',
    line: 1,
    narration: `Enrolling new student [${newRecord.rollNumber}: ${newRecord.name}] in Self-Balancing AVL mode.`,
    root
  });

  let overallRoot = root;

  function insert(node) {
    if (!node) {
      const leaf = new BSTNode(newRecord);
      leaf.state = 'match';
      recorder.record({
        action: 'INSERT_LEAF',
        phase: 'insert',
        line: 2,
        narration: `Seated new student [${newRecord.rollNumber}: ${newRecord.name}]. Now checking if any branches are leaning too far.`,
        root: overallRoot || leaf,
        pointers: { current: leaf.id },
        counterDeltas: { nodesCreated: 1 }
      });
      leaf.state = 'normal';
      return leaf;
    }

    node.state = 'compare';
    recorder.record({
      action: 'COMPARE_NODE',
      phase: 'insert',
      line: 3,
      narration: `Comparing new Roll ${newRecord.rollNumber} with [${node.rollNumber}].`,
      root: overallRoot,
      pointers: { current: node.id },
      counterDeltas: { comparisons: 1, pointerMoves: 1 }
    });
    node.state = 'normal';

    if (newRecord.rollNumber < node.rollNumber) {
      const child = insert(node.left);
      node.left = child;
      if (child) child.parent = node;
    } else if (newRecord.rollNumber > node.rollNumber) {
      const child = insert(node.right);
      node.right = child;
      if (child) child.parent = node;
    } else {
      node.record = newRecord.clone();
      node.state = 'match';
      recorder.record({
        action: 'FOUND_NODE',
        phase: 'insert',
        line: 5,
        narration: `Roll ${newRecord.rollNumber} already enrolled. Updated grades in place.`,
        root: overallRoot,
        pointers: { current: node.id }
      });
      node.state = 'normal';
      return node;
    }

    updateNodeHeight(node);
    const bf = getBalanceFactor(node);

    // Left-Left (LL) Case
    if (bf > 1 && newRecord.rollNumber < (node.left ? node.left.rollNumber : 0)) {
      recorder.record({
        action: 'COMPARE_NODE',
        phase: 'rotate',
        line: 8,
        narration: `Left side has 2 more levels than right side at [${node.rollNumber}]. Performing Right Rotation to restore balance.`,
        root: overallRoot,
        pointers: { current: node.id }
      });
      return rotateRight(node, recorder, overallRoot);
    }

    // Right-Right (RR) Case
    if (bf < -1 && newRecord.rollNumber > (node.right ? node.right.rollNumber : 0)) {
      recorder.record({
        action: 'COMPARE_NODE',
        phase: 'rotate',
        line: 9,
        narration: `Right side has 2 more levels than left side at [${node.rollNumber}]. Performing Left Rotation to restore balance.`,
        root: overallRoot,
        pointers: { current: node.id }
      });
      return rotateLeft(node, recorder, overallRoot);
    }

    // Left-Right (LR) Case
    if (bf > 1 && newRecord.rollNumber > (node.left ? node.left.rollNumber : 0)) {
      recorder.record({
        action: 'COMPARE_NODE',
        phase: 'rotate',
        line: 10,
        narration: `Zig-zag bend detected on left branch of [${node.rollNumber}]. First rotating child left, then rotating root right.`,
        root: overallRoot,
        pointers: { current: node.id }
      });
      node.left = rotateLeft(node.left, recorder, overallRoot);
      if (node.left) node.left.parent = node;
      return rotateRight(node, recorder, overallRoot);
    }

    // Right-Left (RL) Case
    if (bf < -1 && newRecord.rollNumber < (node.right ? node.right.rollNumber : 0)) {
      recorder.record({
        action: 'COMPARE_NODE',
        phase: 'rotate',
        line: 11,
        narration: `Zig-zag bend detected on right branch of [${node.rollNumber}]. First rotating child right, then rotating root left.`,
        root: overallRoot,
        pointers: { current: node.id }
      });
      node.right = rotateRight(node.right, recorder, overallRoot);
      if (node.right) node.right.parent = node;
      return rotateLeft(node, recorder, overallRoot);
    }

    return node;
  }

  overallRoot = insert(root);

  recorder.record({
    action: 'DONE',
    phase: 'insert',
    line: 12,
    narration: `AVL enrollment finished! The tree is guaranteed to stay short and bushy (Height: ${overallRoot ? overallRoot.height : 0}), even if students arrive in sequential order!`,
    root: overallRoot
  });

  return { newRoot: overallRoot, steps: recorder.getSteps() };
}
