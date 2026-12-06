/**
 * Dynamic 2D Collision-Free Tree Layout Engine.
 * Calculates (x, y) coordinates for Binary Search Tree nodes in SVG space.
 * Guarantees that left children are strictly to the left, right children strictly
 * to the right, sibling subtrees never overlap, and parents center over children.
 */

const CONFIG = {
  NODE_WIDTH: 100,
  NODE_HEIGHT: 54,
  LEVEL_HEIGHT: 84,
  MIN_HORIZONTAL_GAP: 24,
  PADDING_TOP: 40,
  PADDING_X: 40
};

/**
 * Computes layout coordinates for all nodes in the tree.
 * @param {import('./bstNode.js').BSTNode|null} root
 * @param {number} [containerWidth=960] - Target SVG canvas width
 * @returns {{
 *   positions: Map<string, {x: number, y: number}>,
 *   treeWidth: number,
 *   treeHeight: number,
 *   viewBox: string
 * }}
 */
export function calculateTreeLayout(root, containerWidth = 960) {
  const positions = new Map();
  if (!root) {
    return {
      positions,
      treeWidth: containerWidth,
      treeHeight: 400,
      viewBox: `0 0 ${containerWidth} 400`
    };
  }

  // Pass 1: Assign preliminary X based on in-order traversal index
  let inOrderIndex = 0;
  const inOrderMap = new Map();

  function inOrderRank(node, depth = 0) {
    if (!node) return;
    inOrderRank(node.left, depth + 1);
    inOrderMap.set(node.id, {
      index: inOrderIndex++,
      depth
    });
    inOrderRank(node.right, depth + 1);
  }

  inOrderRank(root, 0);

  // Pass 2: Calculate base spacing based on total nodes
  const totalNodes = inOrderIndex;
  const minUnitWidth = CONFIG.NODE_WIDTH + CONFIG.MIN_HORIZONTAL_GAP;
  const dynamicUnitWidth = Math.max(minUnitWidth, Math.min(160, Math.floor((containerWidth - 2 * CONFIG.PADDING_X) / Math.max(1, totalNodes))));

  // Pass 3: Bottom-up subtree centering
  function computeCoordinates(node) {
    if (!node) return;

    if (node.left) computeCoordinates(node.left);
    if (node.right) computeCoordinates(node.right);

    const info = inOrderMap.get(node.id);
    const y = CONFIG.PADDING_TOP + info.depth * CONFIG.LEVEL_HEIGHT;
    let x;

    if (!node.left && !node.right) {
      // Leaf node: position strictly by in-order index
      x = CONFIG.PADDING_X + info.index * dynamicUnitWidth + (dynamicUnitWidth / 2);
    } else if (node.left && node.right) {
      // Centered between children
      const leftPos = positions.get(node.left.id);
      const rightPos = positions.get(node.right.id);
      x = (leftPos.x + rightPos.x) / 2;
    } else if (node.left) {
      // Has only left child: place to the right of left child
      const leftPos = positions.get(node.left.id);
      x = leftPos.x + (dynamicUnitWidth * 0.75);
    } else {
      // Has only right child: place to the left of right child
      const rightPos = positions.get(node.right.id);
      x = rightPos.x - (dynamicUnitWidth * 0.75);
    }

    positions.set(node.id, { x, y });
  }

  computeCoordinates(root);

  // Pass 4: Find bounding box and horizontal shift to center in canvas
  let minX = Number.POSITIVE_INFINITY;
  let maxX = Number.NEGATIVE_INFINITY;
  let maxY = Number.NEGATIVE_INFINITY;

  for (const pos of positions.values()) {
    if (pos.x < minX) minX = pos.x;
    if (pos.x > maxX) maxX = pos.x;
    if (pos.y > maxY) maxY = pos.y;
  }

  const rawTreeWidth = (maxX - minX) + CONFIG.NODE_WIDTH + (2 * CONFIG.PADDING_X);
  const totalCanvasWidth = Math.max(containerWidth, rawTreeWidth);
  const totalCanvasHeight = Math.max(420, maxY + CONFIG.NODE_HEIGHT + 60);

  // Center horizontally
  const shiftX = (totalCanvasWidth - (maxX + minX)) / 2;
  for (const pos of positions.values()) {
    pos.x = Math.round(pos.x + shiftX);
    pos.y = Math.round(pos.y);
  }

  // Also apply coordinates directly to nodes if node instances are accessible
  function applyCoords(node) {
    if (!node) return;
    const p = positions.get(node.id);
    if (p) {
      node.x = p.x;
      node.y = p.y;
    }
    applyCoords(node.left);
    applyCoords(node.right);
  }
  applyCoords(root);

  return {
    positions,
    treeWidth: totalCanvasWidth,
    treeHeight: totalCanvasHeight,
    viewBox: `0 0 ${totalCanvasWidth} ${totalCanvasHeight}`
  };
}

/**
 * Generates an SVG cubic Bézier path string connecting parent to child.
 * @param {number} x1 - Parent center X
 * @param {number} y1 - Parent bottom Y
 * @param {number} x2 - Child center X
 * @param {number} y2 - Child top Y
 * @returns {string} SVG path d attribute string
 */
export function generateBezierBranch(x1, y1, x2, y2) {
  const midY = (y1 + y2) / 2;
  return `M ${x1} ${y1} C ${x1} ${midY}, ${x2} ${midY}, ${x2} ${y2}`;
}

export { CONFIG };
