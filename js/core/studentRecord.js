/**
 * StudentRecord entity class and validation helpers.
 * Represents a single university student registry record.
 */

export class StudentRecord {
  /**
   * @param {number|string} rollNumber - Unique integer key (1-9999).
   * @param {string} name - Student name (2-24 characters).
   * @param {string} course - Course code (e.g., CS101, EE201).
   * @param {number|string} marks - Numerical marks (0.0 - 100.0).
   */
  constructor(rollNumber, name, course, marks) {
    this.rollNumber = Number.parseInt(rollNumber, 10);
    this.name = String(name || '').trim();
    this.course = String(course || '').trim().toUpperCase();
    this.marks = Number.parseFloat(marks);
  }

  /**
   * Calculates Grade Point Average on a 4.0 scale based on marks.
   * @returns {number} GPA rounded to 2 decimal places.
   */
  get gpa() {
    if (Number.isNaN(this.marks)) return 0.0;
    const raw = (this.marks / 100) * 4.0;
    return Math.min(4.0, Math.max(0.0, Number.parseFloat(raw.toFixed(2))));
  }

  /**
   * Returns a letter grade based on marks.
   * @returns {string} Letter grade (A, B, C, D, F).
   */
  get grade() {
    if (this.marks >= 90) return 'A+';
    if (this.marks >= 80) return 'A';
    if (this.marks >= 70) return 'B';
    if (this.marks >= 60) return 'C';
    if (this.marks >= 50) return 'D';
    return 'F';
  }

  /**
   * Returns a deep clone of this student record.
   * @returns {StudentRecord}
   */
  clone() {
    return new StudentRecord(this.rollNumber, this.name, this.course, this.marks);
  }

  /**
   * Formats student record as a clean summary string.
   * @returns {string}
   */
  toString() {
    return `[${this.rollNumber}] ${this.name} (${this.course}) - ${this.marks}% [GPA: ${this.gpa}]`;
  }
}

/**
 * Validates a single student record.
 * @param {StudentRecord|Object} record
 * @returns {{ valid: boolean, errors: string[] }}
 */
export function validateStudentRecord(record) {
  const errors = [];

  if (record.rollNumber === undefined || record.rollNumber === null || Number.isNaN(record.rollNumber)) {
    errors.push('Roll number is required.');
  } else if (!Number.isInteger(record.rollNumber) || record.rollNumber < 1 || record.rollNumber > 9999) {
    errors.push('Roll number must be an integer between 1 and 9999.');
  }

  if (!record.name || typeof record.name !== 'string' || record.name.trim().length < 2) {
    errors.push('Name must be at least 2 characters.');
  } else if (record.name.trim().length > 24) {
    errors.push('Name cannot exceed 24 characters.');
  }

  if (!record.course || typeof record.course !== 'string' || record.course.trim().length < 2) {
    errors.push('Course code is required (e.g. CS101).');
  } else if (record.course.trim().length > 10) {
    errors.push('Course code cannot exceed 10 characters.');
  }

  if (record.marks === undefined || record.marks === null || Number.isNaN(record.marks)) {
    errors.push('Marks are required.');
  } else if (record.marks < 0 || record.marks > 100) {
    errors.push('Marks must be between 0.0 and 100.0.');
  }

  return {
    valid: errors.length === 0,
    errors
  };
}

/**
 * Parses a comma-separated or tab-separated string into a StudentRecord.
 * Format: "rollNumber, name, course, marks"
 * @param {string} text
 * @returns {{ record: StudentRecord|null, error: string|null }}
 */
export function parseStudentRecord(text) {
  if (!text || typeof text !== 'string') {
    return { record: null, error: 'Empty record string.' };
  }

  const parts = text.split(/[,|\t]/).map(p => p.trim());
  if (parts.length < 4) {
    return { record: null, error: 'Expected format: RollNumber, Name, Course, Marks' };
  }

  const [rollStr, name, course, marksStr] = parts;
  const roll = Number.parseInt(rollStr, 10);
  const marks = Number.parseFloat(marksStr);

  const record = new StudentRecord(roll, name, course, marks);
  const val = validateStudentRecord(record);
  if (!val.valid) {
    return { record: null, error: val.errors.join(' ') };
  }

  return { record, error: null };
}
