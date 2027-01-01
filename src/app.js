import {
  addCard,
  countByBox,
  deleteCard,
  filterCards,
  createSampleCards,
  formatLocalDate,
  generateCardId,
  getDueCards,
  gradeCard,
} from './cards.js';

// 현재 로컬 날짜('YYYY-MM-DD')를 호출부에서만 생성해 cards.js에 전달
function getToday() {
  return formatLocalDate(new Date());
}

// SPEC 3.3: localStorage 저장 키
const STORAGE_KEY = 'flashcards_v1';

// 학습 모드 요소 (F4·F5·F6·F7)
const dueCountEl = document.getElementById('dueCount');
const studyBoxBadge = document.getElementById('studyBoxBadge');
const studyActive = document.getElementById('studyActive');
const studyEmpty = document.getElementById('studyEmpty');
const flashcardBtn = document.getElementById('flashcard');
const flashcardSide = document.getElementById('flashcardSide');
const flashcardText = document.getElementById('flashcardText');
const wrongBtn = document.getElementById('wrongBtn');
const correctBtn = document.getElementById('correctBtn');

const cardForm = document.getElementById('cardForm');
const frontInput = document.getElementById('frontInput');
const backInput = document.getElementById('backInput');
const formMessage = document.getElementById('formMessage');
const cardCount = document.getElementById('cardCount');
const listBoxStats = document.getElementById('listBoxStats');
const searchInput = document.getElementById('searchInput');
const cardList = document.getElementById('cardList');
const emptyMessage = document.getElementById('emptyMessage');

// 저장소에서 카드 불러오기 — SPEC F8, 4.3 (Q7=B)
function loadCards() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    // 키가 전혀 없을 때(최초 방문)만 샘플 카드 5장 생성
    if (raw === null) {
      const samples = createSampleCards(getToday());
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
let isFlipped = false;
// 현재 세션의 복습 대기열 (Q1=B: "몰라요" 시 맨 뒤로 재출제)
let sessionQueue = getDueCards(cards, getToday()).map((card) => card.id);

// 세션 복습 대기열을 오늘 복습 대상과 동기화 (Q1=B)
function syncSessionQueue(dueCards) {
  const dueIds = new Set(dueCards.map((card) => card.id));
  sessionQueue = sessionQueue.filter((id) => dueIds.has(id));
  dueCards.forEach((card) => {
    if (!sessionQueue.includes(card.id)) {
      sessionQueue.push(card.id);
    }
  });
}

// 상자 1~5별 카드 개수 표시 (F7·F10 — src/cards.js의 countByBox 재사용)
function renderBoxStats() {
  const counts = countByBox(cards);
  const summary = [];
  for (let box = 1; box <= 5; box += 1) {
    document.getElementById(`boxCount${box}`).textContent = String(counts[box]);
    summary.push(`상자${box}: ${counts[box]}장`);
  }
  listBoxStats.textContent = summary.join(', ');
}

// F4·F5·F6·F7: 라이트너 상태 및 학습 모드 렌더링 (src/cards.js의 getDueCards 재사용)
function renderStudyMode() {
  const dueCards = getDueCards(cards, getToday());
  syncSessionQueue(dueCards);
  dueCountEl.textContent = `${sessionQueue.length}장`;
  renderBoxStats();

  if (sessionQueue.length === 0) {
    studyActive.hidden = true;
    studyEmpty.hidden = false;
    studyBoxBadge.textContent = '';
    return;
  }

  const currentCard = dueCards.find((card) => card.id === sessionQueue[0]);
  studyActive.hidden = false;
  studyEmpty.hidden = true;
  studyBoxBadge.textContent = `상자 ${currentCard.box}`;
  flashcardBtn.classList.toggle('flipped', isFlipped);
  flashcardSide.textContent = isFlipped ? '뒷면 (뜻)' : '앞면 (영어)';
  flashcardText.textContent = isFlipped ? currentCard.back : currentCard.front;
}

// 텍스트 DOM 요소 생성 도우미 (XSS 방지: textContent만 사용)
function createTextEl(tag, className, text) {
  const el = document.createElement(tag);
  if (className) el.className = className;
  el.textContent = text;
  return el;
}

// 카드 한 장의 DOM 요소 생성 (XSS 방지: createElement·textContent 사용)
function createCardElement(card) {
  const li = document.createElement('li');
  li.className = 'card-item';

  const content = document.createElement('div');
  content.className = 'card-content';

  const words = document.createElement('div');
  words.className = 'card-words';
  words.append(
    createTextEl('span', 'card-front', card.front),
    createTextEl('span', 'card-back', card.back)
  );

  const meta = document.createElement('div');
  meta.className = 'card-meta';
  meta.append(
    createTextEl('span', 'box-badge', `상자 ${card.box}`),
    createTextEl('span', '', `다음 복습: ${card.nextReview}`)
  );
  content.append(words, meta);

  const deleteBtn = createTextEl('button', 'delete-btn', '삭제');
  deleteBtn.type = 'button';
  deleteBtn.addEventListener('click', () => handleDelete(card));

  li.append(content, deleteBtn);
  return li;
}

// F2·F3·F9: 카드 목록을 화면에 그리기 (innerHTML 미사용)
function renderCardList() {
  const visibleCards = filterCards(cards, searchQuery);
  const hasQuery = searchQuery.trim().length > 0;
  cardList.replaceChildren(...visibleCards.map(createCardElement));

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

function render() {
  renderStudyMode();
  renderCardList();
}

// F5: 카드 클릭 시 앞면 ↔ 뒷면 뒤집기
flashcardBtn.addEventListener('click', () => {
  isFlipped = !isFlipped;
  renderStudyMode();
});

// F6: 알아요/몰라요 평가 (반드시 src/cards.js의 gradeCard, getDueCards 재사용)
function handleGrade(isCorrect) {
  const today = getToday();
  const dueCards = getDueCards(cards, today);
  if (dueCards.length === 0 || sessionQueue.length === 0) return;

  const currentId = sessionQueue[0];
  const currentCard = dueCards.find((card) => card.id === currentId);
  if (!currentCard) return;

  const updatedCard = gradeCard(currentCard, isCorrect, today);
  cards = cards.map((card) => (card.id === currentId ? updatedCard : card));

  // Q1=B: 맞히면 오늘 세션에서 제거, 틀리면 맨 뒤로 다시 배치
  sessionQueue = isCorrect
    ? sessionQueue.slice(1)
    : [...sessionQueue.slice(1), currentId];

  isFlipped = false;
  saveCards(cards);
  render();
}

correctBtn.addEventListener('click', () => handleGrade(true));
wrongBtn.addEventListener('click', () => handleGrade(false));

// F9: 검색창 실시간 입력 처리
searchInput.addEventListener('input', () => {
  searchQuery = searchInput.value;
  renderCardList();
});

// F1: 카드 추가 처리
cardForm.addEventListener('submit', (event) => {
  event.preventDefault();
  const result = addCard(
    cards,
    frontInput.value,
    backInput.value,
    getToday(),
    generateCardId(Date.now())
  );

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
  isFlipped = false;
  saveCards(cards);
  render();
}

render();
