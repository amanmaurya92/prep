# Data & JSON Schemas

## 1. DSA Question (`content/dsa/sheets/questions.json`)

Each entry in `questions.json` is an object:

```json
{
  "id": "two-sum",
  "name": "Two Sum",
  "platform": "LeetCode",
  "url": "https://leetcode.com/problems/two-sum/",
  "difficulty": "Easy",
  "topic": "Arrays & Hashing",
  "subtopic": "Hash Map",
  "solutionPath": "solutions/dsa/arrays/two-sum.cpp"
}
```

- `id`: Stable, unique kebab-case identifier (never change once progress is recorded).
- `platform`: `LeetCode` | `Codeforces` | `GeeksforGeeks` | `HackerRank` | `AtCoder` | `Other`
- `difficulty`: `Easy` | `Medium` | `Hard`
- `solutionPath`: Optional relative path from repository root.

## 2. DSA Sheet (`content/dsa/sheets/<sheet-id>.json`)

```json
{
  "id": "blind-75",
  "name": "Blind 75",
  "description": "Core 75 interview problems.",
  "topicOrder": ["Arrays & Hashing", "Two Pointers"],
  "questionIds": ["two-sum", "valid-anagram"]
}
```

You can also include an optional `"questions": [...]` array directly inside a custom sheet JSON if you prefer self-contained custom sheets.

## 3. LocalStorage Progress (`intern-practice:progress:v1`)

```json
{
  "version": 1,
  "profile": {
    "objective": "...",
    "currentPhase": "..."
  },
  "priorities": [],
  "deadlines": [],
  "studySessions": [],
  "questionProgress": {
    "two-sum": {
      "questionId": "two-sum",
      "status": "Solved",
      "nextRevisionDate": "2027-01-15",
      "lastUpdated": "2026-12-16T14:30:00.000Z",
      "notes": "Use hash map for O(n) time.",
      "attempts": [
        {
          "id": "...",
          "date": "2026-12-16",
          "timeTakenMinutes": 15,
          "attemptNumber": 1,
          "hintsNeeded": false,
          "mistakes": "",
          "notes": "Clean pass",
          "nextRevisionDate": "2027-01-15",
          "statusAfterAttempt": "Solved"
        }
      ]
    }
  },
  "activities": []
}
```
