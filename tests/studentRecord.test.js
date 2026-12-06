import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { StudentRecord, validateStudentRecord, parseStudentRecord } from '../js/core/studentRecord.js';

describe('StudentRecord Entity and Validation', () => {
  it('instantiates valid student record with calculated GPA and letter grade', () => {
    const s = new StudentRecord(1050, 'Carol Davis', 'CS101', 92);
    assert.equal(s.rollNumber, 1050);
    assert.equal(s.name, 'Carol Davis');
    assert.equal(s.course, 'CS101');
    assert.equal(s.marks, 92);
    assert.equal(s.gpa, 3.68);
    assert.equal(s.grade, 'A+');
  });

  it('calculates correct letter grades across grade boundaries', () => {
    assert.equal(new StudentRecord(1, 'A', 'CS', 95).grade, 'A+');
    assert.equal(new StudentRecord(2, 'B', 'CS', 85).grade, 'A');
    assert.equal(new StudentRecord(3, 'C', 'CS', 75).grade, 'B');
    assert.equal(new StudentRecord(4, 'D', 'CS', 65).grade, 'C');
    assert.equal(new StudentRecord(5, 'E', 'CS', 55).grade, 'D');
    assert.equal(new StudentRecord(6, 'F', 'CS', 45).grade, 'F');
  });

  it('rejects invalid student records with clear error messages', () => {
    assert.equal(validateStudentRecord({ rollNumber: -5, name: 'Bob', course: 'CS', marks: 80 }).valid, false);
    assert.equal(validateStudentRecord({ rollNumber: 10000, name: 'Bob', course: 'CS', marks: 80 }).valid, false);
    assert.equal(validateStudentRecord({ rollNumber: 101, name: '', course: 'CS', marks: 80 }).valid, false);
    assert.equal(validateStudentRecord({ rollNumber: 101, name: 'Bob', course: '', marks: 80 }).valid, false);
    assert.equal(validateStudentRecord({ rollNumber: 101, name: 'Bob', course: 'CS', marks: 105 }).valid, false);
    assert.equal(validateStudentRecord({ rollNumber: 101, name: 'Bob', course: 'CS', marks: -2 }).valid, false);
  });

  it('parses valid comma-separated text into StudentRecord', () => {
    const { record, error } = parseStudentRecord('1050, Alice Smith, CS101, 88.5');
    assert.equal(error, null);
    assert.ok(record instanceof StudentRecord);
    assert.equal(record.rollNumber, 1050);
    assert.equal(record.name, 'Alice Smith');
    assert.equal(record.course, 'CS101');
    assert.equal(record.marks, 88.5);
  });

  it('clones independent deep copies', () => {
    const s1 = new StudentRecord(1010, 'Dan', 'EE201', 77);
    const s2 = s1.clone();
    assert.notEqual(s1, s2);
    assert.equal(s1.rollNumber, s2.rollNumber);
    s2.marks = 99;
    assert.equal(s1.marks, 77);
    assert.equal(s2.marks, 99);
  });
});
