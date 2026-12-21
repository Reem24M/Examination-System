if (sessionStorage.getItem("token") !== "true" || !sessionStorage.getItem("user")) {
  window.location.replace("../login/login.html");
}

const sessionUser = JSON.parse(sessionStorage.getItem("user"));

if (sessionUser.hasTakenExam !== true) {
  window.location.replace("../exam-intro/exam-intro.html");
}

const users = JSON.parse(localStorage.getItem("users")) || [];

const user = users.find(function (u) {
  return u.email.toLowerCase() === sessionUser.email.toLowerCase();
});

if (!user || !user.attempts || user.attempts.length === 0) {
    window.location.replace("../exam-intro/exam-intro.html");
    throw new Error("Exam result not found");
}

const latestAttempt = user.attempts.find(
    (attempt) => attempt.examId === 1
);

if (!latestAttempt) {
    window.location.replace("../exam-intro/exam-intro.html");
    throw new Error("Exam attempt not found");
}

const examResults = questions.map(function (q) {
  const userAnswer = latestAttempt.answers[q.id] || "Not answered";

  return {
    question: q.question,
    userAnswer: userAnswer,
    correctAnswer: q.correctAnswer,
    isCorrect: userAnswer === q.correctAnswer
  };
});

const total = examResults.length;

const correct = examResults.filter(function (item) {
  return item.isCorrect;
}).length;

const wrong = total - correct;

const percentage = Math.round((correct / total) * 100);

document.getElementById("percentage").textContent = `${percentage}%`;
document.getElementById("correctCount").textContent = correct;
document.getElementById("wrongCount").textContent = wrong;
document.getElementById("totalCount").textContent = total;
document.getElementById("answersCount").textContent = `${total} Qs`;

document.querySelector(".score-circle").style.background =
  `conic-gradient(#B83DDB 0% ${percentage}%, #E7E1D7 ${percentage}% 100%)`;

const message = document.getElementById("resultMessage");

if (percentage >= 90) {
  message.textContent = "Outstanding! You're a superstar! ";
} else if (percentage >= 70) {
  message.textContent = "Amazing work! Keep it up! ";
} else if (percentage >= 50) {
  message.textContent = "Good effort! Keep practicing! ";
} else {
  message.textContent = "Don't give up! You can do better! ";
}

const answersList = document.getElementById("answersList");

examResults.forEach(function (item, index) {
  const card = document.createElement("div");

  card.className = "answer-card " + (item.isCorrect ? "correct" : "incorrect");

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

document.getElementById("logoutBtn").addEventListener("click", function () {
  sessionStorage.removeItem("token");
  sessionStorage.removeItem("user");
  window.location.replace("../login/login.html");
});

window.addEventListener("pageshow", function (event) {
  if (event.persisted) {
    window.location.reload();
  }
});

window.addEventListener("popstate", function () {
  window.location.reload();
});