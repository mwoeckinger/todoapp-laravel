import { obtainCsrfCookie, getUser, updateUser, logout } from "../api.js";
import {
    requireAuth,
    forward,
    getErrorFromSession,
    showErrors,
    clearErrorFromSession,
    setErrorInSession, configureHeader
} from "../util.js";

// CSRF + Auth sicherstellen
await obtainCsrfCookie();
const me = await requireAuth();
await configureHeader(me);

// DOM-Elemente referenzieren
const profileForm        = document.getElementById('profileForm');
const changePasswordForm = document.getElementById('changePasswordForm');
const btnLogout          = document.getElementById('btnLogout');
const inputUserName = document.getElementById('username');
const inputFirst     = document.getElementById('firstName');
const inputLast     = document.getElementById('lastName');
const inputCurrentPwd = document.getElementById('password');
const inputNewPwd     = document.getElementById('newPassword');
const inputConfirmPwd = document.getElementById('confirmPassword');


// Initialisiert die Profilseite mit den aktuellen Benutzerdaten.
await populateProfile();

async function populateProfile() {
    try {
        const me = await getUser();

        if (!me) throw new Error('Kein Benutzer geladen');

        // Backend liefert beim User Model: name, first_name, last_name, email, ...
        inputUserName.value = me.username ?? '';
        inputFirst.value    = me.firstName ?? '';
        inputLast.value     = me.lastName ?? '';
    } catch (err) {
        setErrorInSession(err.message);
    }
}

// Profil speichern (username, first_name, last_name)
profileForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const firstName = inputFirst.value.trim();
    const lastName  = inputLast.value.trim();
    const username  = inputUserName.value.trim();
    const payload = {firstName, lastName, username    };

    try {
        const res = await updateUser(payload);    // PUT /api/me
    } catch (err) {
        console.log(err);
        setErrorInSession(err.message);
    }
    //forward('profile.html'); // Weiterleitung zur Profilseite
});

// Passwort ändern (nur clientseitige Prüfung + Update über PUT /api/me)
changePasswordForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const currentPassword = inputCurrentPwd.value;
    const newPassword    = inputNewPwd.value;
    const passwordConfirmation = inputConfirmPwd.value;

    if (newPassword.length < 8) {
        return alert('Das neue Passwort muss mindestens 8 Zeichen haben.');
    }
    if (newPassword !== passwordConfirmation) {
        return alert('Die Passwortbestätigung stimmt nicht überein.');
    }

    const payload = { newPassword, passwordConfirmation, currentPassword };

    try {
        await obtainCsrfCookie();
        const res = await updateUser(payload);     // PUT /api/me mit { password }
        if (!res) throw new Error('Passwort-Update fehlgeschlagen');

        // Felder leeren
        inputCurrentPwd.value = '';
        inputNewPwd.value     = '';
        inputConfirmPwd.value = '';

    } catch (err) {
        setErrorInSession(err.message);
    }
    forward('profile.html'); // Weiterleitung zur Profilseite
});

// Logout
btnLogout.addEventListener('click', async () => {
    try {
        await obtainCsrfCookie();
        await logout();
    } catch (e) {
        console.error('Logout failed:', e);
    }
    forward('login.html');
});

const errors = getErrorFromSession();
showErrors(errors);

clearErrorFromSession();
