import { auth, googleProvider } from "./firebase.js";

import {
    signInWithEmailAndPassword,
    createUserWithEmailAndPassword,
    signInWithPopup,
    sendPasswordResetEmail,
    onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/10.8.0/firebase-auth.js";

document.addEventListener('DOMContentLoaded', () => {
    
    // UI Selectors Matrix configuration
    const loginForm = document.getElementById('login-form');
    const registerForm = document.getElementById('register-form');
    const googleLoginBtn = document.getElementById('btn-google-login');
    const forgotPasswordLink = document.getElementById('forgot-password-link');
    const alertBanner = document.getElementById('auth-alert');
    const alertMessage = document.getElementById('alert-message');

    // --- 1. Master Active Session Route Guardian ---
   onAuthStateChanged(auth, async (user) => {
    if (!user) return;

    const ok = await syncServerSession(user);

    if (ok) {
        window.location.href = "/dashboard";
    }
});  

    // --- 2. Input Visibility Toggles ---
    document.querySelectorAll('.toggle-password').forEach(button => {
        button.addEventListener('click', () => {
            const input = button.parentElement.querySelector('input');
            const icon = button.querySelector('i');
            if (input.type === 'password') {
                input.type = 'text';
                icon.className = 'fa-regular fa-eye-slash';
            } else {
                input.type = 'password';
                icon.className = 'fa-regular fa-eye';
            }
        });
    });

    // --- 3. Notification Utility Engine ---
    const showAlert = (message) => {
        if (!alertBanner) return;
        alertMessage.textContent = message;
        alertBanner.classList.remove('hidden');
    };

    const clearAlert = () => {
        if (alertBanner) alertBanner.classList.add('hidden');
    };

    // --- 4. Regular Expression Validation Core ---
    const validateEmail = (email) => {
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    };

    // --- 5. Handlers Strategy execution loops ---
    
    // A: Email Sign-In Strategy Execution
    if (loginForm) {
        loginForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            clearAlert();
            
            const email = document.getElementById('email').value.trim();
            const password = document.getElementById('password').value;
            let isValid = true;

            // Frontend Validation Framework processing
            if (!validateEmail(email)) {
                document.getElementById('email-validation').textContent = "Please configure a valid tracking address.";
                isValid = false;
            } else {
                document.getElementById('email-validation').textContent = "";
            }

            if (password.length < 6) {
                document.getElementById('password-validation').textContent = "Security mapping rules require at least 6 tokens.";
                isValid = false;
            } else {
                document.getElementById('password-validation').textContent = "";
            }

            if (!isValid) return;

            try {
                const submitBtn = document.getElementById('btn-submit');
                submitBtn.disabled = true;
                submitBtn.querySelector('span').textContent = "Validating...";

                const credential = await signInWithEmailAndPassword(auth, email, password);
                await syncServerSession(credential.user);
                window.location.href = "/dashboard";
                // Session listener fires routing instantly to dashboard
            } catch (error) {
                console.error("Auth Failure: ", error.code);
                submitBtn.disabled = false;
                submitBtn.querySelector('span').textContent = "Sign In";
                
                switch (error.code) {
                    case 'auth/invalid-credential':
                        showAlert("System mismatch. Check specified credentials parameters.");
                        break;
                    case 'auth/user-not-found':
                        showAlert("No existing identity registered to this address target.");
                        break;
                    case 'auth/wrong-password':
                        showAlert("Password token mismatch. Retry operational verification.");
                        break;
                    default:
                        showAlert("Verification protocol failed. Engine code: " + error.message);
                }
            }
        });
    }

    // B: Account Registration Execution Flow
    
    // C: Federated Google Authentication Logic Gateway
    if (googleLoginBtn) {
        googleLoginBtn.addEventListener('click', async () => {
            clearAlert();
            try {
                await signInWithPopup(auth, googleProvider);
            } catch (error) {
                console.error("Federation Failure: ", error);
                showAlert("Google Context connection handshake was broken or rejected: " + error.message);
            }
        });
    }

    // D: Safe Self-Service Forgotten Reset Token Hook
    if (forgotPasswordLink) {
        forgotPasswordLink.addEventListener('click', async (e) => {
            e.preventDefault();
            const emailInput = document.getElementById('email').value.trim();
            
            if (!validateEmail(emailInput)) {
                document.getElementById('email-validation').textContent = "Input a valid target parameter address above first.";
                return;
            }
            
            try {
                await sendPasswordResetEmail(auth, emailInput);
                alert("Security pipeline bypass sent. Inspect your mailbox system dashboard instructions.");
            } catch (error) {
                showAlert("Bypass routine failed to dispatch tracking matrix parameters: " + error.message);
            }
        });
    }
});
// Bridge utility to pass Firebase identity Tokens to Flask server sessions
export async function syncServerSession(user) {
    if (!user) return false;
    try {
        const response = await fetch('/api/auth/session', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                email: user.email,
                uid: user.uid
            })
        });
        return response.ok;
    } catch (err) {
        console.error("Backend server session sync failed:", err);
        return false;
    }
}

// Global UI toast notification helper
export function showNotification(message, isError = false) {
    const toast = document.createElement('div');
    toast.className = `toast-alert ${isError ? 'bg-danger' : 'bg-success'}`;
    toast.style.position = 'fixed';
    toast.style.bottom = '20px';
    toast.style.right = '20px';
    toast.style.color = 'white';
    toast.style.padding = '12px 24px';
    toast.style.borderRadius = '6px';
    toast.style.zIndex = '9999';
    toast.style.fontFamily = 'sans-serif';
    toast.textContent = message;
    document.body.appendChild(toast);
    setTimeout(() => toast.remove(), 4000);
}