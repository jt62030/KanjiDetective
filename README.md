# 字探偵

A static Japanese vocabulary detective quiz built with HTML, CSS and vanilla JavaScript.

## Run locally
Because the app loads its vocabulary from a JSON file using `fetch()`, open it through a local web server rather than double-clicking `index.html`.

For example, with Python installed:
```bash
python -m http.server 8000
```
Then visit http://localhost:8000.

You can also use the Live Server extension in Visual Studio Code.

## Deploy to GitHub Pages
1. Create a GitHub repository and upload all files, keeping the folder structure.
2. Open the repository's **Settings → Pages**.
3. Choose **Deploy from a branch**.
4. Select the `main` branch and `/ (root)`, then save.
5. Wait for the deployment and open the URL GitHub provides.

## Add vocabulary
Edit `data/vocabulary.json`, then run:

```bash
python scripts/build-vocabulary.py
```

The script updates the generated `data/vocabulary.js` bundle used by the browser. Do not edit the generated JavaScript file directly. Each entry should include an English and Japanese set of answer choices. The correct answer must exactly match one of the four choices in each language.

```json
{
  "id": "v031",
  "word": "見逃す",
  "reading": "みのがす",
  "sentence": "大事な場面を見逃してしまった。",
  "answer": "To miss or overlook something",
  "choices": [
    "To miss or overlook something",
    "To deliberately avoid someone",
    "To remember something",
    "To discover something"
  ],
  "answerJa": "重要な場面や情報に気づかない",
  "choicesJa": [
    "重要な場面や情報に気づかない",
    "誰かと意図的に会わないようにする",
    "何かを思い出す",
    "何かを発見する"
  ],
  "explanation": "見逃す means to fail to see or notice something.",
  "examples": ["その映画を見逃した。", "小さな変化を見逃さないで。"]
}
```

Japanese answer choices should explain the meaning without repeating the word under investigation. JLPT level and category fields are no longer used by the interface.

## Daily case and streak
The Case of the Day rotates to a new vocabulary item each local calendar day. A day counts toward the streak when the user submits an answer to that daily case. Replaying it on the same day does not increase the streak again. Missing a calendar day resets the consecutive-day streak.

## Progress
Progress is stored in the browser's `localStorage`. It is local to that browser/device and is not synchronised between devices. Clearing browser data will reset it. Existing solved-question and mistake data from the previous version is migrated automatically; the old question-based streak is not carried over.
