# 🗂️ 플래시카드 (Flashcards)

**라이트너(Leitner) 학습법**을 이용해 영어 단어와 뜻을 효율적으로 암기·복습할 수 있는 단일 페이지 웹 앱입니다.
실행용 외부 라이브러리(`dependencies`) 없이 **HTML · CSS · JavaScript(ES Modules) · `localStorage`**만으로 구현했으며, 핵심 로직을 분리해 Node.js 내장 테스트(`node --test`)로 검증합니다.

---

## 프로젝트 소개

외우고 싶은 영어 단어(앞면)와 뜻(뒷면)을 카드로 등록하면, 앱이 **오늘 복습할 카드만 골라 학습 순서대로** 보여줍니다.
처음 방문하면 기본 샘플 단어 5장이 자동으로 제공되어 바로 체험해 볼 수 있습니다.

### 라이트너(Leitner) 학습법이란?

잘 아는 단어는 천천히, 헷갈리는 단어는 자주 복습해서 기억을 오래 유지하는 학습 방법입니다.
이 앱은 카드를 1번부터 5번까지의 상자에 나누어 관리합니다.

| 상자 | 복습 간격 | 이동 규칙 |
|---|---|---|
| **상자 1** | 1일 | 새 카드의 시작 위치 / **"몰라요"** 선택 시 여기로 돌아옴 |
| **상자 2** | 2일 | 상자 1에서 **"알아요"** 선택 시 이동 |
| **상자 3** | 4일 | 상자 2에서 **"알아요"** 선택 시 이동 |
| **상자 4** | 7일 | 상자 3에서 **"알아요"** 선택 시 이동 |
| **상자 5** | 14일 | 최대 상자 (**"알아요"**를 눌러도 상자 5 유지, 14일 뒤 복습) |

- **알아요**: 상자가 1단계 올라가고(최대 5), 해당 상자의 복습 간격만큼 다음 복습일이 미뤄집니다.
- **몰라요**: 어느 상자에 있든 상자 1로 돌아가며, 오늘 학습 세션의 맨 뒤로 다시 배치됩니다.

---

## 주요 기능 (`SPEC.md` F1~F10)

| ID | 기능 | 설명 |
|---|---|---|
| **F1** | 카드 추가 | 앞면(영어 단어)·뒷면(뜻) 등록, 공백·빈 입력 및 중복 단어(공백·대소문자 무시) 차단 |
| **F2** | 카드 목록 조회 | 전체 카드의 앞·뒷면, 상자 번호(1~5), 다음 복습 예정일 표시 |
| **F3** | 카드 삭제 | `confirm()` 확인창을 거친 안전한 삭제 |
| **F4** | 오늘 복습 선별 | `nextReview <= 오늘`인 카드만 상자 낮은 순(1 → 5)으로 출제 |
| **F5** | 카드 뒤집기 | 클릭 또는 키보드(`Enter`/`Space`)로 앞면 ↔ 뒷면 전환 |
| **F6** | 평가하기 | 뒤집기 여부와 상관없이 **알아요** / **몰라요** 버튼으로 라이트너 상자·복습일 갱신 |
| **F7** | 라이트너 상태 표시 | 오늘 복습할 카드 수와 상자 1~5별 카드 개수 표시 |
| **F8** | 영구 저장 & 샘플 | `localStorage`(`flashcards_v1`) 자동 저장, 최초 방문 시 샘플 단어 5장 기본 제공 |
| **F9** | 카드 검색 | 앞면·뒷면 대소문자·공백 무시 실시간 검색 |
| **F10** | 목록 상자별 통계 | 카드 목록 영역에 `"상자1: N장, 상자2: N장, ..."` 요약 표시 (`countByBox` 사용) |

---

## 빠른 시작

ES 모듈(`<script type="module">`)은 로컬 웹 서버로 열어야 정상 동작합니다.

```bash
# 로컬 웹 서버 실행 (기본 주소: http://localhost:3000)
npx serve .
```

브라우저에서 안내된 주소(예: `http://localhost:3000`)로 접속하면 바로 사용할 수 있습니다.

---

## 테스트 및 코드 검사

```bash
# 단위 테스트 실행 (Node.js 내장 node --test)
npm test

# ESLint 코드 검사 및 자동 수정
npm run lint
npm run lint:fix

# 테스트 + 린트 한 번에 실행
npm run check
```

> 참고: 개발 도구로만 ESLint(`devDependencies`)를 사용하며, 앱 실행에 필요한 외부 라이브러리는 없습니다.

---

## 폴더 구조

```text
flashcards/
├── index.html                  # 화면 뼈대 (학습 모드 · 상태 패널 · 추가 · 목록 · 검색)
├── style.css                   # 스타일 (CSS 변수 팔레트 · 플립 카드 · 반응형)
├── package.json                # 스크립트 및 devDependencies (ESLint 10)
├── eslint.config.js            # ESLint 10 flat config
├── .gitignore                  # node_modules, 비밀 값, 로그 등 제외
├── eslint-rules/
│   └── no-current-time.js      # 순수 로직 내 현재 시각 직접 호출 금지 커스텀 규칙
├── src/
│   ├── cards.js                # 순수 로직 (DOM · localStorage 접근 금지)
│   └── app.js                  # 화면 처리 (DOM · 이벤트 · localStorage · sessionQueue)
├── test/
│   ├── cards.test.js           # 추가·삭제·검색·샘플·날짜 테스트
│   ├── grade.test.js           # gradeCard 라이트너 규칙 테스트
│   └── box-stats.test.js       # countByBox 통계 테스트
├── SPEC.md                     # 명세서 (단일 기준 문서, F1~F10 / AC-1~12)
├── AGENTS.md                   # 에이전트 작업 규칙 및 완료의 정의(DoD)
└── .agents/
    ├── rules/                  # 보안 · 코드 스타일 · 커밋 메시지 규칙
    ├── skills/                 # 새 기능 추가 표준 절차 (add-feature)
    ├── hooks.json              # PreToolUse / Stop 훅 연결 설정
    └── hooks/                  # 위험 명령 차단 및 자동 검사 훅
```

---

## 개발 방식 및 주요 이력

이 프로젝트는 **SDD(스펙 주도 개발) · TDD(테스트 주도 개발) · 에이전트 하네스(규칙·스킬·ESLint·훅)**를 적용해 개발했습니다.

- **`071d12f`** — 명세서 `SPEC.md` 확정 (데이터 모델, 라이트너 규칙, `Q1~Q7`, `AC-1~11`)
- **`f4a6cd5`** — 에이전트 작업 규칙 `AGENTS.md` 추가
- **PR #7 (`7012943`)** — 카드 추가·삭제·목록 표시(`F1~F3`) 및 `src/cards.js` 순수 로직 분리
- **PR #12 (`ade010f`)** — `SPEC.md` F9 추가 및 실시간 카드 검색 구현
- **PR #13 (`687598f`)** — 학습 모드(`F4~F7`, `sessionQueue`) 완성 및 Chrome 브라우저 AC 검증
- **PR #14 (`f08f80c`)** — 조건부 규칙 3종, ESLint 10 flat config, `innerHTML` 제거 및 리팩터링
- **`049b708` (`feat/eslint-no-current-time`)** — `F10` 상자별 카드 수 통계, `add-feature` 스킬, `guard.mjs` / `stop-check.mjs` 훅, `no-current-time` 커스텀 ESLint 규칙 추가

---

## 작성자

- **김효은** (한국외국어대학교 융합일본지역학과)
- GitHub: https://github.com/ivstella77-cyber/flashcards
