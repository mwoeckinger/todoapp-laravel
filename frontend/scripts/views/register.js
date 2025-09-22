import {
    clearErrorFromSession,
    forward,
    getErrorFromSession,
    requireAuth, requireGuest,
    setErrorInSession,
    showErrors
} from '../util.js';
import {login, obtainCsrfCookie, register} from "../api.js";

await obtainCsrfCookie();
await requireGuest();
document.getElementById('registerForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const firstName = document.getElementById('firstName').value;
    const lastName  = document.getElementById('lastName').value;
    const username  = document.getElementById('username').value;
    const email     = document.getElementById('email').value;
    const password  = document.getElementById('password').value;
    const passwordConfirmation = document.getElementById('passwordConfirmation').value;


    try {
        await register({ firstName, lastName, username, email, password, passwordConfirmation});
        await login(username, password);
        await requireAuth();
        forward('index.html');
    } catch (err) {
        setErrorInSession(err.message);
        window.location.reload();
    }
});

const errors = getErrorFromSession();
showErrors(errors);
clearErrorFromSession();