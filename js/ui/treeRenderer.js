/**
 * Pure Functional SVG Tree Renderer for University BST Visualizer.
 * Renders node cards, accessible status badges, and smooth cubic Bézier connector branches.
 */

import { generateBezierBranch, CONFIG } from '../core/treeLayout.js';

/**
 * Truncates text with an ellipsis if it exceeds max length.
 * @param {string} text
 * @param {number} max
 * @returns {string}
 */
function truncate(text, max = 15) {
  if (!text) return '';
  return text.length > max ? text.slice(0, max - 1) + '…' : text;
}

/**
 * Returns accessible non-color badge symbol and label for a node state.
 * @param {string} state
 * @returns {{ symbol: string, label: string }|null}
 */
function getStateBadge(state) {
  switch (state) {
    case 'compare':
      return { symbol: '?', label: 'Comparing' };
    case 'match':
      return { symbol: '✓', label: 'Match' };
    case 'target':
      return { symbol: '✕', label: 'Delete Target' };
    case 'successor':
      return { symbol: '★', label: 'In-Order Successor' };
    case 'rotate':
      return { symbol: '↻', label: 'Rotation Pivot' };
    case 'traversed':
      return { symbol: '•', label: 'Visited' };
    default:
      return null;
  }
}

/**
 * Renders one immutable step snapshot into an SVG root element.
 * @param {SVGSVGElement} svgRoot - Target SVG element
 * @param {Object} step - Immutable step record
 * @param {Object} [options={}] - { showBalanceFactor: boolean }
 */
export function renderTreeStep(svgRoot, step, options = {}) {
  if (!svgRoot) return;

  // Clear previous SVG content
  while (svgRoot.firstChild) {
    svgRoot.removeChild(svgRoot.firstChild);
  }

  if (!step || !step.tree || !step.tree.nodes || step.tree.nodes.length === 0) {
    svgRoot.setAttribute('viewBox', '0 0 900 360');
    const emptyText = document.createElementNS('http://www.w3.org/2000/svg', 'text');
    emptyText.setAttribute('x', '450');
    emptyText.setAttribute('y', '180');
    emptyText.setAttribute('text-anchor', 'middle');
    emptyText.setAttribute('fill', 'var(--muted)');
    emptyText.setAttribute('font-family', 'var(--font-sans)');
    emptyText.setAttribute('font-size', '16');
    emptyText.textContent = 'Tree is currently empty. Insert records or load a preset above.';
    svgRoot.appendChild(emptyText);
    return;
  }

  const { nodes, layout } = step.tree;
  if (layout && layout.viewBox) {
    svgRoot.setAttribute('viewBox', layout.viewBox);
  }

  // Map of node ids for quick lookup
  const nodeMap = new Map();
  for (const n of nodes) {
    nodeMap.set(n.id, n);
  }

  // Create defs for dropshadows and markers
  const defs = document.createElementNS('http://www.w3.org/2000/svg', 'defs');
  defs.innerHTML = `
    <filter id="nodeShadow" x="-15%" y="-15%" width="130%" height="130%">
      <feDropShadow dx="0" dy="4" stdDeviation="4" flood-color="rgba(0,0,0,0.4)" />
    </filter>
  `;
  svgRoot.appendChild(defs);

  // Group 1: Connector Branches (Layered behind nodes)
  const branchesGroup = document.createElementNS('http://www.w3.org/2000/svg', 'g');
  branchesGroup.setAttribute('class', 'tree-branches-layer');

  const halfWidth = CONFIG.NODE_WIDTH / 2;
  const nodeHeight = CONFIG.NODE_HEIGHT;

  for (const node of nodes) {
    const parentBottomX = node.x;
    const parentBottomY = node.y + (nodeHeight / 2);

    if (node.leftId && nodeMap.has(node.leftId)) {
      const leftChild = nodeMap.get(node.leftId);
      const childTopX = leftChild.x;
      const childTopY = leftChild.y - (nodeHeight / 2);

      const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      path.setAttribute('d', generateBezierBranch(parentBottomX, parentBottomY, childTopX, childTopY));
      path.setAttribute('class', 'tree-branch');

      // Highlight branch if traversing between these two nodes
      if (
        (step.pointers && step.pointers.current === leftChild.id) ||
        (leftChild.state === 'compare' || leftChild.state === 'match')
      ) {
        path.classList.add('branch--active');
      }

      branchesGroup.appendChild(path);
    }

    if (node.rightId && nodeMap.has(node.rightId)) {
      const rightChild = nodeMap.get(node.rightId);
      const childTopX = rightChild.x;
      const childTopY = rightChild.y - (nodeHeight / 2);

      const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      path.setAttribute('d', generateBezierBranch(parentBottomX, parentBottomY, childTopX, childTopY));
      path.setAttribute('class', 'tree-branch');

      if (
        (step.pointers && step.pointers.current === rightChild.id) ||
        (rightChild.state === 'compare' || rightChild.state === 'match')
      ) {
        path.classList.add('branch--active');
      }

      branchesGroup.appendChild(path);
    }
  }

  svgRoot.appendChild(branchesGroup);

  // Group 2: Node Cards
  const nodesGroup = document.createElementNS('http://www.w3.org/2000/svg', 'g');
  nodesGroup.setAttribute('class', 'tree-nodes-layer');

  for (const node of nodes) {
    const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    g.setAttribute('class', `node-group node--${node.state}`);
    g.setAttribute('data-id', node.id);
    g.setAttribute('data-roll', node.rollNumber);
    g.setAttribute('transform', `translate(${node.x - halfWidth}, ${node.y - (nodeHeight / 2)})`);
    g.setAttribute('filter', 'url(#nodeShadow)');

    // Background card rect
    const rect = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
    rect.setAttribute('class', 'node-rect');
    rect.setAttribute('width', CONFIG.NODE_WIDTH);
    rect.setAttribute('height', CONFIG.NODE_HEIGHT);
    rect.setAttribute('rx', '8');
    rect.setAttribute('ry', '8');
    g.appendChild(rect);

    // Roll Number Text (Primary Key)
    const rollText = document.createElementNS('http://www.w3.org/2000/svg', 'text');
    rollText.setAttribute('class', 'node-roll');
    rollText.setAttribute('x', '10');
    rollText.setAttribute('y', '18');
    rollText.textContent = `${node.rollNumber}`;
    g.appendChild(rollText);

    // Balance Factor Indicator (ONLY when explicitly in AVL mode)
    if (options.showBalanceFactor) {
      const bfText = document.createElementNS('http://www.w3.org/2000/svg', 'text');
      bfText.setAttribute('class', 'node-meta');
      bfText.setAttribute('x', CONFIG.NODE_WIDTH - 10);
      bfText.setAttribute('y', '17');
      bfText.setAttribute('text-anchor', 'end');
      bfText.textContent = `BF:${node.balanceFactor > 0 ? '+' : ''}${node.balanceFactor}`;
      g.appendChild(bfText);
    }

    // Student Name Text
    const nameText = document.createElementNS('http://www.w3.org/2000/svg', 'text');
    nameText.setAttribute('class', 'node-name');
    nameText.setAttribute('x', '10');
    nameText.setAttribute('y', '33');
    nameText.textContent = truncate(node.record.name, 14);
    g.appendChild(nameText);

    // Course & Marks Text
    const metaText = document.createElementNS('http://www.w3.org/2000/svg', 'text');
    metaText.setAttribute('class', 'node-meta');
    metaText.setAttribute('x', '10');
    metaText.setAttribute('y', '46');
    metaText.textContent = `${node.record.course} · ${node.record.marks}%`;
    g.appendChild(metaText);

    // Accessible State Badge
    const badge = getStateBadge(node.state);
    if (badge) {
      const badgeGroup = document.createElementNS('http://www.w3.org/2000/svg', 'g');
      badgeGroup.setAttribute('transform', `translate(${CONFIG.NODE_WIDTH - 12}, 6)`);

      const circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
      circle.setAttribute('class', 'node-badge-circle');
      circle.setAttribute('r', '7');

      if (node.state === 'compare') circle.setAttribute('fill', 'var(--warning)');
      else if (node.state === 'match') circle.setAttribute('fill', 'var(--success)');
      else if (node.state === 'target') circle.setAttribute('fill', 'var(--error)');
      else if (node.state === 'successor') circle.setAttribute('fill', 'var(--node-successor-border)');
      else if (node.state === 'rotate') circle.setAttribute('fill', 'var(--node-rotate-border)');

      const symText = document.createElementNS('http://www.w3.org/2000/svg', 'text');
      symText.setAttribute('class', 'node-badge-text');
      symText.textContent = badge.symbol;

      badgeGroup.appendChild(circle);
      badgeGroup.appendChild(symText);
      g.appendChild(badgeGroup);
    }

    nodesGroup.appendChild(g);
  }

  svgRoot.appendChild(nodesGroup);

  // Group 3: In-Tree Visual Decision Callout (Floating right above active node)
  const activeNodeId = (step.callout && step.callout.nodeId) || (step.pointers && step.pointers.current);
  if (activeNodeId && nodeMap.has(activeNodeId)) {
    const activeNode = nodeMap.get(activeNodeId);
    let calloutText = '';
    let calloutType = 'info';

    if (step.callout && step.callout.text) {
      calloutText = step.callout.text;
      calloutType = step.callout.type || 'info';
    } else if (step.comparison && step.comparison.label) {
      calloutText = step.comparison.label;
      calloutType = 'compare';
    } else if (activeNode.state === 'compare') {
      calloutText = `Checking desk ${activeNode.rollNumber}`;
      calloutType = 'compare';
    } else if (activeNode.state === 'match') {
      calloutText = `✓ Found student ${activeNode.rollNumber}!`;
      calloutType = 'match';
    } else if (activeNode.state === 'target') {
      calloutText = `✕ Student ${activeNode.rollNumber} leaving`;
      calloutType = 'target';
    } else if (activeNode.state === 'successor') {
      calloutText = `★ Next student in line (${activeNode.rollNumber})`;
      calloutType = 'successor';
    } else if (activeNode.state === 'traversed') {
      calloutText = `🎓 ${activeNode.rollNumber} added to honor roll`;
      calloutType = 'match';
    }

    if (calloutText) {
      const calloutGroup = document.createElementNS('http://www.w3.org/2000/svg', 'g');
      calloutGroup.setAttribute('class', `node-callout-group callout--${calloutType}`);

      const calloutY = activeNode.y - (nodeHeight / 2) - 18;
      const calloutX = activeNode.x;
      calloutGroup.setAttribute('transform', `translate(${calloutX}, ${calloutY})`);

      const pillWidth = Math.max(90, Math.min(240, calloutText.length * 7.5 + 24));
      const pillHalfWidth = pillWidth / 2;

      // Drop shadow for callout
      const pillBg = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
      pillBg.setAttribute('class', 'node-callout-pill');
      pillBg.setAttribute('x', `${-pillHalfWidth}`);
      pillBg.setAttribute('y', '-12');
      pillBg.setAttribute('width', `${pillWidth}`);
      pillBg.setAttribute('height', '24');
      pillBg.setAttribute('rx', '12');
      pillBg.setAttribute('filter', 'url(#nodeShadow)');
      calloutGroup.appendChild(pillBg);

      // Downward pointer arrow
      const arrow = document.createElementNS('http://www.w3.org/2000/svg', 'polygon');
      arrow.setAttribute('points', '-6,11 6,11 0,16');
      arrow.setAttribute('class', 'node-callout-arrow');
      calloutGroup.appendChild(arrow);

      // Callout Text
      const textElem = document.createElementNS('http://www.w3.org/2000/svg', 'text');
      textElem.setAttribute('class', 'node-callout-text');
      textElem.setAttribute('x', '0');
      textElem.setAttribute('y', '1');
      textElem.textContent = calloutText;
      calloutGroup.appendChild(textElem);

      svgRoot.appendChild(calloutGroup);
    }
  }
}
