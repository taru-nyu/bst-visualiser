/**
 * Academic Presets and Random Generator for University Student Record Management System.
 * Tailored for exams, viva demonstrations, and boundary condition testing.
 */

import { StudentRecord } from './studentRecord.js';

export const PRESETS = {
  balanced: {
    id: 'balanced',
    name: 'Standard Balanced Class (7 Students)',
    description: 'Perfect height-3 balanced tree. Demonstrates ideal O(log N) operations and smooth in-order traversal.',
    records: [
      new StudentRecord(1050, 'Carol Davis', 'CS101', 92),
      new StudentRecord(1020, 'Bob Martin', 'EE201', 85),
      new StudentRecord(1080, 'Dave Wilson', 'CS101', 96),
      new StudentRecord(1010, 'Alice Smith', 'MATH102', 88),
      new StudentRecord(1040, 'Eve Brown', 'PHY105', 79),
      new StudentRecord(1065, 'Frank Miller', 'CS101', 91),
      new StudentRecord(1095, 'Grace Taylor', 'EE201', 84)
    ]
  },

  skewed: {
    id: 'skewed',
    name: 'Sequential Skew (Degenerate List)',
    description: 'Worst-case sequential roll numbers. Demonstrates standard BST collapsing into an O(N) linked list.',
    records: [
      new StudentRecord(1001, 'Student 1', 'CS101', 75),
      new StudentRecord(1002, 'Student 2', 'CS101', 82),
      new StudentRecord(1003, 'Student 3', 'EE201', 89),
      new StudentRecord(1004, 'Student 4', 'MATH102', 91),
      new StudentRecord(1005, 'Student 5', 'PHY105', 68),
      new StudentRecord(1006, 'Student 6', 'CS101', 94)
    ]
  },

  twoChildDelete: {
    id: 'twoChildDelete',
    name: 'Two-Child Deletion Target (Case 3)',
    description: 'Constructs root 1050 and internal node 1030 with full subtrees, perfect for demonstrating in-order successor swap.',
    records: [
      new StudentRecord(1050, 'Carol (Root)', 'CS101', 92),
      new StudentRecord(1030, 'Bob (Internal)', 'EE201', 85),
      new StudentRecord(1080, 'Dave', 'CS101', 96),
      new StudentRecord(1020, 'Alice', 'MATH102', 88),
      new StudentRecord(1040, 'Eve', 'PHY105', 79),
      new StudentRecord(1035, 'Dan', 'CS101', 81),
      new StudentRecord(1070, 'Frank', 'EE201', 90),
      new StudentRecord(1090, 'Grace', 'PHY105', 87),
      new StudentRecord(1065, 'Helen', 'MATH102', 93)
    ]
  },

  avlDoubleRotation: {
    id: 'avlDoubleRotation',
    name: 'AVL Double Rotation Trigger (LR / RL)',
    description: 'Keys ordered to trigger an AVL balance violation (|BF| = 2) requiring Left-Right double rotation.',
    records: [
      new StudentRecord(1050, 'Root Alpha', 'CS101', 80),
      new StudentRecord(1020, 'Left Beta', 'CS101', 85),
      new StudentRecord(1035, 'Pivot Gamma', 'CS101', 90) // Triggers LR at 1050
    ]
  },

  hashCollision: {
    id: 'hashCollision',
    name: 'Collision Nightmare (Multiples of 7)',
    description: 'All roll numbers hash to Slot [B0] (remainder 0 mod 7), showing O(N) hash worst-case chaining.',
    records: [
      new StudentRecord(1001, 'Aarav Patel', 'CS101', 86),
      new StudentRecord(1008, 'Diya Nair', 'EE201', 91),
      new StudentRecord(1015, 'Kabir Verma', 'CS101', 78),
      new StudentRecord(1022, 'Priya Iyer', 'MATH102', 94),
      new StudentRecord(1029, 'Rohan Mehta', 'PHY105', 82)
    ]
  }
};

const FIRST_NAMES = ['Aarav', 'Ananya', 'Rohan', 'Priya', 'Vikram', 'Sneha', 'Kabir', 'Aditi', 'Rahul', 'Neha', 'Karan', 'Pooja', 'Arjun', 'Diya', 'Amit'];
const LAST_NAMES = ['Sharma', 'Patel', 'Verma', 'Gupta', 'Singh', 'Reddy', 'Mehta', 'Nair', 'Iyer', 'Kumar', 'Joshi', 'Chopra'];
const COURSES = ['CS101', 'EE201', 'MATH102', 'PHY105', 'CHEM101', 'AI202'];

/**
 * Generates an array of randomized unique student records.
 * @param {number} [count=7] - Number of student records (3 to 15)
 * @returns {StudentRecord[]}
 */
export function generateRandomRoster(count = 7) {
  const n = Math.max(3, Math.min(15, count));
  const usedRolls = new Set();
  const records = [];

  while (records.length < n) {
    // Generate distinct roll numbers between 1010 and 1099
    const roll = 1000 + Math.floor(Math.random() * 90) + 10;
    if (usedRolls.has(roll)) continue;
    usedRolls.add(roll);

    const fName = FIRST_NAMES[Math.floor(Math.random() * FIRST_NAMES.length)];
    const lName = LAST_NAMES[Math.floor(Math.random() * LAST_NAMES.length)];
    const course = COURSES[Math.floor(Math.random() * COURSES.length)];
    const marks = Math.floor(Math.random() * 41) + 60; // 60 to 100

    records.push(new StudentRecord(roll, `${fName} ${lName}`, course, marks));
  }

  return records;
}
