import test from 'node:test';
import assert from 'node:assert/strict';
import { addCard, gradeCard } from '../src/cards.js';

const TODAY = '2026-12-27';

function makeCard(box = 1) {
  const base = addCard([], 'apple', '사과', TODAY, 'card-1').card;
  return { ...base, box };
}

test('AC-6: 상자 1 카드를 알아요로 평가하면 상자 2, 오늘 + 2일이 된다', () => {
  const next = gradeCard(makeCard(1), true, TODAY);

  assert.equal(next.box, 2);
  assert.equal(next.nextReview, '2026-12-29');
});

test('SPEC 3.1: 상자 2→3→4→5 연속 알아요 시 간격(4·7·14일)이 적용된다', () => {
  const box3 = gradeCard(makeCard(2), true, TODAY);
  assert.equal(box3.box, 3);
  assert.equal(box3.nextReview, '2026-12-31');

  const box4 = gradeCard(makeCard(3), true, TODAY);
  assert.equal(box4.box, 4);
  assert.equal(box4.nextReview, '2027-01-03');

  const box5 = gradeCard(makeCard(4), true, TODAY);
  assert.equal(box5.box, 5);
  assert.equal(box5.nextReview, '2027-01-10');
});

test('AC-7: 상자 5 카드를 알아요로 평가하면 상자 5를 유지하고 14일 뒤(연도 넘김 포함)가 된다', () => {
  const next = gradeCard(makeCard(5), true, TODAY);

  assert.equal(next.box, 5);
  assert.equal(next.nextReview, '2027-01-10');
});

test('AC-8 (Q1=B): 상자 4 카드를 몰라요로 평가하면 상자 1로 돌아가고 오늘은 유지된다', () => {
  const next = gradeCard(makeCard(4), false, TODAY);

  assert.equal(next.box, 1);
  assert.equal(next.nextReview, TODAY);
});

test('SPEC 4.1: 상자 1 카드를 몰라요로 평가하면 상자 1과 오늘 날짜가 유지된다', () => {
  const next = gradeCard(makeCard(1), false, TODAY);

  assert.equal(next.box, 1);
  assert.equal(next.nextReview, TODAY);
});

test('불변성: gradeCard는 원본 카드를 바꾸지 않고 기존 필드를 보존한다', () => {
  const original = makeCard(3);
  const next = gradeCard(original, true, TODAY);

  assert.equal(original.box, 3);
  assert.equal(original.nextReview, TODAY);
  assert.equal(next.id, original.id);
  assert.equal(next.front, original.front);
  assert.equal(next.back, original.back);
  assert.equal(next.createdAt, original.createdAt);
});
