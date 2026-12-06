import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { StudentRecord } from '../js/core/studentRecord.js';
import { avlInsertRecord } from '../js/algorithms/avlOperations.js';

function assertAVLInvariant(node) {
  if (!node) return 0;

  const leftHeight = assertAVLInvariant(node.left);
  const rightHeight = assertAVLInvariant(node.right);

  const bf = leftHeight - rightHeight;
  assert.ok(
    Math.abs(bf) <= 1,
    `AVL balance violation at node ${node.rollNumber}: BF = ${bf} (Left: ${leftHeight}, Right: ${rightHeight})`
  );

  const expectedHeight = 1 + Math.max(leftHeight, rightHeight);
  assert.equal(node.height, expectedHeight, `Height mismatch at node ${node.rollNumber}`);

  if (node.left) {
    assert.ok(node.left.rollNumber < node.rollNumber);
    assert.equal(node.left.parent, node);
  }
  if (node.right) {
    assert.ok(node.right.rollNumber > node.rollNumber);
    assert.equal(node.right.parent, node);
  }

  return expectedHeight;
}

describe('AVL Self-Balancing Tree Invariants and Rotations', () => {
  it('balances Right-Right (RR) insertion using Left Rotation', () => {
    // 1010 -> 1020 -> 1030
    let root = null;
    root = avlInsertRecord(root, new StudentRecord(1010, 'A', 'CS', 80)).newRoot;
    root = avlInsertRecord(root, new StudentRecord(1020, 'B', 'CS', 80)).newRoot;
    root = avlInsertRecord(root, new StudentRecord(1030, 'C', 'CS', 80)).newRoot;

    assertAVLInvariant(root);
    assert.equal(root.rollNumber, 1020); // 1020 became root
    assert.equal(root.left.rollNumber, 1010);
    assert.equal(root.right.rollNumber, 1030);
  });

  it('balances Left-Left (LL) insertion using Right Rotation', () => {
    // 1030 -> 1020 -> 1010
    let root = null;
    root = avlInsertRecord(root, new StudentRecord(1030, 'C', 'CS', 80)).newRoot;
    root = avlInsertRecord(root, new StudentRecord(1020, 'B', 'CS', 80)).newRoot;
    root = avlInsertRecord(root, new StudentRecord(1010, 'A', 'CS', 80)).newRoot;

    assertAVLInvariant(root);
    assert.equal(root.rollNumber, 1020); // 1020 became root
    assert.equal(root.left.rollNumber, 1010);
    assert.equal(root.right.rollNumber, 1030);
  });

  it('balances Left-Right (LR) double rotation', () => {
    // 1030 -> 1010 -> 1020
    let root = null;
    root = avlInsertRecord(root, new StudentRecord(1030, 'C', 'CS', 80)).newRoot;
    root = avlInsertRecord(root, new StudentRecord(1010, 'A', 'CS', 80)).newRoot;
    root = avlInsertRecord(root, new StudentRecord(1020, 'B', 'CS', 80)).newRoot;

    assertAVLInvariant(root);
    assert.equal(root.rollNumber, 1020);
    assert.equal(root.left.rollNumber, 1010);
    assert.equal(root.right.rollNumber, 1030);
  });

  it('balances Right-Left (RL) double rotation', () => {
    // 1010 -> 1030 -> 1020
    let root = null;
    root = avlInsertRecord(root, new StudentRecord(1010, 'A', 'CS', 80)).newRoot;
    root = avlInsertRecord(root, new StudentRecord(1030, 'C', 'CS', 80)).newRoot;
    root = avlInsertRecord(root, new StudentRecord(1020, 'B', 'CS', 80)).newRoot;

    assertAVLInvariant(root);
    assert.equal(root.rollNumber, 1020);
    assert.equal(root.left.rollNumber, 1010);
    assert.equal(root.right.rollNumber, 1030);
  });

  it('maintains logarithmic height constraint H <= 1.44 * log2(N+2) on sequential inputs', () => {
    // 15 strictly increasing sequential keys
    let root = null;
    for (let r = 1001; r <= 1015; r++) {
      root = avlInsertRecord(root, new StudentRecord(r, `Student ${r}`, 'CS101', 85)).newRoot;
      assertAVLInvariant(root);
    }

    // In a skewed tree, height would be 15. In AVL, height for 15 nodes must be 4!
    assert.ok(root.height <= 4, `AVL height ${root.height} exceeds theoretical maximum 4 for 15 nodes`);
  });
});
