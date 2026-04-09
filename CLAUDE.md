# Pixel Quest — 2D 플랫포머 게임 에디터

## 프로젝트 개요
브라우저에서 돌아가는 2D 플랫포머 게임 에디터.
레벨을 만들고, 캐릭터를 그리고, 바로 플레이해볼 수 있다.

## 기술 스택
- Frontend: React 19 + Vite + TypeScript
- Backend: FastAPI + SQLite
- 테스트: Playwright (E2E), Vitest (단위)
- 상태관리: Zustand
- 스타일: Tailwind CSS

## 디렉토리 구조
frontend/          → React 앱
  src/
    components/    → UI 컴포넌트
    editors/       → 레벨 에디터, 스프라이트 에디터
    engine/        → 게임 런타임 엔진 (렌더링, 물리, 입력)
    stores/        → Zustand 상태 관리
    types/         → TypeScript 타입 정의
backend/           → FastAPI 서버
  api/             → API 라우트
  models/          → SQLAlchemy 모델
  services/        → 비즈니스 로직
tests/
  e2e/             → Playwright E2E 테스트
  unit/            → Vitest 단위 테스트

## 레이어 규칙 (위반 시 빌드 실패)
- engine/ 은 순수 로직만. React import 금지.
- stores/ 는 engine/ 을 호출할 수 있지만, engine/ 은 stores/ 를 모른다.
- editors/ 는 stores/ 를 통해서만 상태에 접근. engine/ 직접 호출 금지.
- components/ 는 editors/ 를 조합만 한다. 게임 로직 금지.

## 빌드 & 테스트 명령어
- `cd frontend && npm run dev` → 프론트 개발 서버
- `cd backend && uvicorn main:app --reload` → 백엔드 서버
- `npx playwright test` → Playwright E2E 테스트
- `npx vitest run` → Vitest 단위 테스트
- `npx vitest run tests/architecture.test.ts` → 레이어 규칙 검사

## 절대 하지 말 것
- 외부 CDN에서 에셋 다운로드하지 말 것
- engine/ 안에 React 코드 넣지 말 것
- TODO, FIXME, pass 같은 플레이스홀더 남기지 말 것
- 테스트 없이 기능 완료 표시하지 말 것
- canvas 대신 HTML div 기반 그리드로 타일맵 렌더링할 것 (Playwright 테스트 용이)
