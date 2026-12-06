import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { StudentRecord } from '../js/core/studentRecord.js';
import { insertRecord, deleteRecord } from '../js/algorithms/bstOperations.js';

describe('Step Snapshot Recorder and Frame Immutability', () => {
  it('records INIT as first step and DONE as final step', () => {
    const rec = new StudentRecord(1050, 'Alice', 'CS101', 90);
    const { steps } = insertRecord(null, rec);

    assert.ok(steps.length >= 2);
    assert.equal(steps[0].action, 'INIT');
    assert.equal(steps[steps.length - 1].action, 'DONE');
  });

  it('guarantees deep snapshot immutability across mutations', () => {
    let root = null;
    const r1 = new StudentRecord(1050, 'Alice', 'CS101', 90);
    const r2 = new StudentRecord(1020, 'Bob', 'CS101', 85);

    const res1 = insertRecord(root, r1);
    root = res1.newRoot;
    const initialStep0 = res1.steps[0];
    const initialStep1 = res1.steps[1];

    // Mutate root directly
    root.rollNumber = 9999;
    root.record.name = 'Hacked';

    // Verify step snapshot was unaffected
    assert.equal(initialStep1.tree.nodes[0].rollNumber, 1050);
    assert.equal(initialStep1.tree.nodes[0].record.name, 'Alice');

    // Perform another operation
    const res2 = insertRecord(root, r2);
    // res1 snapshots remain untouched
    assert.equal(initialStep1.tree.nodes.length, 1);
  });

  it('counters never decrease monotonically', () => {
    let root = null;
    const rolls = [1050, 1020, 1080, 1010];
    for (const r of rolls) {
      const res = insertRecord(root, new StudentRecord(r, `Name ${r}`, 'CS101', 80));
      root = res.newRoot;
      const steps = res.steps;

      for (let i = 1; i < steps.length; i++) {
        assert.ok(steps[i].counters.comparisons >= steps[i - 1].counters.comparisons);
        assert.ok(steps[i].counters.pointerMoves >= steps[i - 1].counters.pointerMoves);
      }
    }
  });
});
