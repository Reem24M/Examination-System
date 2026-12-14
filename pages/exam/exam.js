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
let timeLeft = EXAM_DURATION_SECONDS;
let timerInterval;

/* ---------- EXIT PROTECTION ---------- */
let isSubmitting = false;
let exitModalOpen = false;

function startTimer() {
  updateTimerDisplay();

  timerInterval = setInterval(function () {
    timeLeft--;
    updateTimerDisplay();

    if (timeLeft <= 0) {
      clearInterval(timerInterval);
      showTimeUpModal();
    }
  }, 1000);
}

function updateTimerDisplay() {
  const minutes = String(Math.floor(timeLeft / 60)).padStart(2, "0");
  const seconds = String(timeLeft % 60).padStart(2, "0");
  timeDisplay.textContent = `◷ ${minutes}:${seconds}`;

  if (timeLeft <= 30) {
    timeDisplay.classList.add("time-danger");
  } else {
    timeDisplay.classList.remove("time-danger");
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
  const unansweredQuestions = questions.filter(
    (question) => !userAnswers[question.id]
  );

  if (unansweredQuestions.length > 0) {
    alert("Please answer all questions first.");
    return;
  }

  showSubmitModal();
});

/* ---------- FINISH EXAM ---------- */

function finishExam() {
  isSubmitting = true;
  clearInterval(timerInterval);

  let score = 0;

  questions.forEach((question) => {
    if (userAnswers[question.id] === question.correctAnswer) {
      score++;
    }
  });

  const currentUser = JSON.parse(sessionStorage.getItem("user"));
  if (!currentUser) {
    alert("Please login first");
    return;
  }

  const users = JSON.parse(localStorage.getItem("users")) || [];

  const userIndex = users.findIndex(
    (user) => user.email.toLowerCase() === currentUser.email.toLowerCase()
  );

  if (userIndex === -1) {
    alert("User not found");
    return;
  }

  const user = users[userIndex];
  user.attempts ||= [];

  const result = {
    examId: 1,
    score: score,
    totalQuestions: questions.length,
    percentage: (score / questions.length) * 100,
    isCompleted: true,
    answers: userAnswers
  };

  user.attempts.push(result);
  user.hasTakenExam = true;

  localStorage.setItem("users", JSON.stringify(users));
  sessionStorage.setItem("user", JSON.stringify(user));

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
          <button type="button" class="submit-cancel-btn" id="submit-cancel-btn">Cancel</button>
          <button type="button" class="submit-confirm-btn" id="submit-confirm-btn">Submit Exam</button>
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

/* ---------- CUSTOM EXIT MODAL (Back / Forward) ---------- */

function createExitModal() {
  const modal = document.createElement("div");
  modal.id = "exit-modal";
  modal.innerHTML = `
    <div class="exit-modal-overlay">
      <div class="exit-modal-box">
        <div class="exit-modal-icon">⚠️</div>
        <h3>Leave the exam?</h3>
        <p>If you leave now, your exam will be submitted immediately.</p>
        <div class="exit-modal-buttons">
          <button type="button" class="exit-stay-btn" id="exit-stay-btn">Stay</button>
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
});

exitLeaveBtn.addEventListener("click", function () {
  hideExitModal();
  finishExam();
});

/* ---------- CUSTOM TIME-UP MODAL (auto-submit) ---------- */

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

/* ---------- INTERCEPT BACK / FORWARD ---------- */

history.pushState(null, "", location.href);

window.addEventListener("popstate", function () {
  if (isSubmitting) return;

  history.pushState(null, "", location.href);

  if (!exitModalOpen) {
    showExitModal();
  }
});

/* ---------- INTERCEPT RELOAD / CLOSE / URL CHANGE ---------- */

window.addEventListener("beforeunload", function (event) {
  if (isSubmitting) return;

  event.preventDefault();
  event.returnValue = "";
  return "";
});

window.addEventListener("pagehide", function () {
  if (isSubmitting) return;
  submitOnExit();
});

function submitOnExit() {
  let score = 0;
  questions.forEach((question) => {
    if (userAnswers[question.id] === question.correctAnswer) {
      score++;
    }
  });

  const currentUser = JSON.parse(sessionStorage.getItem("user"));
  if (!currentUser) return;

  const users = JSON.parse(localStorage.getItem("users")) || [];
  const userIndex = users.findIndex(
    (user) => user.email.toLowerCase() === currentUser.email.toLowerCase()
  );
  if (userIndex === -1) return;

  const user = users[userIndex];
  user.attempts ||= [];

  const alreadySaved = user.attempts.some(
    (attempt) => attempt.examId === 1 && attempt.isCompleted
  );
  if (alreadySaved) return;

  user.attempts.push({
    examId: 1,
    score: score,
    totalQuestions: questions.length,
    percentage: (score / questions.length) * 100,
    isCompleted: true,
    answers: userAnswers
  });
  user.hasTakenExam = true;

  localStorage.setItem("users", JSON.stringify(users));
  sessionStorage.setItem("user", JSON.stringify(user));
}

/* ---------- START ---------- */

buildPalette();
displayQuestion();
startTimer();

window.addEventListener("pageshow", function (event) {
  if (event.persisted) window.location.reload();
});