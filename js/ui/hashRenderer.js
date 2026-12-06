/**
 * Chained Hash Table Renderer for the Compare Workspace.
 * Renders bucket arrays and dynamic collision chains.
 */

export function renderHashTable(containerElement, step) {
  if (!containerElement) return;

  containerElement.innerHTML = '';

  if (!step || !step.hashTable) {
    containerElement.innerHTML = '<div style="color: var(--muted); padding: 20px; text-align: center;">Hash table is empty.</div>';
    return;
  }

  const tableWrapper = document.createElement('div');
  tableWrapper.className = 'hash-table-wrapper';

  for (const bucket of step.hashTable) {
    const row = document.createElement('div');
    row.className = 'hash-bucket-row';

    const label = document.createElement('div');
    label.className = 'hash-bucket-label';
    label.textContent = `[B${bucket.index}]`;
    row.appendChild(label);

    const chain = document.createElement('div');
    chain.className = 'hash-chain';

    if (bucket.chain.length === 0) {
      const nullChip = document.createElement('span');
      nullChip.style.color = 'var(--muted)';
      nullChip.style.fontFamily = 'var(--font-mono)';
      nullChip.style.fontSize = '0.78rem';
      nullChip.textContent = 'NULL';
      chain.appendChild(nullChip);
    } else {
      bucket.chain.forEach((item, idx) => {
        const nodeChip = document.createElement('div');
        nodeChip.className = 'hash-node-chip';
        nodeChip.setAttribute('data-roll', String(item.rollNumber));
        nodeChip.style.cursor = 'pointer';
        nodeChip.title = `Click to select Roll ${item.rollNumber} (${item.record.name})`;

        if (item.state === 'compare') {
          nodeChip.style.borderColor = 'var(--warning)';
          nodeChip.style.background = 'var(--node-compare-bg)';
        } else if (item.state === 'match') {
          nodeChip.style.borderColor = 'var(--success)';
          nodeChip.style.background = 'var(--node-match-bg)';
        } else if (item.state === 'target') {
          nodeChip.style.borderColor = 'var(--error)';
          nodeChip.style.background = 'var(--node-target-bg)';
        }

        nodeChip.innerHTML = `
          <strong>${item.rollNumber}</strong>: 
          <span>${item.record.name.split(' ')[0]}</span>
        `;
        chain.appendChild(nodeChip);

        if (idx < bucket.chain.length - 1) {
          const arrow = document.createElement('span');
          arrow.style.color = 'var(--muted)';
          arrow.textContent = '→';
          chain.appendChild(arrow);
        }
      });
    }

    row.appendChild(chain);
    tableWrapper.appendChild(row);
  }

  containerElement.appendChild(tableWrapper);
}
