import json
from pathlib import Path


root = Path(__file__).resolve().parents[1]
json_path = root / "data" / "vocabulary.json"
js_path = root / "data" / "vocabulary.js"

vocabulary = json.loads(json_path.read_text(encoding="utf-8"))
serialized = json.dumps(vocabulary, ensure_ascii=False, separators=(",", ":"))
js_path.write_text(f"window.vocabularyData = {serialized};\n", encoding="utf-8")

print(f"Generated {js_path.relative_to(root)} from {json_path.relative_to(root)}")
