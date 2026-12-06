import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { Player } from '../js/player/player.js';

describe('Player State Transitions and Scrubber Mechanics', () => {
  const dummySteps = [
    { id: 0, action: 'INIT', narration: 'Step 0' },
    { id: 1, action: 'COMPARE', narration: 'Step 1' },
    { id: 2, action: 'DONE', narration: 'Step 2' }
  ];

  it('starts in empty state and transitions to ready on load', () => {
    const player = new Player();
    assert.equal(player.state, 'empty');

    player.load(dummySteps);
    assert.equal(player.state, 'ready');
    assert.equal(player.currentIndex, 0);
  });

  it('steps forward and backward with correct state transitions', () => {
    const player = new Player();
    player.load(dummySteps);

    player.next();
    assert.equal(player.currentIndex, 1);
    assert.equal(player.state, 'paused');

    player.next();
    assert.equal(player.currentIndex, 2);
    assert.equal(player.state, 'finished');

    player.prev();
    assert.equal(player.currentIndex, 1);
    assert.equal(player.state, 'paused');
  });

  it('jumps directly to specified step index with goTo', () => {
    const player = new Player();
    player.load(dummySteps);

    player.goTo(2);
    assert.equal(player.currentIndex, 2);
    assert.equal(player.state, 'finished');

    player.restart();
    assert.equal(player.currentIndex, 0);
    assert.equal(player.state, 'ready');
  });

  it('re-stepping forward and backward yields identical step frame', () => {
    const player = new Player();
    player.load(dummySteps);

    player.goTo(1);
    const frameAt1 = player.getCurrentStep();

    player.next();
    player.prev();
    const frameAfterReturn = player.getCurrentStep();

    assert.deepEqual(frameAt1, frameAfterReturn);
  });
});
