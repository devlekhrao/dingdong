# Help Centre & Article Publishing Guide

## 15-Digit Non-Sequential `docId`s
Every Help Centre article is assigned a **15-digit random numeric `docId`** (e.g., `574047304429005`) via `crypto.randomInt(100_000_000_000_000, 999_999_999_999_999)` in `help-center/backend/src/server.ts`.

- **Why**: Keeps URLs language-agnostic and non-guessable.

## Publishing a New Article
```bash
curl -X POST http://localhost:4000/articles \
  -H "Content-Type: application/json" \
  -d '{
    "category": "Manage your account",
    "title": "How to enable two-factor authentication",
    "body": ["Go to Settings > Security and enable 2FA."]
  }'
```
The API returns the newly generated `docId`, and the article is immediately live at `http://localhost:5174/<docId>`.
