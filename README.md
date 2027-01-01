# 플래시카드 (Flashcards) / フラッシュカード (Flashcards)

[![CI](https://github.com/ivstella77-cyber/flashcards/actions/workflows/ci.yml/badge.svg)](https://github.com/ivstella77-cyber/flashcards/actions/workflows/ci.yml)

라이트너(Leitner) 학습법을 이용해 영어 단어와 뜻을 오늘 복습할 카드 중심으로 효율적으로 학습하는 단일 페이지 웹 앱입니다.  
ライトナー（Leitner）学習法を使い、英単語と意味を「今日復習するカード」中心に効率よく学習できるシングルページWebアプリです。

---

## 데모 및 스크린샷 / デモ・スクリーンショット

- **데모 링크 (GitHub Pages) / デモリンク (GitHub Pages)**: *(추후 작성 / 後日追加予定)*
- **스크린샷 / スクリーンショット**:

> *(추후 작성 / 後日追加予定)*

---

## 주요 기능 (`SPEC.md` F1~F10) / 主な機能 (`SPEC.md` F1〜F10)

| ID | 기능 (한국어 / 日本語) | 설명 / 説明 |
|---|---|---|
| **F1** | 카드 추가 / カード追加 | 앞면(영어 단어)과 뒷면(뜻) 등록, 빈 입력·중복 차단 / 表面（英単語）と裏面（意味）の登録、空入力・重複の防止 |
| **F2** | 카드 목록 조회 / カード一覧表示 | 전체 카드의 앞·뒷면, 상자 번호(1~5), 다음 복습일 표시 / 全カードの表・裏、ボックス番号（1〜5）、次回復習日の表示 |
| **F3** | 카드 삭제 / カード削除 | `confirm()` 확인창을 거친 안전한 삭제 / `confirm()` 確認ダイアログによる安全な削除 |
| **F4** | 오늘 복습 대상 선별 / 本日の復習対象抽出 | `nextReview <= 오늘`인 카드를 상자 낮은 순(1 → 5)으로 표시 / `nextReview <= 今日` のカードをボックス昇順（1 → 5）で表示 |
| **F5** | 학습 모드 — 카드 뒤집기 / 学習モード（カードめくり） | 카드 클릭으로 앞면 ↔ 뒷면 전환 / カードクリックによる表・裏の切り替え |
| **F6** | 학습 모드 — 평가 / 学習モード（評価） | 알아요(상자 +1, 최대 5) / 몰라요(상자 1 초기화·세션 맨 뒤 재출제) / 「わかる」（ボックス+1、最大5）・「わからない」（ボックス1へ戻し末尾へ再配置）の評価 |
| **F7** | 라이트너 상태 표시 / ライトナー状態の表示 | 오늘 남은 복습 카드 수와 상자별(1~5) 카드 수 표시 / 本日の残り復習数とボックス別（1〜5）カード数の表示 |
| **F8** | 영구 저장 및 초기 샘플 / 永続保存と初期サンプル | `localStorage`(`flashcards_v1`) 자동 저장, 최초 방문 시 샘플 5장 제공 / `localStorage`(`flashcards_v1`) 自動保存、初回訪問時のサンプル5枚提供 |
| **F9** | 카드 검색 / カード検索 | 앞면·뒷면 대소문자·공백 무시 실시간 검색 / 表面・裏面を対象とした大文字小文字・空白無視のリアルタイム検索 |
| **F10** | 상자별 카드 수 통계 / ボックス別カード数統計 | 목록 영역에 상자 1~5별 카드 수 실시간 요약 (`countByBox`) / 一覧エリアでのボックス1〜5別カード数のリアルタイム集計（`countByBox`） |

---

## 기술 스택 / 技術スタック

| 구분 / 区分 | 기술 / 技術 | 용도 / 用途 |
|---|---|---|
| 마크업 / マークアップ | HTML5 | 화면 구조 / 画面構造 |
| 스타일 / スタイル | CSS3 | 레이아웃 및 카드 뒤집기 스타일 / レイアウトとカードめくりスタイル |
| 로직 / ロジック | JavaScript (ES Modules) | 순수 로직(`src/cards.js`)과 화면 처리(`src/app.js`) 분리 / 純粋ロジック（`src/cards.js`）と画面処理（`src/app.js`）の分離 |
| 저장소 / ストレージ | Web Storage (`localStorage`) | 브라우저 내 카드·학습 기록 영구 저장 / ブラウザ内でのカード・学習記録の永続保存 |
| 테스트 / テスト | Node.js `node:test` | 핵심 로직 단위 테스트 / コアロジックの単体テスト |
| 린트 / リント | ESLint 10 (flat config) | 코드 품질 검사 및 커스텀 규칙 적용 / コード品質検査とカスタムルール適用 |
| 자동화 / 自動化 | GitHub Actions | `main` push 및 PR마다 테스트·린트 자동 실행 / `main` へのpush・PRごとのテスト・リント自動実行 |

> 실행용 외부 라이브러리(`dependencies`)는 사용하지 않으며, 개발 도구(`devDependencies`)로만 ESLint를 사용합니다.  
> 実行用の外部ライブラリ（`dependencies`）は使用せず、開発ツール（`devDependencies`）としてのみ ESLint を使用しています。

---

## 품질에 대한 노력 / 品質への取り組み

- **단위 테스트 (`node:test`) / 単体テスト (`node:test`)**  
  핵심 로직(`src/cards.js`)을 DOM·`localStorage`와 분리된 순수 함수로 작성해 `npm test`로 검증합니다. (`test/` 폴더 내 16개 테스트)  
  コアロジック（`src/cards.js`）を DOM・`localStorage` から分離した純粋関数として実装し、`npm test` で検証しています。（`test/` 内 16 件のテスト）
- **ESLint 10 및 커스텀 규칙 / ESLint 10 とカスタムルール**  
  `eslint.config.js`를 통해 코드 스타일과 잠재적 오류를 검사하며, 순수 로직 파일에서 현재 시각을 직접 호출하지 못하도록 `eslint-rules/no-current-time.js` 커스텀 규칙을 적용했습니다.  
  `eslint.config.js` でコードスタイルと潜在的なエラーを検査し、純粋ロジック内で現在時刻を直接呼び出さないよう `eslint-rules/no-current-time.js` のカスタムルールを適用しています。
- **Stop 훅 (자동 검사) / Stop フック（自動チェック）**  
  `.agents/hooks/stop-check.mjs`를 설정해 작업 종료 전 자동으로 `npm test`와 `npm run lint`가 실행되도록 했습니다.  
  `.agents/hooks/stop-check.mjs` を設定し、作業終了前に自動で `npm test` と `npm run lint` が実行されるようにしています。
- **GitHub Actions CI**  
  `.github/workflows/ci.yml`을 통해 `main` 브랜치 push와 Pull Request마다 `npm ci` 후 `npm run check`(`npm test && npm run lint`)를 자동 실행합니다.  
  `.github/workflows/ci.yml` により、`main` ブランチへの push と Pull Request ごとに `npm ci` の後、`npm run check`（`npm test && npm run lint`）を自動実行しています。

---

## 💡 고민한 점 / 工夫・悩んだ点

- **로컬에서 고쳐도 push 전에는 CI가 잡아준다는 점**: `src/cards.js`에 남은 `var DEBUG = true;` 때문에 GitHub Actions에서 `no-var`, `no-unused-vars` 에러가 났고, 로컬 수정 후 반드시 커밋·푸시까지 해야 통과한다는 걸 직접 경험했습니다.
- **ローカル修正とプッシュの大切さを実感した経験**: `src/cards.js` に残っていた `var DEBUG = true;` が原因で GitHub Actions でエラーになり、ローカルで直した後はコミット・プッシュまでしないと自動検査を通らないことを実感しました。

- **헷갈리는 동작을 먼저 정하고 개발하기**: "몰라요"를 눌렀을 때 다시 출제할지, 중복 단어를 막을지, 삭제할 때 확인창을 띄울지 같은 세부 규칙을 `SPEC.md`에 먼저 확정해 두어 개발 중 방향이 흔들리지 않았습니다.
- **迷いやすい仕様を先に決めてから実装する工夫**: 「わからない」を押したときの再出題や、重複登録の防止、削除時の確認ダイアログといった細かなルールを先に `SPEC.md` で確定させたことで、迷わず開発を進められました。

---

## 실행 방법 / 実行方法

ES 모듈을 사용하므로 로컬 웹 서버를 통해 실행합니다.  
ES モジュールを使用しているため、ローカル Web サーバー経由で実行します。

```bash
# 1) 저장소 내려받기 / リポジトリのクローン
git clone https://github.com/ivstella77-cyber/flashcards.git
cd flashcards

# 2) 개발 도구 설치 (테스트·린트용) / 開発ツールのインストール（テスト・リント用）
npm install

# 3) 로컬 웹 서버 실행 / ローカル Web サーバーの起動
npx serve .
```

브라우저에서 안내된 주소(기본 `http://localhost:3000`)로 접속하면 사용할 수 있습니다.  
ブラウザで表示されたアドレス（デフォルト `http://localhost:3000`）にアクセスすると利用できます。

```bash
# 테스트 실행 / テスト実行
npm test

# 린트 검사 / リント実行
npm run lint

# 테스트 + 린트 한 번에 실행 / テストとリントを一括実行
npm run check
```
