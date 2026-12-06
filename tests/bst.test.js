import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { StudentRecord } from '../js/core/studentRecord.js';
import { searchRecord, insertRecord, deleteRecord, inOrderTraversal, rangeSearch } from '../js/algorithms/bstOperations.js';
import { ReferenceRegistry } from '../js/algorithms/reference.js';

function assertBSTInvariant(node) {
  if (!node) return;

  if (node.left) {
    assert.ok(
      node.left.rollNumber < node.rollNumber,
      `Invariant violation: left child ${node.left.rollNumber} >= parent ${node.rollNumber}`
    );
    assert.equal(node.left.parent, node, `Parent pointer mismatch at node ${node.left.rollNumber}`);
    assertBSTInvariant(node.left);
  }

  if (node.right) {
    assert.ok(
      node.right.rollNumber > node.rollNumber,
      `Invariant violation: right child ${node.right.rollNumber} <= parent ${node.rollNumber}`
    );
    assert.equal(node.right.parent, node, `Parent pointer mismatch at node ${node.right.rollNumber}`);
    assertBSTInvariant(node.right);
  }
}

describe('BST Algorithmic Invariants and Operations', () => {
  it('inserts nodes maintaining strict BST invariants', () => {
    const rolls = [1050, 1020, 1080, 1010, 1040, 1065, 1095];
    let root = null;

    for (const roll of rolls) {
      const rec = new StudentRecord(roll, `Student ${roll}`, 'CS101', 85);
      const res = insertRecord(root, rec);
      root = res.newRoot;
      assertBSTInvariant(root);
    }

    assert.equal(root.rollNumber, 1050);
    assert.equal(root.left.rollNumber, 1020);
    assert.equal(root.right.rollNumber, 1080);
  });

  it('searches successfully for existing nodes and returns null for missing ones', () => {
    let root = null;
    const rolls = [1050, 1020, 1080];
    for (const r of rolls) {
      root = insertRecord(root, new StudentRecord(r, `Name ${r}`, 'CS101', 80)).newRoot;
    }

    const hit = searchRecord(root, 1020);
    assert.ok(hit.foundNode !== null);
    assert.equal(hit.foundNode.rollNumber, 1020);

    const miss = searchRecord(root, 9999);
    assert.equal(miss.foundNode, null);
  });

  it('handles Case 1 deletion: Leaf node (0 children)', () => {
    let root = null;
    const rolls = [1050, 1020, 1080, 1010]; // 1010 is leaf
    for (const r of rolls) {
      root = insertRecord(root, new StudentRecord(r, `Name ${r}`, 'CS101', 80)).newRoot;
    }

    const res = deleteRecord(root, 1010);
    root = res.newRoot;
    assertBSTInvariant(root);
    assert.equal(searchRecord(root, 1010).foundNode, null);
    assert.equal(root.left.left, null);
  });

  it('handles Case 2 deletion: Node with 1 child', () => {
    let root = null;
    const rolls = [1050, 1020, 1080, 1010]; // 1020 has only left child 1010
    for (const r of rolls) {
      root = insertRecord(root, new StudentRecord(r, `Name ${r}`, 'CS101', 80)).newRoot;
    }

    const res = deleteRecord(root, 1020);
    root = res.newRoot;
    assertBSTInvariant(root);
    assert.equal(searchRecord(root, 1020).foundNode, null);
    assert.equal(root.left.rollNumber, 1010);
    assert.equal(root.left.parent, root);
  });

  it('handles Case 3 deletion: Node with 2 children (Successor Swap)', () => {
    let root = null;
    // 1050 has left 1020 and right 1080. 1080 has left child 1065.
    // In-order successor of 1050 is 1065.
    const rolls = [1050, 1020, 1080, 1010, 1040, 1065, 1095];
    for (const r of rolls) {
      root = insertRecord(root, new StudentRecord(r, `Name ${r}`, 'CS101', 80)).newRoot;
    }

    const res = deleteRecord(root, 1050); // Delete root!
    root = res.newRoot;
    assertBSTInvariant(root);
    assert.equal(searchRecord(root, 1050).foundNode, null);
    assert.equal(root.rollNumber, 1065); // Root became in-order successor!
    assert.equal(root.right.left, null); // Old 1065 was unlinked
  });

  it('inOrderTraversal strictly produces monotonically ascending roll numbers', () => {
    let root = null;
    const rolls = [1050, 1020, 1080, 1010, 1040, 1065, 1095];
    for (const r of rolls) {
      root = insertRecord(root, new StudentRecord(r, `Name ${r}`, 'CS101', 80)).newRoot;
    }

    const { sortedRecords } = inOrderTraversal(root);
    assert.equal(sortedRecords.length, 7);
    const sortedRolls = sortedRecords.map(r => r.rollNumber);
    assert.deepEqual(sortedRolls, [1010, 1020, 1040, 1050, 1065, 1080, 1095]);
  });

  it('rangeSearch returns only students within [min, max] range', () => {
    let root = null;
    const rolls = [1010, 1020, 1030, 1040, 1050, 1060, 1070];
    for (const r of rolls) {
      root = insertRecord(root, new StudentRecord(r, `Name ${r}`, 'CS101', 80)).newRoot;
    }

    const { recordsInRange } = rangeSearch(root, 1025, 1055);
    const inRangeRolls = recordsInRange.map(r => r.rollNumber).sort((a, b) => a - b);
    assert.deepEqual(inRangeRolls, [1030, 1040, 1050]);
  });

  it('property test: 50 random operations maintain parity with ReferenceRegistry', () => {
    const ref = new ReferenceRegistry();
    let root = null;

    for (let i = 0; i < 50; i++) {
      const roll = 1000 + Math.floor(Math.random() * 200);
      const op = Math.random() < 0.65 ? 'insert' : 'delete';

      if (op === 'insert') {
        const record = new StudentRecord(roll, `Student ${roll}`, 'CS101', 85);
        ref.insert(record);
        root = insertRecord(root, record).newRoot;
      } else {
        ref.delete(roll);
        root = deleteRecord(root, roll).newRoot;
      }

      assertBSTInvariant(root);
    }

    const bstSorted = root ? inOrderTraversal(root).sortedRecords.map(r => r.rollNumber) : [];
    const refSorted = ref.getSortedAscending().map(r => r.rollNumber);
    assert.deepEqual(bstSorted, refSorted);
  });
});
