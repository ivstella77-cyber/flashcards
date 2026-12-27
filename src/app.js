import {
  addCard,
  deleteCard,
  filterCards,
  createSampleCards,
  formatLocalDate,
} from './cards.js';

// SPEC 3.3: localStorage 저장 키
const STORAGE_KEY = 'flashcards_v1';

const cardForm = document.getElementById('cardForm');
const frontInput = document.getElementById('frontInput');
const backInput = document.getElementById('backInput');
const formMessage = document.getElementById('formMessage');
const cardCount = document.getElementById('cardCount');
const searchInput = document.getElementById('searchInput');
const cardList = document.getElementById('cardList');
const emptyMessage = document.getElementById('emptyMessage');

// 저장소에서 카드 불러오기 — SPEC F8, 4.3 (Q7=B)
function loadCards() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    // 키가 전혀 없을 때(최초 방문)만 샘플 카드 5장 생성
    if (raw === null) {
      const samples = createSampleCards(formatLocalDate());
      localStorage.setItem(STORAGE_KEY, JSON.stringify(samples));
      return samples;
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

// 카드 배열을 localStorage에 안전하게 저장 — SPEC 4.3
function saveCards(nextCards) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(nextCards));
  } catch {
    showMessage('저장 공간에 접근할 수 없어 변경 사항이 저장되지 않았습니다.');
  }
}

function showMessage(text) {
  formMessage.textContent = text;
}

let cards = loadCards();
let searchQuery = '';

// F2·F3·F9: 카드 목록을 화면에 그리기
function render() {
  const visibleCards = filterCards(cards, searchQuery);
  const hasQuery = searchQuery.trim().length > 0;
  cardList.innerHTML = '';

  visibleCards.forEach((card) => {
    const li = document.createElement('li');
    li.className = 'card-item';

    const content = document.createElement('div');
    content.className = 'card-content';

    const words = document.createElement('div');
    words.className = 'card-words';

    const frontEl = document.createElement('span');
    frontEl.className = 'card-front';
    frontEl.textContent = card.front;

    const backEl = document.createElement('span');
    backEl.className = 'card-back';
    backEl.textContent = card.back;

    words.appendChild(frontEl);
    words.appendChild(backEl);

    const meta = document.createElement('div');
    meta.className = 'card-meta';

    const boxBadge = document.createElement('span');
    boxBadge.className = 'box-badge';
    boxBadge.textContent = `상자 ${card.box}`;

    const reviewDate = document.createElement('span');
    reviewDate.textContent = `다음 복습: ${card.nextReview}`;

    meta.appendChild(boxBadge);
    meta.appendChild(reviewDate);

    content.appendChild(words);
    content.appendChild(meta);

    // F3: 삭제 버튼 (confirm 확인창 표시 — Q3=A)
    const deleteBtn = document.createElement('button');
    deleteBtn.type = 'button';
    deleteBtn.className = 'delete-btn';
    deleteBtn.textContent = '삭제';
    deleteBtn.addEventListener('click', () => handleDelete(card));

    li.appendChild(content);
    li.appendChild(deleteBtn);
    cardList.appendChild(li);
  });

  cardCount.textContent = hasQuery
    ? `${visibleCards.length} / ${cards.length}장`
    : `${cards.length}장`;

  if (visibleCards.length === 0) {
    emptyMessage.style.display = 'block';
    emptyMessage.textContent = hasQuery
      ? '검색 결과가 없습니다.'
      : '등록된 카드가 없습니다. 위에서 새 카드를 추가해 보세요.';
  } else {
    emptyMessage.style.display = 'none';
  }
}

// F9: 검색창 실시간 입력 처리
searchInput.addEventListener('input', () => {
  searchQuery = searchInput.value;
  render();
});

// F1: 카드 추가 처리
cardForm.addEventListener('submit', (event) => {
  event.preventDefault();
  const result = addCard(cards, frontInput.value, backInput.value, formatLocalDate());

  if (!result.ok) {
    showMessage(result.error);
    return;
  }

  cards = result.cards;
  saveCards(cards);
  showMessage('');
  frontInput.value = '';
  backInput.value = '';
  frontInput.focus();
  render();
});

// 다시 입력 시작 시 오류 문구 숨김
[frontInput, backInput].forEach((input) => {
  input.addEventListener('input', () => {
    if (formMessage.textContent) {
      showMessage('');
    }
  });
});

// F3: 카드 삭제 처리 (Q3=A 확인창)
function handleDelete(card) {
  const confirmed = window.confirm(`"${card.front}" 카드를 삭제할까요?`);
  if (!confirmed) return;

  cards = deleteCard(cards, card.id);
  saveCards(cards);
  render();
}

render();
