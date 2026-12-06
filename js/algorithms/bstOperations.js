/**
 * Standard Binary Search Tree Operations with Human Teacher Narration.
 * Implements Search, Insert, 3-Case Deletion, In-Order Traversal, and Range Queries.
 * Every step explains the 'why' in plain, intuitive English.
 */

import { BSTNode } from '../core/bstNode.js';
import { StepRecorder } from './stepRecorder.js';

/**
 * Searches for a student record by roll number in a BST.
 * @param {BSTNode|null} root
 * @param {number} targetRoll
 * @param {StepRecorder} [recorder]
 * @returns {{ foundNode: BSTNode|null, steps: Array<Object> }}
 */
export function searchRecord(root, targetRoll, recorder = new StepRecorder()) {
  recorder.record({
    action: 'INIT',
    phase: 'search',
    line: 1,
    narration: `Looking up student with Roll Number ${targetRoll} in the university records.`,
    root,
    pointers: { current: root ? root.id : null }
  });

  let curr = root;

  while (curr) {
    curr.state = 'compare';
    recorder.record({
      action: 'COMPARE_NODE',
      phase: 'search',
      line: 3,
      narration: `At desk [${curr.rollNumber}: ${curr.record.name}]. Is Roll ${targetRoll} smaller or larger?`,
      root,
      pointers: { current: curr.id },
      callout: {
        nodeId: curr.id,
        text: `Is Roll ${targetRoll} < ${curr.rollNumber}?`,
        type: 'compare'
      },
      counterDeltas: { comparisons: 1, pointerMoves: 1 }
    });

    if (curr.rollNumber === targetRoll) {
      curr.state = 'match';
      recorder.record({
        action: 'FOUND_NODE',
        phase: 'search',
        line: 4,
        narration: `Found! [Roll ${curr.rollNumber}] ${curr.record.name} — ${curr.record.course}, ${curr.record.marks}% marks (GPA: ${curr.record.gpa}).`,
        root,
        pointers: { current: curr.id },
        callout: {
          nodeId: curr.id,
          text: `✓ Found: ${curr.record.name}!`,
          type: 'match'
        }
      });
      curr.state = 'normal';
      return { foundNode: curr, steps: recorder.getSteps() };
    }

    if (targetRoll < curr.rollNumber) {
      recorder.record({
        action: 'BRANCH_LEFT',
        phase: 'search',
        line: 5,
        narration: `${targetRoll} is smaller than ${curr.rollNumber}, so we check the left hallway.`,
        root,
        pointers: { current: curr.id },
        callout: {
          nodeId: curr.id,
          text: `${targetRoll} < ${curr.rollNumber} ➔ Turn Left ↙`,
          type: 'compare'
        }
      });
      curr.state = 'normal';
      curr = curr.left;
    } else {
      recorder.record({
        action: 'BRANCH_RIGHT',
        phase: 'search',
        line: 7,
        narration: `${targetRoll} is larger than ${curr.rollNumber}, so we check the right hallway.`,
        root,
        pointers: { current: curr.id },
        callout: {
          nodeId: curr.id,
          text: `${targetRoll} > ${curr.rollNumber} ➔ Turn Right ↘`,
          type: 'compare'
        }
      });
      curr.state = 'normal';
      curr = curr.right;
    }
  }

  recorder.record({
    action: 'SEARCH_MISS',
    phase: 'search',
    line: 8,
    narration: `Reached an empty spot. Student with Roll Number ${targetRoll} is not enrolled in the university.`,
    root,
    pointers: { current: null }
  });

  return { foundNode: null, steps: recorder.getSteps() };
}

/**
 * Inserts a new student record into the BST.
 * @param {BSTNode|null} root
 * @param {import('../core/studentRecord.js').StudentRecord} newRecord
 * @param {StepRecorder} [recorder]
 * @returns {{ newRoot: BSTNode, steps: Array<Object> }}
 */
export function insertRecord(root, newRecord, recorder = new StepRecorder()) {
  recorder.record({
    action: 'INIT',
    phase: 'insert',
    line: 1,
    narration: `Enrolling new student: [${newRecord.rollNumber}] ${newRecord.name}.`,
    root
  });

  const newNode = new BSTNode(newRecord);

  if (!root) {
    newNode.state = 'match';
    recorder.record({
      action: 'INSERT_LEAF',
      phase: 'insert',
      line: 2,
      narration: `Classroom was empty! [${newRecord.rollNumber}] ${newRecord.name} takes the first front seat (Root).`,
      root: newNode,
      pointers: { current: newNode.id },
      counterDeltas: { nodesCreated: 1 }
    });
    newNode.state = 'normal';
    recorder.record({
      action: 'DONE',
      phase: 'insert',
      line: 10,
      narration: `Enrollment complete! First student is ready.`,
      root: newNode
    });
    return { newRoot: newNode, steps: recorder.getSteps() };
  }

  let curr = root;
  let parent = null;

  while (curr) {
    parent = curr;
    curr.state = 'compare';

    recorder.record({
      action: 'COMPARE_NODE',
      phase: 'insert',
      line: 4,
      narration: `Comparing new Roll ${newRecord.rollNumber} with seated student [${curr.rollNumber}] ${curr.record.name}.`,
      root,
      pointers: { current: curr.id },
      callout: {
        nodeId: curr.id,
        text: `Is Roll ${newRecord.rollNumber} < ${curr.rollNumber}?`,
        type: 'compare'
      },
      counterDeltas: { comparisons: 1, pointerMoves: 1 }
    });

    if (newRecord.rollNumber === curr.rollNumber) {
      curr.record = newRecord.clone();
      curr.state = 'match';
      recorder.record({
        action: 'FOUND_NODE',
        phase: 'insert',
        line: 5,
        narration: `Roll ${newRecord.rollNumber} is already enrolled! Updated ${newRecord.name}'s grades in place.`,
        root,
        pointers: { current: curr.id },
        callout: {
          nodeId: curr.id,
          text: `✓ Updated Roll ${newRecord.rollNumber}!`,
          type: 'match'
        }
      });
      curr.state = 'normal';
      recorder.record({
        action: 'DONE',
        phase: 'insert',
        line: 10,
        narration: `Student record updated successfully.`,
        root
      });
      return { newRoot: root, steps: recorder.getSteps() };
    }

    if (newRecord.rollNumber < curr.rollNumber) {
      recorder.record({
        action: 'BRANCH_LEFT',
        phase: 'insert',
        line: 6,
        narration: `${newRecord.rollNumber} is smaller than ${curr.rollNumber}, so ${newRecord.name.split(' ')[0]} goes to the left branch.`,
        root,
        pointers: { current: curr.id },
        callout: {
          nodeId: curr.id,
          text: `${newRecord.rollNumber} < ${curr.rollNumber} ➔ Turn Left ↙`,
          type: 'compare'
        }
      });
      curr.state = 'normal';
      curr = curr.left;
    } else {
      recorder.record({
        action: 'BRANCH_RIGHT',
        phase: 'insert',
        line: 8,
        narration: `${newRecord.rollNumber} is larger than ${curr.rollNumber}, so ${newRecord.name.split(' ')[0]} goes to the right branch.`,
        root,
        pointers: { current: curr.id },
        callout: {
          nodeId: curr.id,
          text: `${newRecord.rollNumber} > ${curr.rollNumber} ➔ Turn Right ↘`,
          type: 'compare'
        }
      });
      curr.state = 'normal';
      curr = curr.right;
    }
  }

  newNode.parent = parent;
  if (newRecord.rollNumber < parent.rollNumber) {
    parent.left = newNode;
  } else {
    parent.right = newNode;
  }

  let ancestor = parent;
  while (ancestor) {
    ancestor.updateHeight();
    ancestor = ancestor.parent;
  }

  newNode.state = 'match';
  recorder.record({
    action: 'INSERT_LEAF',
    phase: 'insert',
    line: 9,
    narration: `Seated! [${newRecord.rollNumber}] ${newRecord.name} is now linked to the ${newRecord.rollNumber < parent.rollNumber ? 'left' : 'right'} of [${parent.rollNumber}].`,
    root,
    pointers: { current: newNode.id, parent: parent.id },
    callout: {
      nodeId: newNode.id,
      text: `🎉 Seated at desk ${newRecord.rollNumber}!`,
      type: 'match'
    },
    counterDeltas: { nodesCreated: 1 }
  });
  newNode.state = 'normal';

  recorder.record({
    action: 'DONE',
    phase: 'insert',
    line: 10,
    narration: `Enrollment complete! The tree preserves order: smaller students to the left, larger to the right.`,
    root
  });

  return { newRoot: root, steps: recorder.getSteps() };
}

/**
 * Deletes a student record by roll number with clear teacher explanations for all 3 cases.
 * @param {BSTNode|null} root
 * @param {number} targetRoll
 * @param {StepRecorder} [recorder]
 * @returns {{ newRoot: BSTNode|null, steps: Array<Object> }}
 */
export function deleteRecord(root, targetRoll, recorder = new StepRecorder()) {
  recorder.record({
    action: 'INIT',
    phase: 'delete',
    line: 1,
    narration: `Student with Roll Number ${targetRoll} is leaving the university.`,
    root
  });

  if (!root) {
    recorder.record({
      action: 'SEARCH_MISS',
      phase: 'delete',
      line: 2,
      narration: `The university records are empty. Cannot remove Roll ${targetRoll}.`,
      root: null
    });
    return { newRoot: null, steps: recorder.getSteps() };
  }

  let curr = root;
  while (curr && curr.rollNumber !== targetRoll) {
    curr.state = 'compare';
    recorder.record({
      action: 'COMPARE_NODE',
      phase: 'delete',
      line: 3,
      narration: `Searching for student to remove. Comparing ${targetRoll} with [${curr.rollNumber}].`,
      root,
      pointers: { current: curr.id },
      counterDeltas: { comparisons: 1, pointerMoves: 1 }
    });

    if (targetRoll < curr.rollNumber) {
      curr.state = 'normal';
      curr = curr.left;
    } else {
      curr.state = 'normal';
      curr = curr.right;
    }
  }

  if (!curr) {
    recorder.record({
      action: 'SEARCH_MISS',
      phase: 'delete',
      line: 4,
      narration: `Roll Number ${targetRoll} was not found. Deletion cancelled.`,
      root
    });
    return { newRoot: root, steps: recorder.getSteps() };
  }

  curr.state = 'target';
  recorder.record({
    action: 'FOUND_NODE',
    phase: 'delete',
    line: 5,
    narration: `Located [${curr.rollNumber}: ${curr.record.name}]. Now checking how many students sit beneath them.`,
    root,
    pointers: { current: curr.id },
    callout: {
      nodeId: curr.id,
      text: `✕ [${curr.rollNumber}] ${curr.record.name.split(' ')[0]} leaving`,
      type: 'target'
    }
  });

  let newRoot = root;

  // CASE 1: Leaf Node (0 Children)
  if (!curr.left && !curr.right) {
    recorder.record({
      action: 'DELETE_CASE_1_LEAF',
      phase: 'delete',
      line: 6,
      narration: `Case 1 (No dependents): [${curr.rollNumber}] ${curr.record.name} has no students beneath them. We simply remove their desk.`,
      root,
      pointers: { current: curr.id, parent: curr.parent ? curr.parent.id : null },
      callout: {
        nodeId: curr.id,
        text: `0 children ➔ Desk removed cleanly`,
        type: 'target'
      }
    });

    if (!curr.parent) {
      newRoot = null;
    } else {
      if (curr.parent.left === curr) curr.parent.left = null;
      else curr.parent.right = null;

      let ancestor = curr.parent;
      while (ancestor) {
        ancestor.updateHeight();
        ancestor = ancestor.parent;
      }
    }
  }
  // CASE 2: Exactly 1 Child
  else if (!curr.left || !curr.right) {
    const child = curr.left ? curr.left : curr.right;
    recorder.record({
      action: 'DELETE_CASE_2_ONE_CHILD',
      phase: 'delete',
      line: 7,
      narration: `Case 2 (One dependent): [${curr.rollNumber}] has one student ([${child.rollNumber}] ${child.record.name}) below them. We connect the parent directly to [${child.rollNumber}], skipping [${curr.rollNumber}].`,
      root,
      pointers: { current: curr.id, child: child.id, parent: curr.parent ? curr.parent.id : null },
      callout: {
        nodeId: curr.id,
        text: `1 child ➔ Reconnected to [${child.rollNumber}]`,
        type: 'target'
      }
    });

    if (!curr.parent) {
      newRoot = child;
      child.parent = null;
    } else {
      if (curr.parent.left === curr) curr.parent.left = child;
      else curr.parent.right = child;
      child.parent = curr.parent;

      let ancestor = curr.parent;
      while (ancestor) {
        ancestor.updateHeight();
        ancestor = ancestor.parent;
      }
    }
  }
  // CASE 3: Two Children (The Tricky Case!)
  else {
    recorder.record({
      action: 'FIND_SUCCESSOR',
      phase: 'delete',
      line: 8,
      narration: `Case 3 (Two dependents): [${curr.rollNumber}] ${curr.record.name} has students on BOTH sides! Who takes their seat?`,
      root,
      pointers: { current: curr.id },
      callout: {
        nodeId: curr.id,
        text: `Has 2 branches! Who takes seat?`,
        type: 'target'
      }
    });

    let succ = curr.right;
    while (succ.left) {
      succ.state = 'compare';
      recorder.record({
        action: 'FIND_SUCCESSOR',
        phase: 'delete',
        line: 9,
        narration: `Looking into the right branch for the next closest student (the smallest on the right): checking [${succ.rollNumber}].`,
        root,
        pointers: { current: curr.id, successor: succ.id },
        callout: {
          nodeId: succ.id,
          text: `Searching smallest on right...`,
          type: 'compare'
        },
        counterDeltas: { pointerMoves: 1 }
      });
      succ.state = 'normal';
      succ = succ.left;
    }

    succ.state = 'successor';
    recorder.record({
      action: 'FIND_SUCCESSOR',
      phase: 'delete',
      line: 10,
      narration: `Found the replacement! [${succ.rollNumber}: ${succ.record.name}] is the next student in line.`,
      root,
      pointers: { current: curr.id, successor: succ.id },
      callout: {
        nodeId: succ.id,
        text: `★ ${succ.record.name.split(' ')[0]} (${succ.rollNumber}) is next in line!`,
        type: 'successor'
      }
    });

    // Copy successor data into target
    curr.rollNumber = succ.rollNumber;
    curr.record = succ.record.clone();
    curr.state = 'match';

    recorder.record({
      action: 'SUCCESSOR_SWAP',
      phase: 'delete',
      line: 11,
      narration: `Promoted [${succ.rollNumber}: ${succ.record.name}] into the seat! All students to the left stay smaller, and all to the right stay larger.`,
      root,
      pointers: { current: curr.id, successor: succ.id },
      callout: {
        nodeId: curr.id,
        text: `★ Promoted ${succ.record.name.split(' ')[0]} (${succ.rollNumber}) to seat!`,
        type: 'match'
      }
    });

    // Unlink old successor
    const succChild = succ.right;
    const succParent = succ.parent;

    if (succParent.left === succ) {
      succParent.left = succChild;
    } else {
      succParent.right = succChild;
    }
    if (succChild) {
      succChild.parent = succParent;
    }

    let ancestor = succParent;
    while (ancestor) {
      ancestor.updateHeight();
      ancestor = ancestor.parent;
    }

    curr.state = 'normal';
    recorder.record({
      action: 'DELETE_CASE_1_LEAF',
      phase: 'delete',
      line: 12,
      narration: `Removed [${succ.rollNumber}]'s old empty desk from the right branch. Student record removed cleanly!`,
      root,
      pointers: { current: curr.id },
      counterDeltas: { nodesDeleted: 1 }
    });
  }

  recorder.record({
    action: 'DONE',
    phase: 'delete',
    line: 13,
    narration: `Deletion finished. All students remaining are in perfect binary search tree order.`,
    root: newRoot
  });

  return { newRoot, steps: recorder.getSteps() };
}

/**
 * Executes an in-order traversal, recording ascending graduation roll.
 * @param {BSTNode|null} root
 * @param {StepRecorder} [recorder]
 * @returns {{ sortedRecords: Array<import('../core/studentRecord.js').StudentRecord>, steps: Array<Object> }}
 */
export function inOrderTraversal(root, recorder = new StepRecorder()) {
  const sortedRecords = [];

  recorder.record({
    action: 'INIT',
    phase: 'traverse',
    line: 1,
    narration: `Printing graduation roll: walking left-to-right (In-Order Traversal) to collect students in ascending order.`,
    root,
    inOrderList: []
  });

  function traverse(node) {
    if (!node) return;

    traverse(node.left);

    node.state = 'traversed';
    sortedRecords.push(node.record.clone());

    recorder.record({
      action: 'TRAVERSE_VISIT',
      phase: 'traverse',
      line: 3,
      narration: `Visiting [${node.rollNumber}: ${node.record.name}]. Added to the ascending graduation roll!`,
      root,
      pointers: { current: node.id },
      callout: {
        nodeId: node.id,
        text: `🎓 Roll ${node.rollNumber} added to roster!`,
        type: 'match'
      },
      inOrderList: sortedRecords,
      counterDeltas: { pointerMoves: 1 }
    });

    traverse(node.right);
  }

  traverse(root);

  function resetStates(n) {
    if (!n) return;
    n.state = 'normal';
    resetStates(n.left);
    resetStates(n.right);
  }
  resetStates(root);

  recorder.record({
    action: 'DONE',
    phase: 'traverse',
    line: 5,
    narration: `Graduation roll complete! All ${sortedRecords.length} students are in perfect ascending order with zero extra sorting.`,
    root,
    inOrderList: sortedRecords
  });

  return { sortedRecords, steps: recorder.getSteps() };
}

/**
 * Searches for all student records within roll number range [minRoll, maxRoll].
 * @param {BSTNode|null} root
 * @param {number} minRoll
 * @param {number} maxRoll
 * @param {StepRecorder} [recorder]
 * @returns {{ recordsInRange: Array<import('../core/studentRecord.js').StudentRecord>, steps: Array<Object> }}
 */
export function rangeSearch(root, minRoll, maxRoll, recorder = new StepRecorder()) {
  const recordsInRange = [];

  recorder.record({
    action: 'INIT',
    phase: 'search',
    line: 1,
    narration: `Searching for students with roll numbers between ${minRoll} and ${maxRoll}.`,
    root
  });

  function search(node) {
    if (!node) return;

    node.state = 'compare';
    recorder.record({
      action: 'COMPARE_NODE',
      phase: 'search',
      line: 2,
      narration: `Checking [${node.rollNumber}]: is it between ${minRoll} and ${maxRoll}?`,
      root,
      pointers: { current: node.id },
      counterDeltas: { comparisons: 1 }
    });

    if (node.rollNumber > minRoll) {
      search(node.left);
    }

    if (node.rollNumber >= minRoll && node.rollNumber <= maxRoll) {
      node.state = 'match';
      recordsInRange.push(node.record.clone());
      recorder.record({
        action: 'FOUND_NODE',
        phase: 'search',
        line: 3,
        narration: `[${node.rollNumber}: ${node.record.name}] is within the bracket! Collected.`,
        root,
        pointers: { current: node.id },
        inOrderList: recordsInRange
      });
    } else {
      node.state = 'normal';
    }

    if (node.rollNumber < maxRoll) {
      search(node.right);
    }
  }

  search(root);

  function resetStates(n) {
    if (!n) return;
    n.state = 'normal';
    resetStates(n.left);
    resetStates(n.right);
  }
  resetStates(root);

  recorder.record({
    action: 'DONE',
    phase: 'search',
    line: 4,
    narration: `Search finished. Found ${recordsInRange.length} students in the range [${minRoll} to ${maxRoll}].`,
    root,
    inOrderList: recordsInRange
  });

  return { recordsInRange, steps: recorder.getSteps() };
}
