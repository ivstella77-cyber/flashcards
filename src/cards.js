// 라이트너 상자별 복습 간격 (일 단위) — SPEC 3.1
export const BOX_INTERVALS = {
  1: 1,
  2: 2,
  3: 4,
  4: 7,
  5: 14,
};

// 로컬 날짜 기준 'YYYY-MM-DD' 문자열 생성 (date는 호출부에서 전달) — SPEC 3.2, 4.2
export function formatLocalDate(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

// 'YYYY-MM-DD' 문자열에 일수를 더한 로컬 날짜 반환 (월/연도 넘김 안전, UTC 밀림 방지)
export function addDays(dateStr, days) {
  const [year, month, day] = String(dateStr).split('-').map(Number);
  const date = new Date(year, month - 1, day);
  date.setDate(date.getDate() + days);
  return formatLocalDate(date);
}

// 고유 카드 ID 생성 (배열 인덱스 미사용, timestamp는 호출부에서 전달) — SPEC 3.2
let idCounter = 0;
export function generateCardId(timestamp) {
  idCounter += 1;
  return `card-${timestamp}-${idCounter}`;
}

// 최초 방문 시 제공할 샘플 영어 단어 5장 — SPEC F8, 4.3 (Q7=B)
export function createSampleCards(today) {
  const samples = [
    ['apple', '사과'],
    ['habit', '습관'],
    ['focus', '집중하다'],
    ['review', '복습하다'],
    ['consistent', '꾸준한'],
  ];

  return samples.map(([front, back], idx) => ({
    id: `sample-${idx + 1}`,
    front,
    back,
    box: 1,
    nextReview: today,
    createdAt: today,
  }));
}

// 앞뒤 공백·대소문자를 무시하고 앞면 중복 여부를 확인 — SPEC 4.3 (Q2=A)
function hasDuplicateFront(cards, front) {
  const target = front.toLowerCase();
  return cards.some((card) => card.front.trim().toLowerCase() === target);
}

// 카드 추가 (공백 제거, 빈 문자열 및 중복 차단) — SPEC F1, 4.1, 4.3 (AC-1, AC-2)
export function addCard(cards, rawFront, rawBack, today, id) {
  const front = String(rawFront ?? '').trim();
  const back = String(rawBack ?? '').trim();

  if (!front || !back) {
    return { ok: false, cards, error: '앞면(영어 단어)과 뒷면(뜻)을 모두 입력해 주세요.' };
  }
  if (hasDuplicateFront(cards, front)) {
    return { ok: false, cards, error: '이미 등록된 단어입니다.' };
  }

  const newCard = { id, front, back, box: 1, nextReview: today, createdAt: today };
  return { ok: true, card: newCard, cards: [...cards, newCard] };
}

// 특정 ID의 카드 삭제 (원본 배열을 직접 수정하지 않음) — SPEC F3 (AC-3)
export function deleteCard(cards, id) {
  return cards.filter((card) => card.id !== id);
}

// 라이트너 규칙에 따라 카드 평가 (원본 객체 불변) — SPEC F6, 4.1 (Q1=B: 틀리면 오늘 유지)
export function gradeCard(card, isCorrect, today) {
  if (isCorrect) {
    const nextBox = Math.min(card.box + 1, 5);
    const interval = BOX_INTERVALS[nextBox];
    return {
      ...card,
      box: nextBox,
      nextReview: addDays(today, interval),
    };
  }

  // Q1=B: 틀리면 상자 1로 돌아가고 nextReview는 오늘로 유지 (세션 맨 뒤 재출제)
  return {
    ...card,
    box: 1,
    nextReview: today,
  };
}

// 오늘이거나 기한이 지난 복습 대상 카드만 상자 낮은 순(1→5)으로 선별 — SPEC F4, 4.2 (Q4=A)
export function getDueCards(cards, today) {
  return cards
    .filter((card) => card.nextReview <= today)
    .sort((a, b) => {
      if (a.box !== b.box) return a.box - b.box;
      return a.nextReview.localeCompare(b.nextReview);
    });
}

// 앞면 또는 뒷면에 검색어가 포함된 카드만 필터링 — SPEC F9, 4.3 (AC-11)
export function filterCards(cards, rawQuery = '') {
  const query = String(rawQuery ?? '').trim().toLowerCase();
  if (!query) return cards;

  return cards.filter(
    (card) =>
      card.front.toLowerCase().includes(query) ||
      card.back.toLowerCase().includes(query)
  );
}

// 상자 1~5별 카드 개수를 객체로 집계 (원본 배열 불변) — SPEC F10, 4.3 (AC-12)
export function countByBox(cards) {
  const counts = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
  for (const card of cards) {
    if (card.box >= 1 && card.box <= 5) {
      counts[card.box] += 1;
    }
  }
  return counts;
}

var DEBUG = true;