import test from 'node:test';
import assert from 'node:assert/strict';
import { countByBox } from '../src/cards.js';

test('AC-12 (F10): 상자 1에 3장, 상자 2에 1장이면 나머지 상자는 0으로 집계한다', () => {
  const cards = [
    { id: '1', front: 'a', back: '가', box: 1 },
    { id: '2', front: 'b', back: '나', box: 1 },
    { id: '3', front: 'c', back: '다', box: 1 },
    { id: '4', front: 'd', back: '라', box: 2 },
  ];

  assert.deepEqual(countByBox(cards), { 1: 3, 2: 1, 3: 0, 4: 0, 5: 0 });
});

test('AC-12 (F10): 카드가 없으면 모든 상자(1~5)가 0으로 반환된다', () => {
  assert.deepEqual(countByBox([]), { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 });
});

test('AC-12 (F10): 상자 1~5 전체가 고르게 있을 때도 정확히 집계한다', () => {
  const cards = [1, 2, 3, 4, 5].map((box) => ({
    id: `c-${box}`,
    front: `w${box}`,
    back: `m${box}`,
    box,
  }));

  assert.deepEqual(countByBox(cards), { 1: 1, 2: 1, 3: 1, 4: 1, 5: 1 });
});
