/**
 * Chained Hash Table Operations with Human Teacher Narration.
 * Demonstrates bucket hashing, collision resolution, and the fundamental
 * O(N log N) sorting requirement for displaying records in ascending order.
 */

import { StepRecorder } from './stepRecorder.js';

export class ChainedHashTable {
  /**
   * @param {number} [bucketCount=7] - Number of primary hash buckets.
   */
  constructor(bucketCount = 7) {
    this.bucketCount = bucketCount;
    this.buckets = Array.from({ length: bucketCount }, () => []);
  }

  hash(rollNumber) {
    return Math.abs(rollNumber) % this.bucketCount;
  }

  insert(record, recorder = new StepRecorder()) {
    const bucketIdx = this.hash(record.rollNumber);
    const bucket = this.buckets[bucketIdx];

    recorder.record({
      action: 'HASH_COMPUTE',
      phase: 'hash',
      line: 1,
      narration: `Assigning mailbox: Roll ${record.rollNumber} % ${this.bucketCount} = Mailbox Slot ${bucketIdx}.`,
      hashTable: this.buckets,
      counterDeltas: { hashComputations: 1 }
    });

    const existingIndex = bucket.findIndex(item => item.rollNumber === record.rollNumber);
    if (existingIndex !== -1) {
      bucket[existingIndex].record = record.clone();
      recorder.record({
        action: 'FOUND_NODE',
        phase: 'hash',
        line: 3,
        narration: `Student with Roll ${record.rollNumber} is already in Slot ${bucketIdx}. Updated grades in place.`,
        hashTable: this.buckets
      });
    } else {
      const isCollision = bucket.length > 0;
      bucket.push({
        rollNumber: record.rollNumber,
        record: record.clone(),
        state: 'match'
      });

      recorder.record({
        action: isCollision ? 'HASH_COLLISION' : 'INSERT_LEAF',
        phase: 'hash',
        line: 4,
        narration: isCollision
          ? `Slot ${bucketIdx} already has a student! Chaining [${record.rollNumber}: ${record.name}] right behind them.`
          : `Placed [${record.rollNumber}: ${record.name}] into empty Slot ${bucketIdx}.`,
        hashTable: this.buckets,
        counterDeltas: isCollision ? { hashCollisions: 1, nodesCreated: 1 } : { nodesCreated: 1 }
      });

      bucket[bucket.length - 1].state = 'normal';
    }

    recorder.record({
      action: 'DONE',
      phase: 'hash',
      line: 5,
      narration: `Hash table insertion complete. Notice how students are scattered based on math, not their roll order!`,
      hashTable: this.buckets
    });

    return recorder.getSteps();
  }

  search(rollNumber, recorder = new StepRecorder()) {
    const bucketIdx = this.hash(rollNumber);
    const bucket = this.buckets[bucketIdx];

    recorder.record({
      action: 'HASH_COMPUTE',
      phase: 'hash',
      line: 1,
      narration: `Instant Mailbox Jump: Roll ${rollNumber} % ${this.bucketCount} points straight to Slot ${bucketIdx}!`,
      hashTable: this.buckets,
      counterDeltas: { hashComputations: 1 }
    });

    for (let i = 0; i < bucket.length; i++) {
      bucket[i].state = 'compare';
      recorder.record({
        action: 'COMPARE_NODE',
        phase: 'hash',
        line: 3,
        narration: `Checking Slot ${bucketIdx} at position ${i + 1}: is it Roll ${rollNumber}? Found [${bucket[i].rollNumber}].`,
        hashTable: this.buckets,
        counterDeltas: { comparisons: 1, pointerMoves: 1 }
      });

      if (bucket[i].rollNumber === rollNumber) {
        bucket[i].state = 'match';
        recorder.record({
          action: 'FOUND_NODE',
          phase: 'hash',
          line: 4,
          narration: `Found in Slot ${bucketIdx}! [Roll ${bucket[i].rollNumber}] ${bucket[i].record.name}.`,
          hashTable: this.buckets
        });
        bucket[i].state = 'normal';
        return { foundRecord: bucket[i].record, steps: recorder.getSteps() };
      }
      bucket[i].state = 'normal';
    }

    recorder.record({
      action: 'SEARCH_MISS',
      phase: 'hash',
      line: 5,
      narration: `Slot ${bucketIdx} did not contain Roll ${rollNumber}. Student is not enrolled.`,
      hashTable: this.buckets
    });

    return { foundRecord: null, steps: recorder.getSteps() };
  }

  delete(rollNumber, recorder = new StepRecorder()) {
    const bucketIdx = this.hash(rollNumber);
    const bucket = this.buckets[bucketIdx];

    recorder.record({
      action: 'HASH_COMPUTE',
      phase: 'hash',
      line: 1,
      narration: `Targeting Roll ${rollNumber} directly in Slot ${bucketIdx}.`,
      hashTable: this.buckets,
      counterDeltas: { hashComputations: 1 }
    });

    const idx = bucket.findIndex(item => item.rollNumber === rollNumber);
    if (idx === -1) {
      recorder.record({
        action: 'SEARCH_MISS',
        phase: 'hash',
        line: 2,
        narration: `Roll ${rollNumber} does not exist in Slot ${bucketIdx}. Deletion cancelled.`,
        hashTable: this.buckets
      });
      return { deleted: false, steps: recorder.getSteps() };
    }

    bucket[idx].state = 'target';
    recorder.record({
      action: 'DELETE_CASE_1_LEAF',
      phase: 'hash',
      line: 3,
      narration: `Found student [${rollNumber}: ${bucket[idx].record.name}] in Slot ${bucketIdx}. Unlinking from slot chain.`,
      hashTable: this.buckets
    });

    bucket.splice(idx, 1);

    recorder.record({
      action: 'DONE',
      phase: 'hash',
      line: 4,
      narration: `Removed Roll ${rollNumber}. Slot ${bucketIdx} now has ${bucket.length} student(s).`,
      hashTable: this.buckets,
      counterDeltas: { nodesDeleted: 1 }
    });

    return { deleted: true, steps: recorder.getSteps() };
  }

  dumpAndSort(recorder = new StepRecorder()) {
    recorder.record({
      action: 'INIT',
      phase: 'hash',
      line: 1,
      narration: `The Dean requests an ascending graduation roll! But hash tables scatter students across random mailboxes.`,
      hashTable: this.buckets
    });

    const dumpedRecords = [];
    for (let i = 0; i < this.buckets.length; i++) {
      for (const item of this.buckets[i]) {
        dumpedRecords.push(item.record.clone());
      }
    }

    recorder.record({
      action: 'COMPARE_NODE',
      phase: 'hash',
      line: 2,
      narration: `Step 1: Dump all ${dumpedRecords.length} students onto the floor. Notice the order is completely scrambled: [${dumpedRecords.map(r => r.rollNumber).join(', ')}].`,
      hashTable: this.buckets,
      inOrderList: dumpedRecords
    });

    const sortedRecords = [...dumpedRecords].sort((a, b) => a.rollNumber - b.rollNumber);

    recorder.record({
      action: 'DONE',
      phase: 'hash',
      line: 3,
      narration: `Step 2: Run a full O(N log N) sorting algorithm from scratch. Done! Final sorted roll: [${sortedRecords.map(r => r.rollNumber).join(', ')}].`,
      hashTable: this.buckets,
      inOrderList: sortedRecords
    });

    return { sortedRecords, steps: recorder.getSteps() };
  }

  get size() {
    return this.buckets.reduce((acc, bucket) => acc + bucket.length, 0);
  }

  clone() {
    const copy = new ChainedHashTable(this.bucketCount);
    copy.buckets = this.buckets.map(b => b.map(item => ({
      rollNumber: item.rollNumber,
      record: item.record.clone(),
      state: 'normal'
    })));
    return copy;
  }
}
