/**
 * Synchronized Pseudocode Panel Controller.
 * Displays academic algorithm lines and highlights active execution step.
 */

export const PSEUDOCODE_TEMPLATES = {
  search: [
    'Algorithm TreeSearch(node, targetRoll):',
    '  while node != NULL and targetRoll != node.rollNumber:',
    '    if targetRoll < node.rollNumber:',
    '      node = node.left',
    '    else:',
    '      node = node.right',
    '  return node // Returns pointer or NULL'
  ],

  insert: [
    'Algorithm TreeInsert(T, newRecord):',
    '  if T.root == NULL: T.root = new Node(newRecord); return',
    '  curr = T.root; parent = NULL',
    '  while curr != NULL:',
    '    parent = curr',
    '    if newRecord.roll == curr.roll: curr.payload = newRecord; return',
    '    else if newRecord.roll < curr.roll: curr = curr.left',
    '    else: curr = curr.right',
    '  newNode.parent = parent; link newNode as child',
    '  updateAncestorsHeight(parent)'
  ],

  delete: [
    'Algorithm TreeDelete(T, targetRoll):',
    '  node = search(T.root, targetRoll)',
    '  if node == NULL: return // Target not found',
    '  // Case 1: Leaf node (0 children)',
    '  if node.left == NULL and node.right == NULL: unlink(node)',
    '  // Case 2: Exactly 1 child',
    '  else if node.left == NULL or node.right == NULL: splice(parent, child)',
    '  // Case 3: 2 children',
    '  else:',
    '    succ = findMin(node.right) // In-order successor',
    '    node.roll = succ.roll; node.payload = succ.payload',
    '    unlink(succ) // Spliced out via Case 1 or 2',
    '  updateAncestorsHeight(node.parent)'
  ],

  traverse: [
    'Algorithm InOrderTraversal(node):',
    '  if node != NULL:',
    '    InOrderTraversal(node.left)',
    '    Visit / Output(node.rollNumber, node.record)',
    '    InOrderTraversal(node.right)'
  ],

  avl: [
    'Algorithm AVLInsert(node, newRecord):',
    '  node = standardBSTInsert(node, newRecord)',
    '  updateHeight(node); bf = height(node.l) - height(node.r)',
    '  // Check balance violations:',
    '  if bf > 1 and newRecord.roll < node.l.roll: return rotateRight(node)',
    '  if bf < -1 and newRecord.roll > node.r.roll: return rotateLeft(node)',
    '  if bf > 1 and newRecord.roll > node.l.roll: // LR Double',
    '    node.l = rotateLeft(node.l); return rotateRight(node)',
    '  if bf < -1 and newRecord.roll < node.r.roll: // RL Double',
    '    node.r = rotateRight(node.r); return rotateLeft(node)',
    '  return node'
  ],

  hash: [
    'Algorithm HashTableInsert(table, record):',
    '  bucketIdx = hash(record.rollNumber) // roll % M',
    '  bucket = table[bucketIdx]',
    '  if contains(bucket, record.roll): updateInPlace(bucket)',
    '  else: appendCollisionChain(bucket, record)'
  ]
};

export class PseudocodeController {
  /**
   * @param {HTMLElement} containerElement
   */
  constructor(containerElement) {
    this.container = containerElement;
    this.currentOperation = 'insert';
  }

  setOperation(opName) {
    if (PSEUDOCODE_TEMPLATES[opName]) {
      this.currentOperation = opName;
      this.render();
    }
  }

  render(activeLine = 1) {
    if (!this.container) return;

    const lines = PSEUDOCODE_TEMPLATES[this.currentOperation] || PSEUDOCODE_TEMPLATES.insert;
    let html = '';

    lines.forEach((lineText, idx) => {
      const lineNum = idx + 1;
      const isActive = lineNum === activeLine;
      html += `
        <div class="code-line ${isActive ? 'code-line--active' : ''}" data-line="${lineNum}">
          <span class="code-line-num">${lineNum}</span>
          <span class="code-line-text">${escapeHtml(lineText)}</span>
        </div>
      `;
    });

    this.container.innerHTML = html;
  }

  highlightLine(lineNumber) {
    if (!this.container) return;

    const lines = this.container.querySelectorAll('.code-line');
    lines.forEach(line => {
      const num = Number.parseInt(line.getAttribute('data-line'), 10);
      if (num === lineNumber) {
        line.classList.add('code-line--active');
        line.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      } else {
        line.classList.remove('code-line--active');
      }
    });
  }
}

function escapeHtml(str) {
  return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}
