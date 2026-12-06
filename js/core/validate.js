/**
 * Form validation and tree integrity checks for student records.
 */

import { validateStudentRecord } from './studentRecord.js';

/**
 * Checks whether a roll number already exists in a given BST.
 * @param {import('./bstNode.js').BSTNode|null} root
 * @param {number} rollNumber
 * @returns {boolean} True if rollNumber exists.
 */
export function containsRollNumber(root, rollNumber) {
  let curr = root;
  while (curr) {
    if (curr.rollNumber === rollNumber) return true;
    if (rollNumber < curr.rollNumber) curr = curr.left;
    else curr = curr.right;
  }
  return false;
}

/**
 * Validates inputs for creating or updating a student record in a tree context.
 * @param {Object} input - { rollNumber, name, course, marks }
 * @param {import('./bstNode.js').BSTNode|null} currentTreeRoot
 * @param {boolean} [isNewInsert=true] - If true, checks for duplicate rollNumber
 * @returns {{ valid: boolean, errors: string[] }}
 */
export function validateStudentInput(input, currentTreeRoot = null, isNewInsert = true) {
  const basicVal = validateStudentRecord(input);
  const errors = [...basicVal.errors];

  if (isNewInsert && currentTreeRoot && errors.length === 0) {
    if (containsRollNumber(currentTreeRoot, input.rollNumber)) {
      errors.push(`Student with Roll Number ${input.rollNumber} already exists in the tree.`);
    }
  }

  return {
    valid: errors.length === 0,
    errors
  };
}

/**
 * Validates a range search query.
 * @param {number|string} minRoll
 * @param {number|string} maxRoll
 * @returns {{ valid: boolean, min: number, max: number, error: string|null }}
 */
export function validateRangeQuery(minRoll, maxRoll) {
  const min = Number.parseInt(minRoll, 10);
  const max = Number.parseInt(maxRoll, 10);

  if (Number.isNaN(min) || Number.isNaN(max)) {
    return { valid: false, min: 0, max: 0, error: 'Both Min and Max roll numbers must be valid integers.' };
  }
  if (min > max) {
    return { valid: false, min, max, error: 'Min roll number cannot be greater than Max roll number.' };
  }
  return { valid: true, min, max, error: null };
}
