---
allowed-tools: Bash(git status:*), Bash(git diff:*), Bash(git add:*), Bash(git commit:*)
description: CLAUDE.md의 커밋 컨벤션에 맞춰 변경사항을 커밋
argument-hint: [선택: 추가 설명]
---

## 현재 상태

- Staged/unstaged 상태: !`git status`
- 변경 내용: !`git diff HEAD`

## 작업

1. 위 변경사항을 분석해서 어떤 종류의 변경인지 파악해라 (`feat`, `fix`, `chore`, `docs`, `style`, `refactor`, `test` 중 하나).
2. CLAUDE.md의 커밋 메시지 컨벤션(`<type>: <설명>`, 한글, 명령형)에 맞춰 커밋 메시지를 작성해라.
3. 변경사항 중 `.env.local`이나 API 키로 보이는 내용이 포함되어 있으면 절대 커밋하지 말고 사용자에게 경고해라.
4. 여러 종류의 변경이 섞여 있으면(예: 기능 추가 + 문서 수정) 커밋을 분리할지 사용자에게 먼저 물어봐라.
5. 문제 없으면 `git add`와 `git commit`을 실행해라. 커밋 메시지에 $ARGUMENTS가 있으면 참고해서 설명에 반영해라.
6. 커밋 완료 후 커밋 해시와 메시지를 요약해서 보여줘라.
