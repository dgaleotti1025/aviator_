// =====================
// GESTIONE AUTENTICAZIONE
// =====================

let isLoginMode = true;

const authForm = document.getElementById('authForm');
const authTitle = document.getElementById('authTitle');
const authSubmitBtn = document.getElementById('authSubmitBtn');
const toggleAuthBtn = document.getElementById('toggleAuthBtn');
const toggleText = document.getElementById('toggleText');
const emailGroup = document.getElementById('emailGroup');
const emailInput = document.getElementById('email');
const usernameInput = document.getElementById('username');
const passwordInput = document.getElementById('password');
const errorMessage = document.getElementById('errorMessage');

// =====================
// TOGGLE LOGIN/REGISTRAZIONE
// =====================
toggleAuthBtn.addEventListener('click', () => {
  isLoginMode = !isLoginMode;
  
  if (isLoginMode) {
    authTitle.textContent = 'Aviator Clone';
    authSubmitBtn.textContent = 'ACCEDI';
    toggleAuthBtn.textContent = 'CREA ACCOUNT';
    toggleText.textContent = 'Vuoi creare un nuovo account?';
    emailGroup.style.display = 'none';
    emailInput.removeAttribute('required');
  } else {
    authTitle.textContent = 'Crea Account';
    authSubmitBtn.textContent = 'REGISTRATI';
    toggleAuthBtn.textContent = 'ACCEDI';
    toggleText.textContent = 'Vuoi accedere con un account esistente?';
    emailGroup.style.display = 'block';
    emailInput.setAttribute('required', 'true');
  }
  
  hideError();
});

// =====================
// GESTIONE FORM
// =====================
authForm.addEventListener('submit', (e) => {
  e.preventDefault();
  
  const username = usernameInput.value.trim();
  const password = passwordInput.value.trim();
  const email = emailInput.value.trim();
  
  if (username.length < 3) {
    showError('Username deve avere almeno 3 caratteri');
    return;
  }
  
  if (password.length < 6) {
    showError('Password deve avere almeno 6 caratteri');
    return;
  }
  
  if (isLoginMode) {
    handleLogin(username, password);
  } else {
    handleRegister(username, password, email);
  }
});

// =====================
// REGISTRAZIONE
// =====================
function handleRegister(username, password, email) {
  const users = JSON.parse(localStorage.getItem('users') || '{}');
  
  if (users[username]) {
    showError('Username già esistente. Prova con un altro.');
    return;
  }
  
  const newUser = {
    username: username,
    password: password,
    email: email,
    balance: 10.00,
    createdAt: new Date().toISOString()
  };
  
  users[username] = newUser;
  localStorage.setItem('users', JSON.stringify(users));
  
  localStorage.setItem('currentUser', username);
  
  window.location.href = 'game.html';
}

// =====================
// LOGIN
// =====================
function handleLogin(username, password) {
  const users = JSON.parse(localStorage.getItem('users') || '{}');
  
  if (!users[username]) {
    showError('Username non esistente. Registrati prima.');
    return;
  }
  
  if (users[username].password !== password) {
    showError('Password errata.');
    return;
  }
  
  localStorage.setItem('currentUser', username);
  
  window.location.href = 'game.html';
}

// =====================
// GESTIONE ERRORI
// =====================
function showError(message) {
  errorMessage.textContent = message;
  errorMessage.style.display = 'block';
}

function hideError() {
  errorMessage.style.display = 'none';
}

// =====================
// LOGOUT
// =====================
function logout() {
  localStorage.removeItem('currentUser');
  window.location.href = 'login.html';
}