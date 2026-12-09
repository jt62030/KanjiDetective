const state = {
  words: [],
  pool: [],
  index: 0,
  selected: null,
  checked: false,
  reviewOnly: false,
  sessionAnswered: 0,
  sessionCorrect: 0,
  sessionMistakes: []
};

const $ = (id) => document.getElementById(id);
const storageKey = "kanjiDetectiveProgress";

function loadProgress() {
  try {
    return JSON.parse(localStorage.getItem(storageKey)) || { correct: 0, streak: 0, mistakes: [] };
  } catch {
    return { correct: 0, streak: 0, mistakes: [] };
  }
}
let progress = loadProgress();

function saveProgress() {
  localStorage.setItem(storageKey, JSON.stringify(progress));
  updateHeader();
  renderMistakes();
}

function updateHeader() {
  $("header-streak").textContent = progress.streak || 0;
  $("header-correct").textContent = progress.correct || 0;
  $("review-count").textContent = progress.mistakes.length;
}

function filteredWords() {
  const level = $("level-filter").value;
  let words = state.words.filter(word => level === "all" || word.level === level);
  if (state.reviewOnly) {
    const missed = new Set(progress.mistakes);
    words = words.filter(word => missed.has(word.id));
  }
  return words;
}

function startSet() {
  state.pool = filteredWords();
  state.index = 0;
  state.selected = null;
  state.checked = false;
  state.sessionAnswered = 0;
  state.sessionCorrect = 0;
  state.sessionMistakes = [];
  $("session-correct").textContent = "0";
  $("session-answered").textContent = "0";
  $("session-accuracy").textContent = "—";
  $("accuracy-bar").style.width = "0%";
  $("review-filter").setAttribute("aria-pressed", String(state.reviewOnly));
  $("review-filter").classList.toggle("active", state.reviewOnly);
  renderQuestion();
}

function renderQuestion() {
  const word = state.pool[state.index];
  if (!word) {
    renderFinished();
    return;
  }
  state.selected = null;
  state.checked = false;
  $("feedback").hidden = true;
  $("check-button").hidden = false;
  $("check-button").disabled = true;
  $("next-button").hidden = true;
  $("skip-button").hidden = false;
  $("question-counter").textContent = `CASE ${String(state.index + 1).padStart(2, "0")}`;
  $("question-level").textContent = word.level;
  $("question-number").textContent = `${String(state.index + 1).padStart(2, "0")} / ${String(state.pool.length).padStart(2, "0")}`;
  $("target-word").textContent = word.word;
  $("target-reading").textContent = word.reading;
  $("sentence").textContent = word.sentence;
  $("choices").innerHTML = "";
  const useJapanese = $("japanese-answers").checked;
  const displayedChoices = useJapanese ? word.choicesJa : word.choices;
  displayedChoices.forEach((choice, index) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "choice";
    button.dataset.index = index;
    button.innerHTML = `<span class="choice-key">${index + 1}</span><span></span>`;
    button.querySelector("span:last-child").textContent = choice;
    button.addEventListener("click", () => selectChoice(index));
    $("choices").appendChild(button);
  });
}

function selectChoice(index) {
  if (state.checked) return;
  state.selected = index;
  [...$("choices").children].forEach((button, i) => button.classList.toggle("selected", i === index));
  $("check-button").disabled = false;
}

function checkAnswer() {
  if (state.selected === null || state.checked) return;
  const word = state.pool[state.index];
  const isCorrect = word.choices[state.selected] === word.answer;
  state.checked = true;
  state.sessionAnswered++;
  if (isCorrect) {
    state.sessionCorrect++;
    progress.correct++;
    progress.streak++;
    progress.mistakes = progress.mistakes.filter(id => id !== word.id);
  } else {
    progress.streak = 0;
    if (!progress.mistakes.includes(word.id)) progress.mistakes.push(word.id);
    if (!state.sessionMistakes.includes(word.id)) state.sessionMistakes.push(word.id);
  }
  [...$("choices").children].forEach((button, i) => {
    button.disabled = true;
    if (word.choices[i] === word.answer) button.classList.add("correct");
    else if (i === state.selected) button.classList.add("incorrect");
  });
  const feedback = $("feedback");
  feedback.hidden = false;
  feedback.className = `feedback${isCorrect ? "" : " wrong"}`;
  const title = isCorrect ? "✓ Case solved!" : "Not quite — here's the clue.";
  feedback.innerHTML = "";
  const strong = document.createElement("strong");
  strong.textContent = title;
  const explanation = document.createElement("p");
  const useJapanese = $("japanese-answers").checked;
  const answerText = useJapanese ? word.answerJa : word.answer;
  explanation.textContent = `${word.word}（${word.reading}） — ${answerText}. ${word.explanation}`;
  const examples = document.createElement("span");
  examples.className = "example";
  examples.textContent = `例：${word.examples[0]}`;
  feedback.append(strong, explanation, examples);
  $("check-button").hidden = true;
  $("next-button").hidden = false;
  $("skip-button").hidden = true;
  updateSession();
  saveProgress();
}

function updateSession() {
  const accuracy = state.sessionAnswered ? Math.round(state.sessionCorrect / state.sessionAnswered * 100) : 0;
  $("session-correct").textContent = state.sessionCorrect;
  $("session-answered").textContent = state.sessionAnswered;
  $("session-accuracy").textContent = `${accuracy}%`;
  $("accuracy-bar").style.width = `${accuracy}%`;
  $("progress-note").textContent = state.sessionAnswered ? `${state.sessionCorrect} solved out of ${state.sessionAnswered} attempted.` : "Every question is another clue.";
}

function renderMistakes() {
  const container = $("mistake-list");
  container.innerHTML = "";
  const words = progress.mistakes.map(id => state.words.find(word => word.id === id)).filter(Boolean).slice(0, 5);
  if (!words.length) {
    const empty = document.createElement("p");
    empty.className = "empty-state";
    empty.textContent = "No mistakes yet. Keep investigating!";
    container.appendChild(empty);
    return;
  }
  words.forEach(word => {
    const item = document.createElement("div");
    item.className = "mistake-item";
    const name = document.createElement("strong");
    name.textContent = word.word;
    const level = document.createElement("span");
    level.textContent = word.level;
    item.append(name, level);
    container.appendChild(item);
  });
}

function renderFinished() {
  $("question-counter").textContent = "CASEFILE COMPLETE";
  $("question-level").textContent = "✓";
  $("target-word").textContent = "調査完了";
  $("target-reading").textContent = "ちょうさかんりょう";
  $("sentence").textContent = "今日も一歩、日本語の世界に近づいた。";
  $("choices").innerHTML = "";
  $("feedback").hidden = false;
  $("feedback").className = "feedback";
  const accuracy = state.sessionAnswered ? Math.round(state.sessionCorrect / state.sessionAnswered * 100) : 0;
  $("feedback").innerHTML = `<strong>You've finished this set!</strong><p>You solved ${state.sessionCorrect} out of ${state.sessionAnswered} attempted (${accuracy}%). ${state.sessionMistakes.length ? `${state.sessionMistakes.length} word(s) have been added to your review list.` : "Excellent work — no new mistakes!"}</p>`;
  $("check-button").hidden = true;
  $("next-button").hidden = false;
  $("next-button").textContent = "Start again →";
  $("skip-button").hidden = true;
  $("next-button").onclick = () => {
    $("next-button").onclick = nextQuestion;
    startSet();
  };
}

function nextQuestion() {
  state.index++;
  $("next-button").textContent = "Next case →";
  $("next-button").onclick = nextQuestion;
  renderQuestion();
}

function skipQuestion() {
  state.index++;
  renderQuestion();
}

$("check-button").addEventListener("click", checkAnswer);
$("next-button").addEventListener("click", nextQuestion);
$("skip-button").addEventListener("click", skipQuestion);
$("level-filter").addEventListener("change", startSet);
$("japanese-answers").addEventListener("change", () => {
  $("language-label").textContent = $("japanese-answers").checked ? "日本語" : "English";
  // Keep the current question and selection, but refresh the displayed option text.
  const selected = state.selected;
  renderQuestion();
  if (selected !== null) selectChoice(selected);
});
$("review-filter").addEventListener("click", () => {
  state.reviewOnly = !state.reviewOnly;
  startSet();
});

document.addEventListener("keydown", event => {
  if (["1", "2", "3", "4"].includes(event.key) && !state.checked) {
    selectChoice(Number(event.key) - 1);
  }
  if (event.key === "Enter" && !state.checked && state.selected !== null) checkAnswer();
  else if (event.key === "Enter" && state.checked) nextQuestion();
});

async function init() {
  try {
    const response = await fetch("data/vocabulary.json");
    if (!response.ok) throw new Error("Could not load vocabulary data.");
    state.words = await response.json();
    $("total-words").textContent = state.words.length;
    updateHeader();
    renderMistakes();
    startSet();
  } catch (error) {
    $("target-word").textContent = "Error";
    $("sentence").textContent = "The vocabulary file could not be loaded. Make sure you are running this site through a local web server or GitHub Pages.";
    console.error(error);
  }
}
init();
