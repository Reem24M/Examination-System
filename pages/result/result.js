if (sessionStorage.getItem("token") !== "true" || !sessionStorage.getItem("user")) {
  window.location.replace("../login/login.html");
}

const currentUser = JSON.parse(sessionStorage.getItem("user"));

if (currentUser.hasTakenExam !== true) {
  window.location.replace("../exam-intro/exam-intro.html");
}

console.log(JSON.parse(localStorage.getItem("attempts")))
const examResults = [
  {
    question: "What is JavaScript?",
    userAnswer: "A programming language",
    correctAnswer: "A programming language",
    isCorrect: true
  },
  {
    question: "Which keyword declares a constant?",
    userAnswer: "let",
    correctAnswer: "const",
    isCorrect: false
  },
  {
    question: "Which method converts JSON to an object?",
    userAnswer: "JSON.parse()",
    correctAnswer: "JSON.parse()",
    isCorrect: true
  },
  {
    question: "Which symbol is used for strict equality?",
    userAnswer: "===",
    correctAnswer: "===",
    isCorrect: true
  },
  {
    question: "What does DOM stand for?",
    userAnswer: "Document Object Model",
    correctAnswer: "Document Object Model",
    isCorrect: true
  },
  {
    question: "Which method adds an item to an array?",
    userAnswer: "push()",
    correctAnswer: "push()",
    isCorrect: true
  },
  {
    question: "Which value represents no value?",
    userAnswer: "undefined",
    correctAnswer: "null",
    isCorrect: false
  },
  {
    question: "Which keyword creates a function?",
    userAnswer: "function",
    correctAnswer: "function",
    isCorrect: true
  },
  {
    question: "Which method selects an element by ID?",
    userAnswer: "getElementById()",
    correctAnswer: "getElementById()",
    isCorrect: true
  },
  {
    question: "Is JavaScript case-sensitive?",
    userAnswer: "Yes",
    correctAnswer: "Yes",
    isCorrect: true
  }
];

// Calculate score
const total = examResults.length;

const correct = examResults.filter(
  item => item.isCorrect
).length;

const wrong = total - correct;

const percentage = Math.round((correct / total) * 100);

// Update score information
document.getElementById("percentage").textContent =
  `${percentage}%`;

document.getElementById("correctCount").textContent =
  correct;

document.getElementById("wrongCount").textContent =
  wrong;

document.getElementById("totalCount").textContent =
  total;

document.getElementById("answersCount").textContent =
  `${total} Qs`;

// Update score circle
document.querySelector(".score-circle").style.background =
  `conic-gradient(#B83DDB 0% ${percentage}%, #E7E1D7 ${percentage}% 100%)`;

// Result message
const message = document.getElementById("resultMessage");

if (percentage >= 90) {
  message.textContent = "Outstanding! You're a superstar! ✨";
} else if (percentage >= 70) {
  message.textContent = "Amazing work! Keep it up! ✨";
} else if (percentage >= 50) {
  message.textContent = "Good effort! Keep practicing! 💪";
} else {
  message.textContent = "Don't give up! You can do better! 💜";
}

// Display answers
const answersList = document.getElementById("answersList");

examResults.forEach((item, index) => {

  const card = document.createElement("div");

  card.className = `answer-card ${
    item.isCorrect ? "correct" : "incorrect"
  }`;

  card.innerHTML = `
    <div class="question-top">
      <span class="question-number">
        QUESTION ${index + 1}
      </span>

      <span class="answer-status">
        ${item.isCorrect ? "✓ CORRECT" : "✕ INCORRECT"}
      </span>
    </div>

    <p class="question-text">
      ${item.question}
    </p>

    <div class="answer-row">
      <span class="answer-label">Your Answer:</span>
      <span class="user-answer">${item.userAnswer}</span>
    </div>

    ${
      !item.isCorrect
        ? `
          <div class="answer-row">
            <span class="answer-label">Correct Answer:</span>
            <span class="correct-answer">${item.correctAnswer}</span>
          </div>
        `
        : ""
    }
  `;

  answersList.appendChild(card);
});

// Detect Back / Forward navigation
window.addEventListener("pageshow", function (event) {
    if (event.persisted) {
        window.location.reload();
    }
});

// Detect browser history navigation
window.addEventListener("popstate", function () {
    window.location.reload();
});