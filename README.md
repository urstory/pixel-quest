# Pixel Quest — 하네스 엔지니어링으로 만든 2D 게임 에디터

> AI 에이전트가 사람 개입 없이 자동으로 만든 브라우저 기반 2D 플랫포머 게임 에디터입니다.
> 하네스 엔지니어링 실전 가이드의 예제 프로젝트입니다.

![Pixel Quest 레벨 에디터](docs/screenshots/editor.png)

## 이 프로젝트가 특별한 이유

이 코드는 **사람이 직접 작성하지 않았습니다.** 하네스 엔지니어링 방식으로 AI 에이전트(Claude Code)가 자동으로 구현했습니다.

- `runner.py`가 7개 기능을 순서대로 Generator→Evaluator 루프로 처리
- Generator가 코드를 짜고, Evaluator가 검증하고, 142개 테스트 전부 통과
- 7개 커밋, 재시도 0회, 플레이스홀더(TODO/FIXME) 0건

자세한 내용은 [하네스 엔지니어링 실전 가이드](https://www.fullstackfamily.com/@urstory/posts/14386) 블로그 글을 참고하세요.

## 기능

| 기능 | 설명 |
|------|------|
| 레벨 에디터 | 16x12 그리드에 타일을 배치하여 레벨 설계 |
| 타일 팔레트 | 잔디, 흙, 돌, 벽돌, 나무, 물, 용암, 모래 등 10종 타일 |
| 엔티티 배치 | 슬라임(적), 코인(아이템), 플레이어 스폰 포인트 배치 |
| 스프라이트 에디터 | 32x32 픽셀 캔버스에서 16색으로 스프라이트 그리기 |
| 플레이 테스트 | 에디터에서 바로 게임 실행. 이동, 점프, 충돌 처리 |
| 저장/불러오기 | 레벨을 JSON 파일로 내보내기/가져오기 |

## 게임 방법

### 레벨 에디터 (`/editor`)

1. **타일 배치**: 왼쪽 팔레트에서 타일을 선택하고 캔버스를 클릭하면 배치됩니다
2. **타일 삭제**: 캔버스에서 우클릭하면 해당 타일이 삭제됩니다
3. **엔티티 모드**: 상단의 '엔티티 모드' 버튼을 누르면 적(슬라임), 아이템(코인), 플레이어 스폰 포인트를 배치할 수 있습니다
4. **엔티티 삭제**: 배치된 엔티티를 클릭해서 선택한 뒤 Delete 키를 누르면 삭제됩니다
5. **전체 초기화**: 모든 타일과 엔티티를 한 번에 지웁니다

### 플레이 테스트

1. 레벨 에디터에서 **플레이어 스폰 포인트**를 반드시 배치하세요 (엔티티 모드 → 플레이어 스폰)
2. 바닥이 될 타일을 배치하세요 (안 하면 플레이어가 떨어집니다)
3. 오른쪽 상단의 **플레이** 버튼을 누르면 게임이 시작됩니다
4. 조작법:
   - **← → 화살표 키**: 좌우 이동
   - **↑ 화살표 키**: 점프
5. **에디터로 돌아가기** 버튼으로 다시 편집할 수 있습니다

### 스프라이트 에디터 (`/sprite`)

1. 왼쪽 색상 팔레트에서 색상을 선택합니다
2. 32x32 그리드의 셀을 클릭하면 선택한 색상으로 칠해집니다
3. 우클릭하면 해당 픽셀이 투명(지움)이 됩니다

### 저장/불러오기

- **저장**: 상단의 '저장' 버튼 → JSON 파일이 다운로드됩니다
- **불러오기**: '불러오기' 버튼 → JSON 파일을 선택하면 레벨이 복원됩니다

## 설치 및 실행

```bash
# 클론
git clone https://github.com/urstory/pixel-quest.git
cd pixel-quest

# 프론트엔드 의존성 설치
cd frontend
npm install

# 개발 서버 실행
npm run dev
```

브라우저에서 http://localhost:5173 으로 접속합니다.

## 하네스 구조

이 프로젝트의 하네스 파일들입니다. AI 에이전트가 게임을 만들 수 있었던 환경입니다.

```
pixel-quest/
├── CLAUDE.md                  ← 에이전트가 읽는 프로젝트 지도
├── feature_list.json          ← 기능 목록 + 수용 기준 + 테스트 단계
├── evaluator_prompt.md        ← Evaluator 에이전트 지시서
├── progress.md                ← 세션 간 인수인계 문서
├── .harness/
│   └── runner.py              ← Generator↔Evaluator 자동 루프 오케스트레이터
├── frontend/                  ← React + Vite + TypeScript
│   └── src/
│       ├── editors/           ← 레벨 에디터, 스프라이트 에디터, 플레이 모드
│       ├── engine/            ← 게임 엔진 (물리, 충돌) — React 의존 없음
│       ├── stores/            ← Zustand 상태 관리
│       └── components/        ← UI 컴포넌트 (Navbar)
└── tests/                     ← 142개 테스트
    └── unit/
```

### 하네스를 직접 돌려보려면

```bash
# runner.py로 자동 루프 실행 (Claude Code CLI 필요)
python3 .harness/runner.py
```

feature_list.json의 기능들을 하나씩 Generator→Evaluator 루프로 처리합니다.
자세한 원리는 [블로그 글](https://www.fullstackfamily.com/@urstory/posts/14386)을 참고하세요.

## 기술 스택

- **Frontend**: React 19 + Vite + TypeScript
- **상태관리**: Zustand
- **스타일**: Tailwind CSS
- **테스트**: Vitest (142개 단위 테스트)
- **하네스**: Claude Code CLI + Python 오케스트레이터

## 라이선스

MIT
