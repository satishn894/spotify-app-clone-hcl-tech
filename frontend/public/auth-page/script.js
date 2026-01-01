// Get URL parameters to determine mode (login or register)
const urlParams = new URLSearchParams(window.location.search);
const mode = urlParams.get('mode') || 'login';
let isLogin = mode === 'login';

// DOM Elements
const title = document.getElementById('title');
const nameField = document.getElementById('nameField');
const nameInput = document.getElementById('name');
const emailInput = document.getElementById('email');
const passwordInput = document.getElementById('password');
const submitBtn = document.getElementById('submitBtn');
const message = document.getElementById('message');
const footerText = document.getElementById('footerText');
const toggleMode = document.getElementById('toggleMode');
const authForm = document.getElementById('authForm');

// Update UI based on mode
function updateMode() {
    if (isLogin) {
        title.textContent = 'Welcome back';
        nameField.style.display = 'none';
        nameInput.required = false;
        submitBtn.textContent = 'Log in';
        footerText.textContent = "Don't have an account?";
        toggleMode.textContent = 'Sign up';
    } else {
        title.textContent = 'Create your account';
        nameField.style.display = 'flex';
        nameInput.required = true;
        submitBtn.textContent = 'Sign up';
        footerText.textContent = 'Already have an account?';
        toggleMode.textContent = 'Log in';
    }
    message.textContent = '';
}

// Toggle between login and register
toggleMode.addEventListener('click', () => {
    isLogin = !isLogin;
    const newMode = isLogin ? 'login' : 'register';
    window.history.pushState({}, '', `?mode=${newMode}`);
    updateMode();
    // Clear form
    authForm.reset();
});

// Helper function to get CSRF token from cookies
function getCookie(name) {
    let cookieValue = null;
    if (document.cookie && document.cookie !== '') {
        const cookies = document.cookie.split(';');
        for (let i = 0; i < cookies.length; i++) {
            const cookie = cookies[i].trim();
            if (cookie.substring(0, name.length + 1) === (name + '=')) {
                cookieValue = decodeURIComponent(cookie.substring(name.length + 1));
                break;
            }
        }
    }
    return cookieValue;
}

// Handle form submission
authForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const email = emailInput.value.trim();
    const password = passwordInput.value.trim();
    const name = nameInput.value.trim();
    const API_BASE = 'http://127.0.0.1:8000';

    if (!email || !password || (!isLogin && !name)) {
        message.textContent = 'Please fill in all required fields.';
        return;
    }

    try {
        const endpoint = isLogin ? '/api/accounts/login/' : '/api/accounts/signup/';
        const payload = {
    username: email,  // Using email as username
    password: password,
    email: email,
    name: name  // This will be saved as first_name in the User model
};

        message.textContent = isLogin ? 'Logging in...' : 'Creating account...';
        submitBtn.disabled = true;
        
        const res = await fetch(`${API_BASE}${endpoint}`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'X-CSRFToken': getCookie('csrftoken')
            },
            credentials: 'include',
            body: JSON.stringify(payload)
        });

        // Inside the form submission handler, after the fetch call:
const data = await res.json().catch(() => ({}));

if (!res.ok) {
    const errorMsg = data.error || 'Login failed. Please check your credentials.';
    message.textContent = errorMsg;
    submitBtn.disabled = false;
    return;
}

if (data.success && data.user) {
    // Store user data in localStorage
    localStorage.setItem('user', JSON.stringify(data.user));
    localStorage.setItem('isAuthenticated', 'true');
    
    // Update UI
    message.textContent = 'Login successful! Redirecting...';
    
    // Redirect to home page after a short delay
    setTimeout(() => {
        window.location.href = '/home';
    }, 1000);
}
});

// Initialize
updateMode();

