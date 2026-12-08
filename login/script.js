/* ===================================
   LOGIN PAGE LOGIC
=================================== */

document.addEventListener('DOMContentLoaded', () => {

    /* ---------------------------------
       0. GUARD: Redirect if already logged in
    --------------------------------- */
    const loggedInUser = JSON.parse(sessionStorage.getItem('currentUser'));
    if (loggedInUser) {
        const users = JSON.parse(localStorage.getItem('examlyUsers')) || [];
        const freshUser = users.find(u => u.email === loggedInUser.email);

        if (freshUser && freshUser.examTaken === true) {
            if (freshUser.lastExamData) {
                sessionStorage.setItem('examResults', JSON.stringify(freshUser.lastExamData));
            }
            window.location.href = '../result/result.html';
        } else {
            window.location.href = '../exam/exam.html';
        }
        return;
    }


    /* ---------------------------------
       1. PASSWORD VISIBILITY TOGGLE
    --------------------------------- */
    document.querySelectorAll('.password-icon').forEach(icon => {
        icon.addEventListener('click', function () {
            const targetId = this.getAttribute('data-target');
            const input = document.getElementById(targetId);
            const iconElement = this.querySelector('i');

            if (input.type === 'password') {
                input.type = 'text';
                iconElement.classList.remove('fa-eye');
                iconElement.classList.add('fa-eye-slash');
            } else {
                input.type = 'password';
                iconElement.classList.remove('fa-eye-slash');
                iconElement.classList.add('fa-eye');
            }
        });
    });


    /* ---------------------------------
       2. FORM ELEMENTS
    --------------------------------- */
    const form = document.getElementById('loginForm');
    const email = document.getElementById('email');
    const password = document.getElementById('password');
    const emailError = document.getElementById('emailError');
    const passwordError = document.getElementById('passwordError');


    /* ---------------------------------
       3. CLEAR ERRORS ON INPUT
    --------------------------------- */
    [email, password].forEach(input => {
        input.addEventListener('input', () => {
            const group = input.closest('.input-group');
            group.classList.remove('has-error');
            const errorSpan = group.querySelector('.error-msg');
            if (errorSpan) errorSpan.textContent = '';
        });
    });


    /* ---------------------------------
       4. HELPER FUNCTIONS
    --------------------------------- */
    function showError(input, errorSpan, message) {
        input.closest('.input-group').classList.add('has-error');
        errorSpan.textContent = message;
    }


    /* ---------------------------------
       5. FORM SUBMISSION
    --------------------------------- */
    form.addEventListener('submit', function (e) {
        e.preventDefault();

        emailError.textContent = '';
        passwordError.textContent = '';
        email.closest('.input-group').classList.remove('has-error');
        password.closest('.input-group').classList.remove('has-error');

        const emailValue = email.value.trim();
        const passwordValue = password.value;

        let isValid = true;
        if (emailValue === '') {
            showError(email, emailError, 'Email address is required.');
            isValid = false;
        }
        if (passwordValue === '') {
            showError(password, passwordError, 'Password is required.');
            isValid = false;
        }
        if (!isValid) return;


        let users = JSON.parse(localStorage.getItem('examlyUsers')) || [];
        const matchedUser = users.find(
            user =>
                user.email.toLowerCase() === emailValue.toLowerCase() &&
                user.password === passwordValue
        );

        if (matchedUser) {
            sessionStorage.setItem('currentUser', JSON.stringify(matchedUser));

            if (matchedUser.examTaken === true) {
                if (matchedUser.lastExamData) {
                    sessionStorage.setItem('examResults', JSON.stringify(matchedUser.lastExamData));
                } else {
                    sessionStorage.setItem('examResults', JSON.stringify({
                        fullName: `${matchedUser.firstName} ${matchedUser.lastName}`,
                        questions: [],
                        userAnswers: [],
                        isTimeout: false,
                        previousScore: matchedUser.score || 0
                    }));
                }
                window.location.href = '../result/result.html';
            } else {
                window.location.href = '../exam/exam.html';
            }

        } else {
            showError(password, passwordError, 'Invalid email or password. Please try again.');
            password.closest('.input-group').scrollIntoView({
                behavior: 'smooth',
                block: 'center'
            });
        }
    });

});