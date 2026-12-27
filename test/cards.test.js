import test from 'node:test';
import assert from 'node:assert/strict';
import { addCard, deleteCard, filterCards, createSampleCards, formatLocalDate } from '../src/cards.js';

const TODAY = '2026-12-27';

test('AC-1: 앞면/뒷면 입력 시 box 1, nextReview=오늘인 카드가 추가된다', () => {
  const result = addCard([], '  apple  ', '  사과  ', TODAY, 'card-1');

  assert.equal(result.ok, true);
  assert.equal(result.cards.length, 1);
  assert.deepEqual(result.card, {
    id: 'card-1',
    front: 'apple',
    back: '사과',
    box: 1,
    nextReview: TODAY,
    createdAt: TODAY,
  });
});

test('AC-2: 빈 문자열이나 공백만 입력하면 카드가 추가되지 않고 오류 문구를 반환한다', () => {
  const emptyFront = addCard([], '   ', '사과', TODAY, 'card-1');
  const emptyBack = addCard([], 'apple', '   ', TODAY, 'card-2');

  assert.equal(emptyFront.ok, false);
  assert.equal(emptyFront.cards.length, 0);
  assert.ok(emptyFront.error);

  assert.equal(emptyBack.ok, false);
  assert.equal(emptyBack.cards.length, 0);
  assert.ok(emptyBack.error);
});

test('AC-2 (Q2=A): 대소문자·공백을 무시하고 중복 앞면 단어를 차단한다', () => {
  const first = addCard([], 'Apple', '사과', TODAY, 'card-1');
  const dup = addCard(first.cards, '  apple ', '다른 뜻', TODAY, 'card-2');

  assert.equal(dup.ok, false);
  assert.equal(dup.cards.length, 1);
  assert.equal(dup.error, '이미 등록된 단어입니다.');
});

test('AC-3: deleteCard는 지정한 ID의 카드만 제거하고 나머지를 유지한다', () => {
  const s1 = addCard([], 'apple', '사과', TODAY, 'card-1').cards;
  const s2 = addCard(s1, 'banana', '바나나', TODAY, 'card-2').cards;

  const afterDelete = deleteCard(s2, 'card-1');

  assert.equal(afterDelete.length, 1);
  assert.equal(afterDelete[0].id, 'card-2');
  assert.equal(s2.length, 2); // 원본 배열 불변 확인
});

test('Q7=B: createSampleCards는 오늘 날짜, box 1인 샘플 카드 5장을 반환한다', () => {
  const samples = createSampleCards(TODAY);

  assert.equal(samples.length, 5);
  for (const card of samples) {
    assert.equal(card.box, 1);
    assert.equal(card.nextReview, TODAY);
    assert.equal(card.createdAt, TODAY);
    assert.ok(card.id && card.front && card.back);
  }
});

test('formatLocalDate는 YYYY-MM-DD 형식으로 반환한다', () => {
  const d = new Date(2026, 11, 27); // 2026-12-27
  assert.equal(formatLocalDate(d), '2026-12-27');
});

test('AC-11 (F9): 앞면·뒷면 대소문자·공백 무시 검색 및 빈 검색어 처리', () => {
  const samples = createSampleCards(TODAY);

  assert.equal(filterCards(samples, '').length, 5);
  assert.equal(filterCards(samples, '   ').length, 5);

  const byFront = filterCards(samples, '  APP ');
  assert.equal(byFront.length, 1);
  assert.equal(byFront[0].front, 'apple');

  const byBack = filterCards(samples, '사과');
  assert.equal(byBack.length, 1);
  assert.equal(byBack[0].front, 'apple');

  assert.equal(filterCards(samples, '없는단어').length, 0);
});
