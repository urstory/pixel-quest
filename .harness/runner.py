#!/usr/bin/env python3
"""Pixel Quest 하네스 오케스트레이터
feature_list.json의 기능을 순서대로 Generator→Evaluator 루프로 구현합니다.
"""
import subprocess
import json
import time
import sys
from pathlib import Path

PROJECT_ROOT = Path(__file__).parent.parent
FEATURE_LIST = PROJECT_ROOT / "feature_list.json"
PROGRESS_FILE = PROJECT_ROOT / "progress.md"
RUN_LOG_FILE = PROJECT_ROOT / "run_log.json"
VERIFY_CMD = ["npx", "vitest", "run", "--reporter=verbose"]
MAX_RETRIES = 2


def run_claude(prompt: str, tools: list[str], capture: bool = False):
    """Claude Code CLI 파이프 모드로 세션 실행"""
    cmd = [
        "claude", "-p", prompt,
        "--allowedTools", ",".join(tools),
    ]
    if capture:
        result = subprocess.run(
            cmd, cwd=str(PROJECT_ROOT),
            capture_output=True, text=True, timeout=1200
        )
        return result.stdout
    return subprocess.run(cmd, cwd=str(PROJECT_ROOT), timeout=1200).returncode


def run_generator(task: dict, extra_context: str = "") -> None:
    """Generator: 코드 작성 (읽기+쓰기 권한)"""
    prompt = f"""CLAUDE.md를 먼저 읽고 프로젝트 규칙을 파악하세요.

feature_list.json의 {task['id']} 기능을 구현하세요.

제목: {task['title']}
설명: {task['description']}
수용 기준:
{json.dumps(task['acceptance_criteria'], ensure_ascii=False, indent=2)}

관련 파일: {', '.join(task['files'])}

규칙:
- TODO/FIXME 금지. 완전히 구현하세요.
- 단위 테스트를 tests/unit/ 에 함께 작성하세요.
- 기존 코드를 깨뜨리지 마세요.
- 완료 후 git add 및 git commit 하세요.
- CLAUDE.md의 레이어 규칙을 반드시 따르세요.
{extra_context}"""
    run_claude(prompt, ["Read", "Write", "Edit", "Bash", "Glob", "Grep"])


def run_evaluator(task: dict) -> str:
    """Evaluator: 검증 (읽기 전용 권한, stdout 캡처)"""
    prompt = f"""evaluator_prompt.md를 먼저 읽고 평가 규칙을 파악하세요.

{task['id']} 기능이 제대로 구현됐는지 검증하세요.

수용 기준:
{json.dumps(task['acceptance_criteria'], ensure_ascii=False, indent=2)}

평가 순서를 따르세요:
1. cd frontend && npx vitest run 실행
2. TODO/FIXME/pass 검색
3. acceptance_criteria 하나씩 확인 (개발 서버 띄우고 확인하거나, 코드 직접 읽어서 확인)
4. 테스트 품질 확인

VERDICT 형식으로 결과를 출력하세요."""
    return run_claude(prompt, ["Read", "Bash", "Glob", "Grep"], capture=True)


def update_progress(features: list, run_log: list) -> None:
    """progress.md 업데이트"""
    done = [f for f in features if f["status"] == "done"]
    blocked = [f for f in features if f["status"] == "blocked"]
    pending = [f for f in features if f["status"] == "pending"]

    lines = [
        "# Pixel Quest 진행 상황\n",
        f"## 마지막 업데이트: {time.strftime('%Y-%m-%d %H:%M')}\n",
        "## 완료된 기능",
    ]
    for f in done:
        lines.append(f"- [x] {f['id']}: {f['title']}")
    lines.append("\n## 블로커")
    for f in blocked:
        lines.append(f"- [ ] {f['id']}: {f['title']}")
    if not blocked:
        lines.append("- 없음")
    lines.append(f"\n## 남은 기능: {len(pending)}개")
    for f in pending[:5]:
        lines.append(f"- [ ] {f['id']}: {f['title']}")

    PROGRESS_FILE.write_text("\n".join(lines), encoding="utf-8")


def main():
    with open(FEATURE_LIST) as f:
        features = json.load(f)

    run_log = []

    for task in features:
        if task["status"] != "pending":
            continue

        # 의존성 확인
        deps = task.get("depends_on", [])
        dep_done = all(
            any(f2["id"] == dep and f2["status"] == "done" for f2 in features)
            for dep in deps
        )
        if not dep_done:
            continue

        print(f"\n{'='*60}")
        print(f"  {task['id']}: {task['title']}")
        print(f"{'='*60}")

        start = time.time()
        retries = 0

        # Generator 실행
        print(f"  [Generator] 구현 시작...")
        run_generator(task)

        # 빌드 검증 (최대 2회 재시도)
        for attempt in range(MAX_RETRIES):
            print(f"  [Verify] vitest 실행... (시도 {attempt + 1}/{MAX_RETRIES})")
            result = subprocess.run(
                VERIFY_CMD, cwd=str(PROJECT_ROOT / "frontend"),
                capture_output=True, text=True
            )
            if result.returncode == 0:
                print(f"  [Verify] PASS")
                break
            print(f"  [Verify] FAIL — 수정 시도")
            retries += 1
            run_claude(
                f"vitest 테스트가 실패했습니다. 에러를 수정하세요:\n{result.stdout[-2000:]}",
                ["Read", "Write", "Edit", "Bash"]
            )

        # Evaluator 실행
        print(f"  [Evaluator] 검증 시작...")
        verdict = run_evaluator(task)
        print(f"  [Evaluator] 결과:\n{verdict[-500:]}")

        # FAIL이면 피드백 전달 후 재시도
        if "OVERALL: FAIL" in verdict or "OVERALL: FAIL" in verdict.upper():
            print(f"  [Retry] FAIL — 피드백 전달 후 재시도...")
            retries += 1
            run_generator(task, extra_context=f"\n\n이전 평가에서 실패했습니다. 아래 피드백을 반영하세요:\n{verdict[-2000:]}")
            verdict = run_evaluator(task)
            print(f"  [Evaluator] 재검증:\n{verdict[-500:]}")

        # 결과 기록
        passed = "OVERALL: PASS" in verdict or "OVERALL: PASS" in verdict.upper()
        task["status"] = "done" if passed else "blocked"
        duration = time.time() - start

        status_icon = "✓" if passed else "✗"
        print(f"\n  → {status_icon} {task['id']}: {task['status']} ({duration:.0f}초, 재시도 {retries}회)")

        run_log.append({
            "id": task["id"],
            "title": task["title"],
            "duration_sec": round(duration),
            "generator_calls": 1 + retries,
            "evaluator_result": "PASS" if passed else "FAIL",
            "final_status": task["status"]
        })

        # 중간 저장
        with open(FEATURE_LIST, "w") as f:
            json.dump(features, f, ensure_ascii=False, indent=2)
        update_progress(features, run_log)

    # 최종 저장
    with open(RUN_LOG_FILE, "w") as f:
        json.dump(run_log, f, ensure_ascii=False, indent=2)

    # 요약
    print(f"\n{'='*60}")
    print(f"  실행 완료")
    print(f"{'='*60}")
    if run_log:
        pass_count = sum(1 for r in run_log if r["final_status"] == "done")
        total = len(run_log)
        avg_retries = sum(r["generator_calls"] for r in run_log) / total
        print(f"  통과율: {pass_count}/{total} ({pass_count/total:.0%})")
        print(f"  평균 Generator 호출: {avg_retries:.1f}회")
        print(f"  총 소요 시간: {sum(r['duration_sec'] for r in run_log)}초")
    else:
        print("  실행할 기능이 없습니다.")


if __name__ == "__main__":
    main()
