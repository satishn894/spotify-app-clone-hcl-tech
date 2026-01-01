// DOM Elements
const signoutBtn = document.getElementById('signoutBtn');
const cancelBtn = document.getElementById('cancelBtn');
const signingOut = document.getElementById('signingOut');
const buttons = document.getElementById('buttons');

// Handle sign out
signoutBtn.addEventListener('click', () => {
    // Show signing out message
    buttons.style.display = 'none';
    signingOut.style.display = 'block';

    // Clear all auth-related data
    localStorage.clear();
    sessionStorage.clear();
    
    // Clear any auth tokens from cookies if they exist
    document.cookie.split(";").forEach((c) => {
        document.cookie = c
            .replace(/^ +/, "")
            .replace(/=.*/, `=;expires=${new Date().toUTCString()};path=/`)
    });

    // Redirect after delay
    setTimeout(() => {
        // Redirect to the React login page
        window.location.href = '/login';
    }, 500); // Reduced delay for better UX
});

// Handle cancel
cancelBtn.addEventListener('click', () => {
    // Redirect to home page
    window.location.href = '/home';
});