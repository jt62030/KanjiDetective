# Japanese Vocabulary Detective

A static Japanese vocabulary quiz built with HTML, CSS and vanilla JavaScript.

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
Edit `data/vocabulary.json`. Each entry should follow this shape:

```json
{
  "id": "v031",
  "word": "見逃す",
  "reading": "みのがす",
  "level": "N2",
  "category": "context",
  "sentence": "大事な場面を見逃してしまった。",
  "answer": "To miss or overlook something",
  "choices": [
    "To miss or overlook something",
    "To deliberately avoid someone",
    "To remember something",
    "To discover something"
  ],
  "explanation": "見逃す means to fail to see or notice something.",
  "examples": [
    "その映画を見逃した。",
    "小さな変化を見逃さないで。"
  ]
}
```

Valid levels: `N3`, `N2`, `N1`.

Valid categories: `everyday`, `context`, `advanced`, `idiom`, `confusable`.

The `answer` text must exactly match one of the four strings in `choices`.

## Progress
Progress is stored in the browser's `localStorage`. It is local to that browser/device and is not synchronised between devices. Clearing browser data will reset it.
