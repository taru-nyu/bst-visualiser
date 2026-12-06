import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { StudentRecord } from '../js/core/studentRecord.js';
import { ChainedHashTable } from '../js/algorithms/hashTableOperations.js';

describe('Chained Hash Table and Dump-and-Sort Verification', () => {
  it('hashes keys using modulo bucket indexing', () => {
    const table = new ChainedHashTable(7);
    assert.equal(table.hash(1050), 1050 % 7); // 0
    assert.equal(table.hash(1021), 1021 % 7); // 6
    assert.equal(table.hash(1028), 1028 % 7); // 6 (collision with 1021)
  });

  it('inserts records and chains collisions', () => {
    const table = new ChainedHashTable(7);
    const r1 = new StudentRecord(1021, 'Alice', 'CS101', 88); // 1021 % 7 = 6
    const r2 = new StudentRecord(1028, 'Bob', 'CS101', 92);   // 1028 % 7 = 6 (collision)

    table.insert(r1);
    table.insert(r2);

    assert.equal(table.size, 2);
    assert.equal(table.buckets[6].length, 2);
    assert.equal(table.buckets[6][0].rollNumber, 1021);
    assert.equal(table.buckets[6][1].rollNumber, 1028);
  });

  it('searches and finds records in collision chains', () => {
    const table = new ChainedHashTable(7);
    table.insert(new StudentRecord(1021, 'Alice', 'CS101', 88));
    table.insert(new StudentRecord(1028, 'Bob', 'CS101', 92));

    const hit = table.search(1028);
    assert.ok(hit.foundRecord !== null);
    assert.equal(hit.foundRecord.name, 'Bob');

    const miss = table.search(1035);
    assert.equal(miss.foundRecord, null);
  });

  it('deletes records from collision chains correctly', () => {
    const table = new ChainedHashTable(7);
    table.insert(new StudentRecord(1021, 'Alice', 'CS101', 88));
    table.insert(new StudentRecord(1028, 'Bob', 'CS101', 92));

    const res = table.delete(1021);
    assert.equal(res.deleted, true);
    assert.equal(table.size, 1);
    assert.equal(table.buckets[6].length, 1);
    assert.equal(table.buckets[6][0].rollNumber, 1028);
  });

  it('dumpAndSort gathers scrambled bucket keys and sorts them ascending', () => {
    const table = new ChainedHashTable(5);
    const rolls = [1050, 1020, 1080, 1010, 1040, 1065, 1095];
    for (const r of rolls) {
      table.insert(new StudentRecord(r, `Student ${r}`, 'CS101', 85));
    }

    const { sortedRecords } = table.dumpAndSort();
    assert.equal(sortedRecords.length, 7);
    const sortedRolls = sortedRecords.map(r => r.rollNumber);
    assert.deepEqual(sortedRolls, [1010, 1020, 1040, 1050, 1065, 1080, 1095]);
  });
});
