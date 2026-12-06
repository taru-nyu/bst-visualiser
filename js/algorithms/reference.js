/**
 * Reference Registry Implementation using standard JavaScript Map.
 * Provides independent ground-truth verification for BST & Hash Table operations.
 */

export class ReferenceRegistry {
  constructor() {
    this.map = new Map();
  }

  insert(record) {
    this.map.set(record.rollNumber, record.clone());
  }

  get(rollNumber) {
    const r = this.map.get(rollNumber);
    return r ? r.clone() : null;
  }

  delete(rollNumber) {
    return this.map.delete(rollNumber);
  }

  has(rollNumber) {
    return this.map.has(rollNumber);
  }

  getSortedAscending() {
    return Array.from(this.map.values()).sort((a, b) => a.rollNumber - b.rollNumber);
  }

  getRange(minRoll, maxRoll) {
    return this.getSortedAscending().filter(r => r.rollNumber >= minRoll && r.rollNumber <= maxRoll);
  }

  get size() {
    return this.map.size;
  }

  clear() {
    this.map.clear();
  }
}
