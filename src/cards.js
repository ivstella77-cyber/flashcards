// 라이트너 상자별 복습 간격 (일 단위) — SPEC 3.1
export const BOX_INTERVALS = {
  1: 1,
  2: 2,
  3: 4,
  4: 7,
  5: 14,
};

// 로컬 날짜 기준 'YYYY-MM-DD' 문자열 생성 — SPEC 3.2, 4.2
export function formatLocalDate(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

// 고유 카드 ID 생성 (배열 인덱스 미사용) — SPEC 3.2
let idCounter = 0;
export function generateCardId() {
  idCounter += 1;
  return `card-${Date.now()}-${idCounter}`;
}

// 최초 방문 시 제공할 샘플 영어 단어 5장 — SPEC F8, 4.3 (Q7=B)
export function createSampleCards(today = formatLocalDate()) {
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

// 카드 추가 (공백 제거, 빈 문자열 및 중복 차단) — SPEC F1, 4.1, 4.3 (AC-1, AC-2)
export function addCard(cards, rawFront, rawBack, today = formatLocalDate(), id = generateCardId()) {
  const front = String(rawFront ?? '').trim();
  const back = String(rawBack ?? '').trim();

  if (!front || !back) {
    return {
      ok: false,
      cards,
      error: '앞면(영어 단어)과 뒷면(뜻)을 모두 입력해 주세요.',
    };
  }

  // 앞뒤 공백·대소문자를 무시하고 앞면 중복 검사 — SPEC 4.3 (Q2=A)
  const isDuplicate = cards.some(
    (card) => card.front.trim().toLowerCase() === front.toLowerCase()
  );
  if (isDuplicate) {
    return {
      ok: false,
      cards,
      error: '이미 등록된 단어입니다.',
    };
  }

  const newCard = {
    id,
    front,
    back,
    box: 1,
    nextReview: today,
    createdAt: today,
  };

  return {
    ok: true,
    card: newCard,
    cards: [...cards, newCard],
  };
}

// 특정 ID의 카드 삭제 (원본 배열을 직접 수정하지 않음) — SPEC F3 (AC-3)
export function deleteCard(cards, id) {
  return cards.filter((card) => card.id !== id);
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
