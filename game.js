/* ------------------------------------------------------------------
   CONFIG — paste your Apps Script web-app URL here after deploying.
   See apps-script.gs + README-deploy.md for the 2-minute setup.
   Until this is set, the game runs but cannot record answers.
------------------------------------------------------------------ */
const CONFIG = {
  endpoint: "https://script.google.com/macros/s/AKfycbz6LmYvJgoy2Z6Gf1kea_PgruStqkgt_enOw8kjrg3vLmxeGHtt6dQ4M-trhPQvzg/exec"
};

const $ = (sel) => document.querySelector(sel);
const statusEl = $("#status");

let DATA = null;
let playerName = "";

// Fisher–Yates shuffle (returns a new array)
function shuffle(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

async function loadData() {
  try {
    const res = await fetch("game-data.json", { cache: "no-store" });
    DATA = await res.json();
  } catch (err) {
    setStatus("Could not load the game data. Refresh and try again.", true);
  }
}

function setStatus(msg, isError = false) {
  statusEl.textContent = msg || "";
  statusEl.classList.toggle("error", !!isError);
}

function buildQuiz() {
  const quiz = $("#quiz");
  const nameOptions = shuffle(DATA.names);

  quiz.innerHTML = DATA.questions.map((q) => {
    const opts = nameOptions
      .map((n) => `<option value="${n}">${n}</option>`)
      .join("");
    return `
      <div class="q" id="q-${q.id}" data-id="${q.id}">
        <div class="q-head">
          <span class="q-num">${q.id}</span>
          <span class="q-phrase">“${q.phrase}”</span>
        </div>
        <audio controls preload="none" src="snippets/${q.id}.mp3"></audio>
        <select aria-label="Who is speaking in clip ${q.id}?">
          <option value="" selected disabled>— pick who's speaking —</option>
          ${opts}
        </select>
      </div>`;
  }).join("");

  quiz.addEventListener("change", onAnswerChange);

  quiz.classList.remove("hidden");
  $("#quiz-actions").classList.remove("hidden");
  updateProgress();
}

function onAnswerChange(e) {
  if (e.target.tagName !== "SELECT") return;
  e.target.closest(".q").classList.add("answered");
  updateProgress();
}

function collectAnswers() {
  const answers = {};
  DATA.questions.forEach((q) => {
    const sel = $(`#q-${q.id} select`);
    if (sel.value) answers[q.id] = sel.value;
  });
  return answers;
}

function updateProgress() {
  const done = Object.keys(collectAnswers()).length;
  const total = DATA.questions.length;
  $("#progress").textContent = `${done} of ${total} answered`;
  $("#submit").disabled = done === 0;
}

async function submitAnswers() {
  const answers = collectAnswers();
  const total = DATA.questions.length;
  const done = Object.keys(answers).length;

  if (done < total) {
    const ok = confirm(`You've answered ${done} of ${total}. Submit anyway?`);
    if (!ok) return;
  }

  $("#submit").disabled = true;
  setStatus("Scoring your answers…");

  if (CONFIG.endpoint.startsWith("PASTE_")) {
    setStatus(
      "Recording isn't configured yet (no Apps Script URL set), so your answers can't be saved.",
      true
    );
    $("#submit").disabled = false;
    return;
  }

  try {
    const res = await fetch(CONFIG.endpoint, {
      method: "POST",
      // Plain-text body avoids a CORS preflight against Apps Script.
      body: JSON.stringify({ player: playerName, answers })
    });
    const data = await res.json();
    if (data.error) throw new Error(data.error);
    showThanks();
  } catch (err) {
    setStatus(
      "Couldn't save your answers (network or setup issue). Please try again.",
      true
    );
    $("#submit").disabled = false;
  }
}

function showThanks() {
  setStatus("");
  $("#quiz-actions").classList.add("hidden");

  // Lock the form so it reads as "submitted".
  DATA.questions.forEach((q) => {
    $(`#q-${q.id} select`).disabled = true;
  });

  const result = $("#result");
  result.innerHTML = `
    <div class="result-head">
      <h2>Thanks, ${escapeHtml(playerName)}! 🐟</h2>
      <p>Your guesses have been recorded. The answers will be revealed later — no peeking!</p>
    </div>`;
  result.classList.remove("hidden");
  result.scrollIntoView({ behavior: "smooth" });
}

function escapeHtml(s) {
  return s.replace(/[&<>"']/g, (c) => (
    { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]
  ));
}

// ---- wire up ----
$("#begin").addEventListener("click", () => {
  const name = $("#player").value.trim();
  if (!name) {
    setStatus("Please enter your name first.", true);
    return;
  }
  playerName = name;
  setStatus("");
  $("#start").classList.add("hidden");
  buildQuiz();
});

$("#submit").addEventListener("click", submitAnswers);

loadData();
