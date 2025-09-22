import {getXsrfTokenFromCookie, setErrorInSession} from "./util.js";
const ENV = "dev"; // mock | dev | prod

export const API_URL = {
    mock: "http://127.0.0.1:3000",
    prod: "https://api.example.com",
    dev: "http://192.168.178.152:8000"
}[ENV];

// ToDos
export async function getTodos() {
    const res = await fetch(`${API_URL}/api/todos`, {
        method: 'GET',
        credentials: 'include',
        headers: { 'Accept': 'application/json' }
    });
    if (!res.ok) throw new Error('Fehler beim Abrufen der Todos');
    return res.json();
}

export async function getTodoById(todoId) {
    const res = await fetch(`${API_URL}/api/todos/${todoId}`, {
        method: 'GET',
        credentials: 'include',
        headers: { 'Accept': 'application/json' }
    });
    if (!res.ok) {
        let msg = 'Fehler beim Abrufen des Todos';
        try {
            const data = await res.json();
            if (data?.message) msg = data.message;
        } catch {}
        throw new Error(msg);
    }

    return res.json();
}

export async function createTodo(payload) {
    const res = await fetch(`${API_URL}/api/todos`, {
        method: 'POST',
        credentials: 'include',
        headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json',
            'X-XSRF-TOKEN': getXsrfTokenFromCookie()
        },
        body: JSON.stringify(payload )
    });

    if (!res.ok) {
        let msg = 'Fehler beim Erstellen des Todos';
        try {
            const data = await res.json();
            if (data?.message) msg = data.message;
        } catch {}
        throw new Error(msg);
    }
    return res.json();
}

export async function updateTodo(todoId, payload) {
    const res = await fetch(`${API_URL}/api/todos/${todoId}`, {
        method: 'PUT',
        credentials: 'include',
        headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json',
            'X-XSRF-TOKEN': getXsrfTokenFromCookie()
        },
        body: JSON.stringify(payload)
    });
    if (!res.ok) {
        let msg = 'Fehler beim Aktualisieren des Todos';
        try {
            const data = await res.json();
            if (data?.message) msg = data.message;
        } catch {}
        throw new Error(msg);
    }
    return res.json();
}

export async function setTodoDone(todoId, done) {
    const res = await fetch(`${API_URL}/api/todos/${todoId}`, {
        method: 'PUT',
        credentials: 'include',
        headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json',
            'X-XSRF-TOKEN': getXsrfTokenFromCookie()
        },
        body: JSON.stringify({ done: done })
    });
    if (!res.ok) {
        let msg = 'Fehler beim Abschließen des Todos';
        try {
            const data = await res.json();
            if (data?.message) msg = data.message;
        } catch {}
        throw new Error(msg);
    }
}

export async function deleteTodo(todoId) {
    const res = await fetch(`${API_URL}/api/todos/${todoId}`, {
        method: 'DELETE',
        credentials: 'include',
        headers: {
            'Accept': 'application/json',
            'X-XSRF-TOKEN': getXsrfTokenFromCookie()
        }
    });
    if (!res.ok) {
        let msg = 'Fehler beim Löschen des Todos';
        try {
            const data = await res.json();
            if (data?.message) msg = data.message;
        } catch {}
        throw new Error(msg);
    }
    return res;
}

// User
export async function getUser() {
    const res = await fetch(`${API_URL}/api/me`, {
        method: 'GET',
        credentials: 'include',
        headers: {
            'Accept': 'application/json',
            'X-XSRF-TOKEN': getXsrfTokenFromCookie()
        }
    });
    if (!res.ok) {
        let msg = 'Fehler beim Abrufen des Benutzers';
        try {
            const data = await res.json();
            console.log(data);
            if (data?.message) msg = data.message;
        } catch {
            throw new Error(msg);
        }
        throw new Error(msg);
    }
    return res.json();
}

export async function updateUser(payload) {
    const res = await fetch(`${API_URL}/api/me`, {
        method: 'PUT',
        credentials: 'include',
        headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json',
            'X-XSRF-TOKEN': getXsrfTokenFromCookie()
        },
        body: JSON.stringify(payload)
    });
    if (!res.ok) {
        let msg = 'Fehler beim Aktualisieren des Benutzers';
        try {
            const data = await res.json();
            if (data?.message) msg = data.message;
        } catch {}
        throw new Error(msg);
    }
    return res.json();
}

export async function deleteUser() {
    const res = await fetch(`${API_URL}/api/me`, {
        method: 'DELETE',
        credentials: 'include',
        headers: {
            'Accept': 'application/json',
            'X-XSRF-TOKEN': getXsrfTokenFromCookie()
        }
    });
    if (!res.ok) {
        let msg = 'Fehler beim Löschen des Benutzers';
        try {
            const data = await res.json();
            if (data?.message) msg = data.message;
        } catch {}
        throw new Error(msg);
    }
    return res;
}

// Authentication
export async function obtainCsrfCookie() {
    const res = await fetch(`${API_URL}/sanctum/csrf-cookie`, {
        method: 'GET',
        credentials: 'include'
    });
    console.log('CSRF Cookie Response:', res);
    if (!res.ok) throw new Error('Fehler beim Abrufen des CSRF-Tokens');
}

export async function login(login, password) {
    const res = await fetch(`${API_URL}/login`, {
        method: 'POST',
        credentials: 'include',
        headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json',
            'X-XSRF-TOKEN': getXsrfTokenFromCookie()
        },
        body: JSON.stringify({ login, password })
    });
    if (!res.ok) {
        let msg = 'Fehler beim Login';
        try {
            const data = await res.json();
            if (data?.message) msg = data.message;
        } catch {}
        throw new Error(msg);
    }
    return res.json();
}

export async function logout() {
    const res = await fetch(`${API_URL}/logout`, {
        method: 'POST',
        credentials: 'include',
        headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json',
            'X-XSRF-TOKEN': getXsrfTokenFromCookie()
        }
    });
    if (!res.ok) throw new Error('Fehler beim Logout');
    return res;
}

export async function register(payload) {
    const url = `${API_URL}/register`;

    console.log('Register URL:', url);
    console.log('Payload:', payload);

    const res = await fetch(url, {
        method: 'POST',
        credentials: 'include',
        headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json',
            'X-XSRF-TOKEN': getXsrfTokenFromCookie(),
        },
        body: JSON.stringify(payload),
    });

    if (!res.ok) {
        let msg = 'Fehler beim Erstellen des Benutzers';
        try {
            const data = await res.json();
            if (data?.message) msg = data.message;
        } catch {}
        throw new Error(msg);
    }

    return res.json();
}

export async function getUsers() {
    const res = await fetch(`${API_URL}/api/users`, {
        credentials: "include",
        headers: { Accept: "application/json" },
        'X-XSRF-TOKEN': getXsrfTokenFromCookie()
    });
    if (!res.ok) {
        let msg = 'Fehler beim Laden der Benutzer';
        try {
            const data = await res.json();
            if (data?.message) msg = data.message;
        } catch {}
        throw new Error(msg);
    }
    return res.json();
}