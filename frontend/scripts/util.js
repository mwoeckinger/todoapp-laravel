//HTML escaping um XSS zu verhindern
import {getUser} from "./api.js";

// Weiterleitungsfunktion
export function forward(page, ...params) {
    const baseUrl = window.location.origin; // Basis-URL der Anwendung
    const url = new URL(page, baseUrl);

    // Parameter hinzufügen, falls vorhanden
    if (params.length > 0) {
        params.forEach(param => url.searchParams.append('param', param));
    }
    window.location.href = url.toString(); // Weiterleitung zur neuen URL
}

export async function requireAuth() {
    try {
        const me = await getUser();
        if (me && (me.username || me.id)) {
            return me;                         // eingeloggt
        }
    } catch (e) {
        forward('login.html');
    }
}

export async function requireGuest() {
    try {
        const me = await getUser();
        if (me && (me.username || me.id)) {
            forward('index.html');             // eingeloggt
        }
    } catch (e) {
        // Kein eingeloggter User, also weiter zur Seite
    }
}
export function getXsrfTokenFromCookie() {
    const hit = document.cookie.split('; ').find(p => p.startsWith('XSRF-TOKEN='));
    return hit ? decodeURIComponent(hit.split('=')[1]) : '';
}


// Fehler in Session als Array speichern
export function setErrorInSession(error) {
    sessionStorage.setItem('error', JSON.stringify(error));
}

// Fehler aus Session lesen
export function getErrorFromSession() {
    const error = sessionStorage.getItem('error');
    sessionStorage.removeItem('error'); // Fehler nach dem Lesen entfernen
    return error ? JSON.parse(error) : null;
}

// Fehler aus Session entfernen
export function clearErrorFromSession() {
    sessionStorage.removeItem('error');
}

export function showErrors(errors) {
    const errorBox = document.getElementById('errorBox');
    const errorLabel = document.getElementById('errorLabel');
    if (errors) {
        errorLabel.textContent = errors;
        errorBox.classList.remove('d-none'); // sichtbar machen
    } else {
        errorBox.classList.add('d-none'); // verstecken
    }
}

export async function configureHeader(me) {
    if (!me?.isAdmin) {
        const adminLink = document.getElementById('adminLink');
        if (adminLink) {
            adminLink.style.display = 'none';
        }
    }
}
