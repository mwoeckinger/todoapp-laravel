import {
    clearErrorFromSession,
    forward,
    getErrorFromSession,
    requireGuest,
    setErrorInSession,
    showErrors
} from '../util.js';
import {login, obtainCsrfCookie} from "../api.js";

const errors = getErrorFromSession();
showErrors(errors);
clearErrorFromSession();

try {
    await obtainCsrfCookie();
await requireGuest();
} catch (e) {
    console.error(e);
    setErrorInSession(e.message);
    showErrors(getErrorFromSession());
}

// Event-Listener für den Login-Button
document.getElementById('loginForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const loginField = document.getElementById('login').value;
    const password = document.getElementById('password').value;

    try {
        await obtainCsrfCookie(); // CSRF-Cookie sicherstellen
        const res = await login(loginField, password);
        console.log(res);
        forward("index.html"); // Weiterleitung zur Hauptseite nach erfolgreichem Login
    } catch (error) {
        setErrorInSession(error.message);
        console.log(error);
        window.location.reload();
    }
});

