/* ===================================
   RESULT PAGE LOGIC
=================================== */

document.addEventListener('DOMContentLoaded', () => {

    /* ---------------------------------
       1. RETRIEVE EXAM DATA
    --------------------------------- */
    const examData = JSON.parse(sessionStorage.getItem('examResults'));

    if (!examData) {
        window.location.href = '../login/index.html';
        return;
    }

    const { fullName, questions, userAnswers, isTimeout, previousScore } = examData;

    /* ---------------------------------
       2. CALCULATE SCORE
    --------------------------------- */
    let correctCount = 0;
    
    if (questions && questions.length > 0) {
        userAnswers.forEach((selectedIdx, qIdx) => {
            if (selectedIdx === null) return;
            const correctIdx = questions[qIdx].answers.findIndex(a => a.isCorrect);
            if (selectedIdx === correctIdx) correctCount++;
        });
    } else {
        correctCount = previousScore || 0;
    }

    const total = (questions && questions.length > 0) ? questions.length : correctCount;
    const wrongCount = total - correctCount;
    const percentage = total > 0 ? Math.round((correctCount / total) * 100) : 0;


    /* ---------------------------------
       3. POPULATE SUMMARY CARD
    --------------------------------- */
    const gradesMessage = document.getElementById('gradesMessage');
    
    if (isTimeout) {
        gradesMessage.textContent = `Time's up, ${fullName}! Your exam was submitted automatically. Here are your results:`;
    } else {
        gradesMessage.textContent = `Well done, ${fullName}! Here are your results:`;
    }

    document.getElementById('scoreValue').textContent = correctCount;
    document.getElementById('scoreTotal').textContent = `/ ${total}`;
    document.getElementById('scorePercentage').textContent = `${percentage}%`;
    document.getElementById('correctCount').textContent = correctCount;
    document.getElementById('wrongCount').textContent = wrongCount;


    /* ---------------------------------
       4. BUILD ANSWER REVIEW
    --------------------------------- */
    const reviewList = document.getElementById('reviewList');

    function buildReview() {
        reviewList.innerHTML = '';

        if (!questions || questions.length === 0) {
            reviewList.innerHTML = '<p style="text-align:center; color:var(--text-light); padding: 20px;">Detailed answer review is not available for this past result.</p>';
            return;
        }

        questions.forEach((q, qIdx) => {
            const selectedIdx = userAnswers[qIdx];
            const correctIdx = q.answers.findIndex(a => a.isCorrect);

            let status = 'unanswered';
            if (selectedIdx !== null) {
                status = selectedIdx === correctIdx ? 'correct' : 'wrong';
            }

            let statusHTML = '';
            if (status === 'correct') {
                statusHTML = `<span class="review-status-badge correct"><i class="fa-solid fa-check"></i> Correct</span>`;
            } else if (status === 'wrong') {
                statusHTML = `<span class="review-status-badge wrong"><i class="fa-solid fa-xmark"></i> Wrong</span>`;
            } else {
                statusHTML = `<span class="review-status-badge unanswered"><i class="fa-solid fa-minus"></i> Not Answered</span>`;
            }

            let answersHTML = '';
            q.answers.forEach((ans, ansIdx) => {
                const isCorrectAnswer = ansIdx === correctIdx;
                const isUserChoice = ansIdx === selectedIdx;

                let rowClass = '';
                let iconHTML = '';
                let labelHTML = '';

                if (isCorrectAnswer && isUserChoice) {
                    rowClass = 'is-correct is-user-correct';
                    iconHTML = `<div class="answer-icon"><i class="fa-solid fa-check"></i></div>`;
                    labelHTML = `<span class="row-label">Your Answer</span>`;
                } else if (isCorrectAnswer) {
                    rowClass = 'is-correct';
                    iconHTML = `<div class="answer-icon"><i class="fa-solid fa-check"></i></div>`;
                    labelHTML = `<span class="row-label">Correct Answer</span>`;
                } else if (isUserChoice) {
                    rowClass = 'is-user-wrong';
                    iconHTML = `<div class="answer-icon"><i class="fa-solid fa-xmark"></i></div>`;
                    labelHTML = `<span class="row-label">Your Answer</span>`;
                } else {
                    iconHTML = `<div class="answer-icon" style="background:#E2E8F0;color:#64748B;"><i class="fa-solid fa-minus"></i></div>`;
                }

                answersHTML += `
                    <div class="review-answer-row ${rowClass}">
                        ${iconHTML}
                        <span>${ans.text}</span>
                        ${labelHTML}
                    </div>
                `;
            });

            const unansweredNote = (status === 'unanswered')
                ? `<p class="review-unanswered-note">You did not answer this question.</p>`
                : '';

            const item = document.createElement('div');
            item.className = `review-item ${status}`;
            item.innerHTML = `
                <div class="review-question">
                    <p class="review-question-text">
                        <strong>Q${qIdx + 1}.</strong> ${q.text}
                    </p>
                    ${statusHTML}
                </div>
                <div class="review-answers">
                    ${answersHTML}
                </div>
                ${unansweredNote}
            `;

            reviewList.appendChild(item);
        });
    }

    buildReview();


    /* ---------------------------------
       5. LOGOUT FUNCTIONALITY
    --------------------------------- */
    const logoutBtn = document.getElementById('logoutBtn');
    
    logoutBtn.addEventListener('click', () => {
        // Ask for confirmation (optional, but good practice)
        const confirmLogout = confirm('Are you sure you want to log out?');
        if (!confirmLogout) return;

        // Clear all session storage data
        sessionStorage.clear();

        // Redirect to login page
        window.location.href = '../login/index.html';
    });

});