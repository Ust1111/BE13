const API_URL = 'http://localhost:5030/api';

// Проверяем токен при загрузке страницы
document.addEventListener('DOMContentLoaded', () => {
    const token = localStorage.getItem('token');
    if (token) {
        fetchUserInfo();
    }
});

async function register() {
    const username = document.getElementById('reg-username').value;
    const email = document.getElementById('reg-email').value;
    const password = document.getElementById('reg-password').value;
    
    hideErrors();
    
    try {
        const response = await fetch(`${API_URL}/Auth/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username, email, password })
        });
        
        const data = await response.json();
        
        if (!response.ok) {
            throw new Error(data.message || data.error || 'Ошибка регистрации');
        }
        
        showSuccess('reg', 'Регистрация успешна! Теперь войдите');
        document.getElementById('reg-username').value = '';
        document.getElementById('reg-email').value = '';
        document.getElementById('reg-password').value = '';
        
    } catch (error) {
        showError('reg', error.message);
    }
}

async function login() {
    const email = document.getElementById('login-email').value;
    const password = document.getElementById('login-password').value;
    
    hideErrors();
    
    try {
        const response = await fetch(`${API_URL}/Auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password })
        });
        
        const data = await response.json();
        
        if (!response.ok) {
            throw new Error(data.message || data.error || 'Ошибка входа');
        }
        
        localStorage.setItem('token', data.token);
        await fetchUserInfo();  // await для гарантии
        
    } catch (error) {
        showError('login', error.message);
    }
}

async function fetchUserInfo() {
    try {
        const token = localStorage.getItem('token');
        if (!token) {
            logout();
            return;
        }
        
        const response = await fetch(`${API_URL}/Auth/me`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        
        if (!response.ok) {
            throw new Error('Сессия истекла');
        }
        
        const user = await response.json();
        
        // Заполняем данные пользователя
        document.getElementById('username').textContent = user.username;
        document.getElementById('email').textContent = user.email;
        
        // Показываем блок с информацией, скрываем формы
        document.getElementById('user-info').classList.remove('hidden');
        
        // Скрываем формы регистрации и логина
        const cards = document.querySelectorAll('.card');
        if (cards[0]) cards[0].classList.add('hidden');  // форма регистрации
        if (cards[1]) cards[1].classList.add('hidden');  // форма логина
        
    } catch (error) {
        logout();
    }
}

function logout() {
    localStorage.removeItem('token');
    
    // Скрываем блок с информацией
    document.getElementById('user-info').classList.add('hidden');
    
    // Показываем формы регистрации и логина
    const cards = document.querySelectorAll('.card');
    if (cards[0]) cards[0].classList.remove('hidden');
    if (cards[1]) cards[1].classList.remove('hidden');
    
    // Очищаем поля
    document.getElementById('login-email').value = '';
    document.getElementById('login-password').value = '';
}

function showError(section, message) {
    const el = document.getElementById(`${section}-error`);
    if (el) {
        el.textContent = message;
        el.classList.remove('hidden');
        setTimeout(() => el.classList.add('hidden'), 5000);
    }
}

function showSuccess(section, message) {
    const el = document.getElementById(`${section}-success`);
    if (el) {
        el.textContent = message;
        el.classList.remove('hidden');
        setTimeout(() => el.classList.add('hidden'), 3000);
    }
}

function hideErrors() {
    document.querySelectorAll('.error, .success').forEach(el => el.classList.add('hidden'));
}