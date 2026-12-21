
if (sessionStorage.getItem("token") !== "true" || !sessionStorage.getItem("user")) {
  window.location.replace("../login/login.html");
}

const currentUser = JSON.parse(sessionStorage.getItem("user"));

if (currentUser.hasTakenExam === true) {
  window.location.replace("../result/result.html");
}

const questionNumber = document.getElementById("question-number");
const questionText = document.getElementById("question-text");
const answersContainer = document.getElementById("answers-container");
const nextBtn = document.getElementById("next-btn");
const preBtn = document.getElementById("prev-btn");
const subBtn = document.getElementById("submit-btn");
const markBtn = document.getElementById("mark-btn");
const paletteGrid = document.getElementById("palette-grid");
const timeDisplay = document.querySelector(".time");

let currentQuestionIndex = 0;
const userAnswers = {};
const markedQuestions = {};

/* ---------- TIMER ---------- */

const EXAM_DURATION_SECONDS = 30 * 60;
const EXAM_DURATION_MS = EXAM_DURATION_SECONDS * 1000;

const examStartKey = `examStartTime_${currentUser.email}_1`;

if (!localStorage.getItem(examStartKey)) {
  localStorage.setItem(examStartKey, Date.now().toString());
}

let timerInterval;
let timerStarted = false;

/* ---------- EXIT PROTECTION ---------- */

let isSubmitting = false;
let exitModalOpen = false;
let confirmedLeave = false;
let examStarted = false;

/* ---------- TIMER FUNCTIONS ---------- */

function startTimer() {
  if (timerStarted) return;
  timerStarted = true;

  updateTimerDisplay();

  timerInterval = setInterval(function () {
    updateTimerDisplay();
  }, 1000);
}

function updateTimerDisplay() {
  const startTime = Number(localStorage.getItem(examStartKey));

  const elapsedTime = Date.now() - startTime;

  const remainingTime = Math.max(
    0,
    Math.ceil((EXAM_DURATION_MS - elapsedTime) / 1000)
  );

  const minutes = String(Math.floor(remainingTime / 60)).padStart(2, "0");
  const seconds = String(remainingTime % 60).padStart(2, "0");

  timeDisplay.textContent = `◷ ${minutes}:${seconds}`;

  if (remainingTime <= 30) {
    timeDisplay.classList.add("time-danger");
  } else {
    timeDisplay.classList.remove("time-danger");
  }

  if (remainingTime <= 0 && !isSubmitting) {
    clearInterval(timerInterval);
    showTimeUpModal();
  }
}

/* ---------- QUESTION DISPLAY ---------- */

function displayQuestion() {
  const currentQuestion = questions[currentQuestionIndex];
  const questionNum = String(currentQuestionIndex + 1).padStart(2, "0");

  questionNumber.textContent = `QUESTION ${questionNum}`;
  questionText.textContent = currentQuestion.question;
  answersContainer.innerHTML = "";

  currentQuestion.options.forEach((option, index) => {
    const letter = String.fromCharCode(65 + index);
    const label = document.createElement("label");
    label.classList.add("answer");

    const input = document.createElement("input");
    input.type = "radio";
    input.name = "answer";
    input.value = option;

    if (userAnswers[currentQuestion.id] === option) {
      input.checked = true;
    }

    input.addEventListener("change", () => {
      userAnswers[currentQuestion.id] = option;
      updatePalette();
      updateSubmitButton();
    });

    const answerLetter = document.createElement("span");
    answerLetter.classList.add("answer-letter");
    answerLetter.textContent = letter;

    const answerText = document.createElement("span");
    answerText.textContent = option;

    label.append(input, answerLetter, answerText);
    answersContainer.appendChild(label);
  });

  preBtn.style.display = currentQuestionIndex === 0 ? "none" : "";
  nextBtn.style.display = currentQuestionIndex === questions.length - 1 ? "none" : "";

  updateMarkButton();
  updatePalette();
  updateSubmitButton();
}

function updateMarkButton() {
  const currentQuestion = questions[currentQuestionIndex];

  if (markedQuestions[currentQuestion.id]) {
    markBtn.classList.add("active");
    markBtn.textContent = "⚑ Marked for Review";
  } else {
    markBtn.classList.remove("active");
    markBtn.textContent = "⚑ Mark for Review";
  }
}

markBtn.addEventListener("click", () => {
  const currentQuestion = questions[currentQuestionIndex];

  markedQuestions[currentQuestion.id] = !markedQuestions[currentQuestion.id];

  updateMarkButton();
  updatePalette();
});

/* ---------- QUESTION PALETTE ---------- */

function buildPalette() {
  paletteGrid.innerHTML = "";

  questions.forEach((q, index) => {
    const btn = document.createElement("button");

    btn.type = "button";
    btn.className = "palette-btn";
    btn.textContent = index + 1;

    btn.addEventListener("click", () => {
      currentQuestionIndex = index;
      displayQuestion();
    });

    paletteGrid.appendChild(btn);
  });
}

function updatePalette() {
  const buttons = paletteGrid.querySelectorAll(".palette-btn");

  buttons.forEach((btn, index) => {
    const q = questions[index];

    btn.className = "palette-btn";

    if (index === currentQuestionIndex) {
      btn.classList.add("current");
    }

    if (markedQuestions[q.id]) {
      btn.classList.add("marked");
    } else if (userAnswers[q.id]) {
      btn.classList.add("answered");
    }
  });
}

function updateSubmitButton() {
  const answeredCount = questions.filter(
    (question) => userAnswers[question.id]
  ).length;

  const allAnswered = answeredCount === questions.length;

  subBtn.disabled = !allAnswered;
}

/* ---------- NEXT / PREVIOUS ---------- */

nextBtn.addEventListener("click", () => {
  if (currentQuestionIndex === questions.length - 1) return;

  currentQuestionIndex++;
  displayQuestion();
});

preBtn.addEventListener("click", () => {
  if (currentQuestionIndex === 0) return;

  currentQuestionIndex--;
  displayQuestion();
});

/* ---------- SUBMIT HANDLER ---------- */

subBtn.addEventListener("click", () => {
  showSubmitModal();
});

/* ---------- FINISH EXAM ---------- */



function finishExam() {
    if (isSubmitting) return;

    isSubmitting = true;

    clearInterval(timerInterval);
    clearInterval(timeupInterval);

    // Calculate score
    let score = 0;

    questions.forEach((question) => {
        if (userAnswers[question.id] === question.correctAnswer) {
            score++;
        }
    });

    // Get current logged-in user
    const currentUser = JSON.parse(
        sessionStorage.getItem("user")
    );

    if (!currentUser) {
        console.error("User not found in sessionStorage");
        isSubmitting = false;
        return;
    }

    // Get all users
    const users = JSON.parse(
        localStorage.getItem("users")
    ) || [];

    // Find current user
    const userIndex = users.findIndex(
        (user) =>
            user.email.trim().toLowerCase() ===
            currentUser.email.trim().toLowerCase()
    );

    if (userIndex === -1) {
        console.error("User not found in localStorage");
        isSubmitting = false;
        return;
    }

    const user = users[userIndex];

    // Initialize attempts if not found
    user.attempts ||= [];

    // Create new result
    const result = {
        examId: 1,
        score: score,
        totalQuestions: questions.length,
        percentage: Math.round(
            (score / questions.length) * 100
        ),
        isCompleted: true,
        answers: { ...userAnswers },
        completedAt: new Date().toISOString()
    };

    // Find existing attempt
    const existingAttemptIndex = user.attempts.findIndex(
        (attempt) => attempt.examId === 1
    );

    // Update existing attempt or add new one
    if (existingAttemptIndex !== -1) {
        user.attempts[existingAttemptIndex] = result;
    } else {
        user.attempts.push(result);
    }

    // Update exam status
    user.hasTakenExam = true;

    // Save user data
    users[userIndex] = user;

    localStorage.setItem(
        "users",
        JSON.stringify(users)
    );

    sessionStorage.setItem(
        "user",
        JSON.stringify(user)
    );

    // Remove exam timer
    localStorage.removeItem(examStartKey);

    // Exit fullscreen
    if (document.fullscreenElement) {
        document.exitFullscreen().catch(() => {});
    }

    // Navigate to result page
    window.location.replace("../result/result.html");
}



/* ---------- CUSTOM SUBMIT MODAL ---------- */

function createSubmitModal() {
  const modal = document.createElement("div");

  modal.id = "submit-modal";

  modal.innerHTML = `
    <div class="submit-modal-overlay">
      <div class="submit-modal-box">
        <div class="submit-modal-icon">📝</div>
        <h3>Submit your exam?</h3>
        <p>Once submitted, you cannot change your answers.</p>

        <div class="submit-modal-buttons">
          <button type="button" class="submit-cancel-btn" id="submit-cancel-btn">
            Cancel
          </button>

          <button type="button" class="submit-confirm-btn" id="submit-confirm-btn">
            Submit Exam
          </button>
        </div>
      </div>
    </div>
  `;

  document.body.appendChild(modal);
}

createSubmitModal();

const submitModal = document.getElementById("submit-modal");
const submitCancelBtn = document.getElementById("submit-cancel-btn");
const submitConfirmBtn = document.getElementById("submit-confirm-btn");

function showSubmitModal() {
  submitModal.classList.add("visible");
}

function hideSubmitModal() {
  submitModal.classList.remove("visible");
}

submitCancelBtn.addEventListener("click", function () {
  hideSubmitModal();
});

submitConfirmBtn.addEventListener("click", function () {
  hideSubmitModal();
  finishExam();
});

/* ---------- CUSTOM EXIT MODAL ---------- */

function createExitModal() {
  const modal = document.createElement("div");

  modal.id = "exit-modal";

  modal.innerHTML = `
    <div class="exit-modal-overlay">
      <div class="exit-modal-box">
        <div class="exit-modal-icon">⚠️</div>

        <h3>Stay in the exam</h3>
        <p>Leaving the exam or exiting fullscreen will submit your attempt immediately.</p>
        <div class="exit-modal-buttons">
          <button type="button" class="exit-stay-btn" id="exit-stay-btn">Stay & Continue</button>
          <button type="button" class="exit-leave-btn" id="exit-leave-btn">Leave & Submit</button>
        </div>
      </div>
    </div>
  `;

  document.body.appendChild(modal);
}

createExitModal();

const exitModal = document.getElementById("exit-modal");
const exitStayBtn = document.getElementById("exit-stay-btn");
const exitLeaveBtn = document.getElementById("exit-leave-btn");

function showExitModal() {
  exitModalOpen = true;
  exitModal.classList.add("visible");
}

function hideExitModal() {
  exitModalOpen = false;
  exitModal.classList.remove("visible");
}

exitStayBtn.addEventListener("click", function () {
  hideExitModal();
  history.pushState(null, "", location.href);
  requestExamFullscreen();
});

exitLeaveBtn.addEventListener("click", function () {
  hideExitModal();
  confirmedLeave = true;
  finishExam();
});

/* ---------- CUSTOM TIME-UP MODAL (AUTO-SUBMIT) ---------- */

function createTimeUpModal() {
  const modal = document.createElement("div");

  modal.id = "timeup-modal";

  modal.innerHTML = `
    <div class="timeup-modal-overlay">
      <div class="timeup-modal-box">
        <div class="timeup-modal-icon">⏰</div>
        <h3>Time is up!</h3>
        <p>Your exam is being submitted automatically…</p>
        <div class="timeup-countdown" id="timeup-countdown">3</div>
      </div>
    </div>
  `;

  document.body.appendChild(modal);
}

createTimeUpModal();

const timeupModal = document.getElementById("timeup-modal");
const timeupCountdown = document.getElementById("timeup-countdown");

let timeupInterval;

function showTimeUpModal() {
  timeupModal.classList.add("visible");

  let secondsLeft = 3;

  timeupCountdown.textContent = secondsLeft;

  timeupInterval = setInterval(function () {
    secondsLeft--;

    timeupCountdown.textContent = secondsLeft;

    if (secondsLeft <= 0) {
      clearInterval(timeupInterval);
      finishExam();
    }
  }, 1000);
}

/* ---------- FULLSCREEN HELPERS ---------- */

function requestExamFullscreen() {
  const el = document.documentElement;
  if (el.requestFullscreen) {
    return el.requestFullscreen().catch(() => {});
  } else if (el.webkitRequestFullscreen) {
    el.webkitRequestFullscreen();
    return Promise.resolve();
  }
  return Promise.resolve();
}

/* ---------- START MODAL WIRING ---------- */

const startModal = document.getElementById("start-modal");
const startConfirmBtn = document.getElementById("start-confirm-btn");

startConfirmBtn.addEventListener("click", async function () {
  // This click is the user gesture that unlocks fullscreen
  await requestExamFullscreen();

  startModal.style.display = "none";
  examStarted = true;
  startTimer();
});

/* ---------- AUTO-SUBMIT ON TAB SWITCH / PAGE HIDDEN ---------- */

document.addEventListener("visibilitychange", () => {
  if (isSubmitting || !examStarted) return;

  if (document.hidden) {
    confirmedLeave = true;
    finishExam();
  }
});

/* ---------- FULLSCREEN EXIT → EXIT MODAL ---------- */

document.addEventListener("fullscreenchange", () => {
  if (isSubmitting || !examStarted) return;
  if (!document.fullscreenElement && !exitModalOpen) {
    showExitModal();
  }
});

/* ---------- WINDOW BLUR → AUTO-SUBMIT ---------- */

window.addEventListener("blur", function () {
  if (isSubmitting || !examStarted) return;
  confirmedLeave = true;
  finishExam();
});

/* ---------- INTERCEPT BACK / FORWARD ---------- */

history.pushState(null, "", location.href);

window.addEventListener("popstate", function () {
  if (isSubmitting) return;

  history.pushState(null, "", location.href);

  if (!exitModalOpen) {
    showExitModal();
  }
});

/* ---------- INTERCEPT RELOAD / CLOSE ---------- */

window.addEventListener("beforeunload", function (event) {
  if (isSubmitting || confirmedLeave) return;

  event.preventDefault();
  event.returnValue = "";
});


// If the page is actually unloading (refresh/close/path change confirmed),
// submit the attempt so the single-try exam isn't lost.
window.addEventListener("pagehide", function () {
  if (isSubmitting) return;

  confirmedLeave = true;
  submitOnExit();
});


function submitOnExit() {
    if (isSubmitting) return;

    isSubmitting = true;

    let score = 0;

    questions.forEach((question) => {
        if (userAnswers[question.id] === question.correctAnswer) {
            score++;
        }
    });

    const currentUser = JSON.parse(
        sessionStorage.getItem("user")
    );

    if (!currentUser) return;

    const users = JSON.parse(
        localStorage.getItem("users")
    ) || [];

    const userIndex = users.findIndex(
        (user) =>
            user.email.trim().toLowerCase() ===
            currentUser.email.trim().toLowerCase()
    );

    if (userIndex === -1) return;

    const user = users[userIndex];

    user.attempts ||= [];

    const result = {
        examId: 1,
        score: score,
        totalQuestions: questions.length,
        percentage: Math.round(
            (score / questions.length) * 100
        ),
        isCompleted: true,
        answers: { ...userAnswers },
        completedAt: new Date().toISOString()
    };

    const existingAttemptIndex = user.attempts.findIndex(
        (attempt) => attempt.examId === 1
    );

    if (existingAttemptIndex !== -1) {
        user.attempts[existingAttemptIndex] = result;
    } else {
        user.attempts.push(result);
    }

    user.hasTakenExam = true;

    users[userIndex] = user;

    localStorage.setItem("users", JSON.stringify(users));
    sessionStorage.setItem("user", JSON.stringify(user));

    localStorage.removeItem(examStartKey);
}


/* ---------- BLOCK RIGHT CLICK & KEYBOARD ---------- */

// Block right-click context menu everywhere on the exam page
document.addEventListener("contextmenu", function (event) {
  event.preventDefault();
});

// Block keyboard input + shortcuts.
document.addEventListener("keydown", function (event) {
  if (isSubmitting) return;

  const key = event.key;

  if (key === "Escape" || key === "Esc") {
    event.preventDefault();
    event.stopPropagation();
    return;
  }

  if (event.metaKey) {
    event.preventDefault();
    event.stopPropagation();
    return;
  }

  if (event.ctrlKey || event.altKey) {
    event.preventDefault();
    event.stopPropagation();
    return;
  }

  event.preventDefault();
  event.stopPropagation();
}, true);

document.addEventListener("keypress", function (event) {
  if (isSubmitting) return;
  event.preventDefault();
}, true);

document.addEventListener("keyup", function (event) {
  if (isSubmitting) return;

  if (event.key === "Escape" || event.key === "Esc" || event.metaKey) {
    event.preventDefault();
    event.stopPropagation();
    return;
  }

  event.preventDefault();
}, true);

/* ---------- START ---------- */

buildPalette();
displayQuestion();
updateTimerDisplay();

window.addEventListener("pageshow", function (event) {
  if (event.persisted) {
    window.location.reload();
  }
});