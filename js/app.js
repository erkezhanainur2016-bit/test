(function () {
  "use strict";

  const QUESTION_COUNT = 20;
  const LETTERS = ["A", "B", "C", "D", "E"];
  const RING_CIRCUMFERENCE = 326.73;

  const TEAMS = ["Топ 1", "Топ 2", "Топ 3", "Топ 4", "Топ 5"];
  const SPECIALTIES = [
    "Ақпараттық технологиялар",
    "Есептеу техникасы",
    "Бағдарламалау",
    "Желілік технологиялар",
    "Киберқауіпсіздік",
  ];

  const bank = window.QUESTIONS_BANK || [];

  const state = {
    student: { name: "", team: "", specialty: "" },
    questions: [],
    answers: [],
    currentIndex: 0,
  };

  const screens = {
    start: document.getElementById("screen-start"),
    quiz: document.getElementById("screen-quiz"),
    result: document.getElementById("screen-result"),
  };

  const formStart = document.getElementById("form-start");
  const inputName = document.getElementById("student-name");
  const selectTeam = document.getElementById("student-team");
  const selectSpecialty = document.getElementById("student-specialty");
  const startError = document.getElementById("start-error");
  const startErrorText = document.getElementById("start-error-text");

  const quizSpecialty = document.getElementById("quiz-specialty");
  const progressText = document.getElementById("quiz-progress-text");
  const progressFill = document.getElementById("progress-fill");
  const questionLabel = document.getElementById("question-label");
  const questionText = document.getElementById("question-text");
  const optionsForm = document.getElementById("options-form");
  const quizError = document.getElementById("quiz-error");
  const btnNext = document.getElementById("btn-next");

  const scoreRingFill = document.getElementById("score-ring-fill");
  const resultPercent = document.getElementById("result-percent");
  const resultCorrect = document.getElementById("result-correct");
  const resultName = document.getElementById("result-name");
  const resultTeam = document.getElementById("result-team");
  const resultSpecialty = document.getElementById("result-specialty");
  const btnRestart = document.getElementById("btn-restart");

  function shuffle(array) {
    const a = array.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function pickRandomQuestions(source, count) {
    const n = Math.min(count, source.length);
    const indices = source.map(function (_, i) {
      return i;
    });
    return shuffle(indices)
      .slice(0, n)
      .map(function (i) {
        return source[i];
      });
  }

  function fillSelect(select, items) {
    items.forEach(function (item) {
      const opt = document.createElement("option");
      opt.value = item;
      opt.textContent = item;
      select.appendChild(opt);
    });
  }

  function showScreen(name) {
    Object.keys(screens).forEach(function (key) {
      screens[key].classList.toggle("active", key === name);
    });
  }

  function setRingProgress(percent) {
    const offset = RING_CIRCUMFERENCE - (percent / 100) * RING_CIRCUMFERENCE;
    scoreRingFill.style.strokeDashoffset = String(offset);
  }

  function startQuiz() {
    const name = inputName.value.trim();
    const team = selectTeam.value;
    const specialty = selectSpecialty.value;

    startError.hidden = true;

    if (!name || !team || !specialty) {
      startErrorText.textContent = "Барлық өрістерді толтыру міндетті";
      startError.hidden = false;
      if (!name) inputName.focus();
      else if (!team) selectTeam.focus();
      else selectSpecialty.focus();
      return;
    }

    if (bank.length < QUESTION_COUNT) {
      startErrorText.textContent =
        "Сұрақтар базасы жеткіліксіз (" + bank.length + ")";
      startError.hidden = false;
      return;
    }

    state.student = { name: name, team: team, specialty: specialty };
    state.questions = pickRandomQuestions(bank, QUESTION_COUNT);
    state.answers = new Array(state.questions.length).fill(null);
    state.currentIndex = 0;

    quizSpecialty.textContent = specialty;
    showScreen("quiz");
    renderQuestion();
  }

  function updateProgress() {
    const idx = state.currentIndex;
    const total = state.questions.length;
    const pct = ((idx + 1) / total) * 100;

    progressText.textContent = idx + 1 + " / " + total;
    progressFill.style.width = pct + "%";
    questionLabel.textContent = "Сұрақ " + (idx + 1);
    btnNext.textContent = idx === total - 1 ? "Аяқтау" : "Келесі";
  }

  function renderQuestion() {
    const q = state.questions[state.currentIndex];
    const saved = state.answers[state.currentIndex];

    quizError.hidden = true;
    questionText.textContent = q.text;
    optionsForm.innerHTML = "";

    q.options.forEach(function (opt, i) {
      const label = document.createElement("label");
      label.className = "option-item" + (saved === i ? " selected" : "");
      label.setAttribute("for", "opt-" + i);

      const input = document.createElement("input");
      input.type = "radio";
      input.name = "answer";
      input.id = "opt-" + i;
      input.value = String(i);
      if (saved === i) input.checked = true;

      const span = document.createElement("span");
      span.className = "option-text";
      span.textContent = LETTERS[i] + ". " + opt;

      label.appendChild(input);
      label.appendChild(span);

      function selectOption() {
        state.answers[state.currentIndex] = i;
        optionsForm.querySelectorAll(".option-item").forEach(function (el) {
          el.classList.remove("selected");
        });
        label.classList.add("selected");
        quizError.hidden = true;
      }

      label.addEventListener("click", function (e) {
        if (e.target.tagName !== "INPUT") input.checked = true;
        selectOption();
      });

      input.addEventListener("change", selectOption);
      optionsForm.appendChild(label);
    });

    updateProgress();
  }

  function getSelectedAnswer() {
    const checked = optionsForm.querySelector('input[name="answer"]:checked');
    return checked ? parseInt(checked.value, 10) : null;
  }

  function goNext() {
    const selected = getSelectedAnswer();
    if (selected === null) {
      quizError.hidden = false;
      return;
    }
    state.answers[state.currentIndex] = selected;

    if (state.currentIndex < state.questions.length - 1) {
      state.currentIndex++;
      renderQuestion();
    } else {
      finishQuiz();
    }
  }

  function finishQuiz() {
    let correct = 0;
    state.questions.forEach(function (q, i) {
      if (state.answers[i] === q.correct) correct++;
    });

    const total = state.questions.length;
    const pct = Math.round((correct / total) * 100);

    resultPercent.textContent = pct + "%";
    resultCorrect.textContent = correct + " / " + total;
    resultName.textContent = state.student.name;
    resultTeam.textContent = state.student.team;
    resultSpecialty.textContent = state.student.specialty;

    setRingProgress(pct);
    showScreen("result");
  }

  function restart() {
    formStart.reset();
    startError.hidden = true;
    setRingProgress(0);
    showScreen("start");
    inputName.focus();
  }

  fillSelect(selectTeam, TEAMS);
  fillSelect(selectSpecialty, SPECIALTIES);
  setRingProgress(0);

  formStart.addEventListener("submit", function (e) {
    e.preventDefault();
    startQuiz();
  });

  btnNext.addEventListener("click", goNext);
  btnRestart.addEventListener("click", restart);
})();
