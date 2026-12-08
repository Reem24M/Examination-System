/* ===================================
   REGISTER PAGE LOGIC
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
    const form = document.getElementById('registerForm');
    const firstName = document.getElementById('firstName');
    const lastName = document.getElementById('lastName');
    const email = document.getElementById('email');
    const password = document.getElementById('password');
    const confirmPassword = document.getElementById('confirmPassword');

    const firstNameError = document.getElementById('firstNameError');
    const lastNameError = document.getElementById('lastNameError');
    const emailError = document.getElementById('emailError');
    const passwordError = document.getElementById('passwordError');
    const confirmPasswordError = document.getElementById('confirmPasswordError');


    /* ---------------------------------
       3. CLEAR ERRORS ON INPUT
    --------------------------------- */
    [firstName, lastName, email, password, confirmPassword].forEach(input => {
        input.addEventListener('input', () => {
            const group = input.closest('.input-group');
            group.classList.remove('has-error', 'is-valid');
            const errorSpan = group.querySelector('.error-msg');
            if (errorSpan) errorSpan.textContent = '';
        });
    });


    /* ---------------------------------
       4. VALIDATION FUNCTIONS
    --------------------------------- */
    function validateFirstName() {
        const value = firstName.value.trim();
        if (value === '') {
            showError(firstName, firstNameError, 'First name is required.');
            return false;
        }
        if (!/^[A-Za-z]+$/.test(value)) {
            showError(firstName, firstNameError, 'Only alphabetical characters are allowed.');
            return false;
        }
        clearError(firstName, firstNameError);
        return true;
    }

    function validateLastName() {
        const value = lastName.value.trim();
        if (value === '') {
            showError(lastName, lastNameError, 'Last name is required.');
            return false;
        }
        if (!/^[A-Za-z]+$/.test(value)) {
            showError(lastName, lastNameError, 'Only alphabetical characters are allowed.');
            return false;
        }
        clearError(lastName, lastNameError);
        return true;
    }

    function validateEmail() {
        const value = email.value.trim();
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (value === '') {
            showError(email, emailError, 'Email address is required.');
            return false;
        }
        if (!emailRegex.test(value)) {
            showError(email, emailError, 'Please enter a valid email address (e.g., example@gmail.com).');
            return false;
        }
        clearError(email, emailError);
        return true;
    }

    function validatePassword() {
        const value = password.value;
        if (value === '') {
            showError(password, passwordError, 'Password is required.');
            return false;
        }
        if (value.length < 8) {
            showError(password, passwordError, 'Password must be at least 8 characters long.');
            return false;
        }
        clearError(password, passwordError);
        return true;
    }

    function validateConfirmPassword() {
        const value = confirmPassword.value;
        if (value === '') {
            showError(confirmPassword, confirmPasswordError, 'Please re-enter your password.');
            return false;
        }
        if (value !== password.value) {
            showError(confirmPassword, confirmPasswordError, 'Passwords do not match.');
            return false;
        }
        clearError(confirmPassword, confirmPasswordError);
        return true;
    }


    /* ---------------------------------
       5. HELPER FUNCTIONS
    --------------------------------- */
    function showError(input, errorSpan, message) {
        input.closest('.input-group').classList.add('has-error');
        errorSpan.textContent = message;
    }

    function clearError(input, errorSpan) {
        const group = input.closest('.input-group');
        group.classList.remove('has-error');
        group.classList.add('is-valid');
        errorSpan.textContent = '';
    }


    /* ---------------------------------
       6. FORM SUBMISSION
    --------------------------------- */
    form.addEventListener('submit', function (e) {
        e.preventDefault();

        const isFirstNameValid = validateFirstName();
        const isLastNameValid = validateLastName();
        const isEmailValid = validateEmail();
        const isPasswordValid = validatePassword();
        const isConfirmPasswordValid = validateConfirmPassword();

        if (isFirstNameValid && isLastNameValid && isEmailValid && isPasswordValid && isConfirmPasswordValid) {

            let users = JSON.parse(localStorage.getItem('examlyUsers')) || [];

            const emailExists = users.some(
                user => user.email.toLowerCase() === email.value.trim().toLowerCase()
            );

            if (emailExists) {
                showError(email, emailError, 'This email is already registered. Please sign in.');
                email.scrollIntoView({ behavior: 'smooth', block: 'center' });
                return;
            }

            const newUser = {
                firstName: firstName.value.trim(),
                lastName: lastName.value.trim(),
                email: email.value.trim(),
                password: password.value,
                examTaken: false,
                score: null,
                lastExamData: null
            };

            users.push(newUser);
            localStorage.setItem('examlyUsers', JSON.stringify(users));

            sessionStorage.setItem('registered', 'true');

            window.location.href = '../login/index.html';
        } else {
            const firstError = form.querySelector('.has-error');
            if (firstError) {
                firstError.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }
        }
    });

});