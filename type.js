function togglePw(inputId, eyeId) {
  const inp = document.getElementById(inputId);
  const eye = document.getElementById(eyeId);
  if (!inp) return;
  const isPassword = inp.type === 'password';
  inp.type = isPassword ? 'text' : 'password';
  eye.style.opacity = isPassword ? '0.45' : '1';
}

function showError(fieldId, errId, message) {
  const field = document.getElementById(fieldId);
  const errEl = document.getElementById(errId);
  if (field) { field.classList.add('input-error'); field.classList.remove('input-success'); }
  if (errEl)  errEl.textContent = message;
}

function clearError(fieldId, errId) {
  const field = document.getElementById(fieldId);
  const errEl = document.getElementById(errId);
  if (field) { field.classList.remove('input-error'); field.classList.remove('input-success'); }
  if (errEl)  errEl.textContent = '';
}

function markSuccess(fieldId) {
  const field = document.getElementById(fieldId);
  if (field) { field.classList.remove('input-error'); field.classList.add('input-success'); }
}

function showToast(message, type = 'info') {
  let toast = document.getElementById('globalToast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'globalToast';
    document.body.appendChild(toast);
  }
  toast.textContent = message;
  toast.className = `toast toast-${type}`;
  requestAnimationFrame(() => toast.classList.add('show'));
  setTimeout(() => toast.classList.remove('show'), 3500);
}

const ALLOWED_DOMAINS = ['gmail.com', 'fis.global', 'fis.globalsite.com'];

function isValidEmailFormat(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function isAllowedDomain(email) {
  const parts = email.toLowerCase().split('@');
  if (parts.length !== 2) return false;
  return ALLOWED_DOMAINS.includes(parts[1]);
}

/* ── Password rules ── */
const PW_RULES = {
  len:     pw => pw.length >= 8,
  upper:   pw => /[A-Z]/.test(pw),
  lower:   pw => /[a-z]/.test(pw),
  num:     pw => /[0-9]/.test(pw),
  special: pw => /[@$!%*?&_#^()+=\-]/.test(pw),
};

function isStrongPassword(pw) {
  return Object.values(PW_RULES).every(fn => fn(pw));
}


function updatePwConditions(pw, prefix, condBoxId) {
  const box = document.getElementById(condBoxId);
  if (!box) return;

  // Show the box as soon as user starts typing
  if (pw.length > 0) {
    box.classList.add('visible');
  } else {
    box.classList.remove('visible');
  }

  const checks = {
    len:     PW_RULES.len(pw),
    upper:   PW_RULES.upper(pw),
    lower:   PW_RULES.lower(pw),
    num:     PW_RULES.num(pw),
    special: PW_RULES.special(pw),
  };

  Object.entries(checks).forEach(([key, passed]) => {
    const item = document.getElementById(prefix + key);
    if (!item) return;
    const icon = item.querySelector('.cond-icon');
    item.classList.remove('pass', 'fail');
    if (pw.length === 0) {
      icon.textContent = '○';
    } else if (passed) {
      item.classList.add('pass');
      icon.textContent = '✓';
    } else {
      item.classList.add('fail');
      icon.textContent = '✕';
    }
  });
}

function checkPasswordStrength(password) {
  let score = 0;
  if (password.length >= 8)  score++;
  if (password.length >= 12) score++;
  if (/[A-Z]/.test(password)) score++;
  if (/[a-z]/.test(password)) score++;
  if (/[0-9]/.test(password)) score++;
  if (/[@$!%*?&_#^()+=\-]/.test(password)) score++;

  const bar   = document.getElementById('strengthBar');
  const label = document.getElementById('strengthLabel');
  if (!bar || !label) return;

  const levels = [
    { pct: '0%',   color: 'transparent', text: '' },
    { pct: '20%',  color: '#e53935',     text: '⚠ Very Weak' },
    { pct: '40%',  color: '#ff9800',     text: '⚠ Weak' },
    { pct: '60%',  color: '#ffab40',     text: '◑ Fair' },
    { pct: '80%',  color: '#00bcd4',     text: '● Strong' },
    { pct: '100%', color: '#00c853',     text: '✔ Very Strong' },
  ];

  const lvl = Math.min(score, 5);
  bar.style.width      = levels[lvl].pct;
  bar.style.background = levels[lvl].color;
  label.textContent    = levels[lvl].text;
  label.style.color    = levels[lvl].color;
}

const loginForm = document.getElementById('loginForm');
if (loginForm) {

  const pwInput = document.getElementById('password');

  /* Live clear + conditions update */
  document.getElementById('username').addEventListener('input', () =>
    clearError('username', 'usernameErr'));

  pwInput.addEventListener('input', () => {
    clearError('password', 'passwordErr');
    updatePwConditions(pwInput.value, 'l_', 'loginPwConditions');
  });

  /* Show conditions on focus */
  pwInput.addEventListener('focus', () => {
    updatePwConditions(pwInput.value, 'l_', 'loginPwConditions');
  });

  loginForm.addEventListener('submit', function (e) {
    e.preventDefault();

    const username = document.getElementById('username').value.trim();
    const password = pwInput.value;
    let valid = true;

    clearError('username', 'usernameErr');
    clearError('password', 'passwordErr');

    /* Username */
    if (!username) {
      showError('username', 'usernameErr', 'Username is required.');
      valid = false;
    } else if (username.length < 3) {
      showError('username', 'usernameErr', 'Username must be at least 3 characters.');
      valid = false;
    } else {
      markSuccess('username');
    }

    /* Password */
    if (!password) {
      showError('password', 'passwordErr', 'Password is required.');
      valid = false;
    } else if (!isStrongPassword(password)) {
      showError('password', 'passwordErr', 'Password does not meet the requirements shown above.');
      valid = false;
    } else {
      markSuccess('password');
    }

    if (!valid) return;

    const btn = document.getElementById('loginBtn');
    btn.disabled = true;
    btn.querySelector('.btn-label').textContent = 'Logging in…';

    setTimeout(() => {
      btn.disabled = false;
      btn.querySelector('.btn-label').textContent = 'Login';
      showToast('✔ Login successful! Redirecting…', 'success');
      // TODO: redirect → window.location.href = 'dashboard.html';
    }, 1500);
  });
}
const signupForm = document.getElementById('signupForm');
if (signupForm) {

  const pwField = document.getElementById('newPassword');

  if (pwField) {
    pwField.addEventListener('input', () => {
      checkPasswordStrength(pwField.value);
      updatePwConditions(pwField.value, 's_', 'signupPwConditions');
      clearError('newPassword', 'newPasswordErr');
    });
  }

  ['firstName','lastName','email','newUsername','newPassword','confirmPassword'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.addEventListener('input', () => clearError(id, id + 'Err'));
  });

  signupForm.addEventListener('submit', function (e) {
    e.preventDefault();

    const firstName       = document.getElementById('firstName').value.trim();
    const lastName        = document.getElementById('lastName').value.trim();
    const email           = document.getElementById('email').value.trim();
    const newUsername     = document.getElementById('newUsername').value.trim();
    const newPassword     = document.getElementById('newPassword').value;
    const confirmPassword = document.getElementById('confirmPassword').value;
    const terms           = document.getElementById('terms').checked;
    let valid = true;

    ['firstName','lastName','email','newUsername','newPassword','confirmPassword'].forEach(id =>
      clearError(id, id + 'Err'));
    document.getElementById('termsErr').textContent = '';

    /* First Name */
    if (!firstName) {
      showError('firstName','firstNameErr','First name is required.');
      valid = false;
    } else if (!/^[A-Za-z\s'-]+$/.test(firstName)) {
      showError('firstName','firstNameErr','Only letters are allowed.');
      valid = false;
    } else { markSuccess('firstName'); }

    if (!lastName) {
      showError('lastName','lastNameErr','Last name is required.');
      valid = false;
    } else if (!/^[A-Za-z\s'-]+$/.test(lastName)) {
      showError('lastName','lastNameErr','Only letters are allowed.');
      valid = false;
    } else { markSuccess('lastName'); }

    if (!email) {
      showError('email','emailErr','Email address is required.');
      valid = false;
    } else if (!isValidEmailFormat(email)) {
      showError('email','emailErr','Enter a valid email (e.g. name@gmail.com).');
      valid = false;
    } else if (!isAllowedDomain(email)) {
      showError('email','emailErr','Only @gmail.com, @fis.global or @fis.globalsite.com allowed.');
      valid = false;
    } else { markSuccess('email'); }

    if (!newUsername) {
      showError('newUsername','newUsernameErr','Username is required.');
      valid = false;
    } else if (newUsername.length < 4) {
      showError('newUsername','newUsernameErr','Username must be at least 4 characters.');
      valid = false;
    } else if (!/^[a-zA-Z0-9_]+$/.test(newUsername)) {
      showError('newUsername','newUsernameErr','Only letters, numbers, and underscores.');
      valid = false;
    } else { markSuccess('newUsername'); }

    if (!newPassword) {
      showError('newPassword','newPasswordErr','Password is required.');
      valid = false;
    } else if (!PW_RULES.len(newPassword)) {
      showError('newPassword','newPasswordErr','Password must be at least 8 characters.');
      valid = false;
    } else if (!PW_RULES.upper(newPassword)) {
      showError('newPassword','newPasswordErr','Add at least one uppercase letter (A–Z).');
      valid = false;
    } else if (!PW_RULES.lower(newPassword)) {
      showError('newPassword','newPasswordErr','Add at least one lowercase letter (a–z).');
      valid = false;
    } else if (!PW_RULES.num(newPassword)) {
      showError('newPassword','newPasswordErr','Add at least one number (0–9).');
      valid = false;
    } else if (!PW_RULES.special(newPassword)) {
      showError('newPassword','newPasswordErr','Add at least one special character (@$!%*?&_#…).');
      valid = false;
    } else { markSuccess('newPassword'); }

    if (!confirmPassword) {
      showError('confirmPassword','confirmPasswordErr','Please confirm your password.');
      valid = false;
    } else if (newPassword !== confirmPassword) {
      showError('confirmPassword','confirmPasswordErr','Passwords do not match.');
      valid = false;
    } else { markSuccess('confirmPassword'); }

    if (!terms) {
      document.getElementById('termsErr').textContent =
        'You must accept the Terms & Conditions to register.';
      valid = false;
    }

    if (!valid) return;

    const btn = document.getElementById('registerBtn');
    btn.disabled = true;
    btn.querySelector('.btn-label').textContent = 'Creating account…';

    setTimeout(() => {
      btn.disabled = false;
      btn.querySelector('.btn-label').textContent = 'Create Account';
      showToast('✔ Account created! Please login.', 'success');
      setTimeout(() => { window.location.href = 'Login.html'; }, 1800);
    }, 1800);
  });
}

 const forgotForm = document.getElementById('forgotForm');
  if (forgotForm) {
    const emailInput = document.getElementById('resetEmail');
    emailInput.addEventListener('input', () => clearError('resetEmail', 'resetEmailErr'));
    forgotForm.addEventListener('submit', function (e) {
      e.preventDefault();
      const email = emailInput.value.trim();
      let valid = true;
      clearError('resetEmail', 'resetEmailErr');
      if (!email) {
        showError('resetEmail', 'resetEmailErr', 'Email address is required.');
        valid = false;
      } else if (!isValidEmailFormat(email)) {
        showError('resetEmail', 'resetEmailErr', 'Enter a valid email address.');
        valid = false;
      } else if (!isAllowedDomain(email)) {
        showError('resetEmail', 'resetEmailErr', 'Only @gmail.com, @fis.global or @fis.globalsite.com allowed.');
        valid = false;
      } else {
        markSuccess('resetEmail');
      }
      if (!valid) return;
      const btn = document.getElementById('resetBtn');
      btn.disabled = true;
      btn.querySelector('.btn-label').textContent = 'Sending…';
      setTimeout(() => {
        btn.disabled = false;
        btn.querySelector('.btn-label').textContent = 'Reset Password';
        showToast('✔ Reset link sent! Check your inbox.', 'success');
      }, 1800);
    });
  }