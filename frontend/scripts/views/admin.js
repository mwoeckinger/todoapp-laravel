import {API_URL, getUsers, obtainCsrfCookie, logout} from "../api.js";
import {
    clearErrorFromSession, configureHeader,
    getErrorFromSession,
    getXsrfTokenFromCookie,
    setErrorInSession,
    showErrors,
} from "../util.js";
import { requireAuth, forward } from "../util.js";


const tbody   = document.getElementById("usersTbody");
const infoEl  = document.getElementById("infoBox");
const btnLogout = document.getElementById("btnLogout");

function showInfo(msg) {
    infoEl.textContent = msg;
    infoEl.classList.remove("d-none");
    setTimeout(() => infoEl.classList.add("d-none"), 2500);
}

await obtainCsrfCookie();
const me = await requireAuth(); // redirectet bei Bedarf
if (!me?.isAdmin) {
    setTimeout(() => forward("index.html"), 1200);
}
await configureHeader(me);
await loadUsers();


// lädt alle User (GET /api/users)
async function loadUsers() {
    tbody.innerHTML = `<tr><td colspan="5" class="text-muted">Laden…</td></tr>`;
    try {
        const users = await getUsers();
        renderUsers(users);
    } catch (err) {
        setErrorInSession(err.message);
        showErrors(getErrorFromSession());
    }
}

function renderUsers(users) {
    tbody.innerHTML = "";
    if (!Array.isArray(users) || users.length === 0) {
        tbody.innerHTML = `<tr><td colspan="5" class="text-muted">Keine Benutzer vorhanden.</td></tr>`;
        return;
    }
    console.log(users);
    for (const u of users) {
        const tr = document.createElement("tr");
        const username = u.username;
        const firstName = u.firstName || "";
        const lastName = u.lastName || "";
        const email = u.email || "";
        const fullName = [firstName, lastName].filter(Boolean).join(" ").trim();
        tr.dataset.id = u.id;
        tr.dataset.username = username;
        tr.dataset.firstName = firstName;
        tr.dataset.lastName = lastName;
        tr.dataset.email = email;

        tr.innerHTML = `
      <td>${firstName}</td>
      <td>${lastName || "—"}</td>
      <td>${username ?? "—"}</td>
      <td>${email ?? "—"}</td>
      <td>
        <button class="btn btn-sm btn-outline-danger btn-delete" ${me?.id === u.id ? "disabled" : ""}>
          Löschen
        </button>
      </td>
    `;
        tbody.appendChild(tr);
    }
}

// Delegation für Delete-Buttons
tbody.addEventListener("click", async (e) => {
    const btn = e.target.closest(".btn-delete");
    if (!btn) return;

    const tr = e.target.closest("tr");
    const id = tr?.dataset?.id;
    if (!id) return;

    if (btn.disabled) return; // eigenes Konto nicht löschbar per UI
    if (!confirm(`Benutzer ${tr.dataset.username} wirklich löschen?`)) return;

    try {
        await obtainCsrfCookie();
        await deleteUserAdmin(id);
        tr.remove();
        showInfo("Benutzer gelöscht.");
        if (!tbody.children.length) {
            tbody.innerHTML = `<tr><td colspan="5" class="text-muted">Keine Benutzer vorhanden.</td></tr>`;
        }
    } catch (err) {
        setErrorInSession(err.message);
        showErrors(getErrorFromSession());
    }
});

async function deleteUserAdmin(id) {
    const token = getXsrfTokenFromCookie();
    const res = await fetch(`${API_URL}/api/users/${id}`, {
        method: "DELETE",
        credentials: "include",
        headers: {
            Accept: "application/json",
            "X-XSRF-TOKEN": token,
        },
    });
    if (!res.ok) {
        let msg = `Löschen fehlgeschlagen (${res.status})`;
        try {
            const data = await res.json();
            if (data?.message) msg = data.message;
        } catch {}
        throw new Error(msg);
    }
}

// Logout
btnLogout.addEventListener("click", async () => {
    try {
        await obtainCsrfCookie();
        await logout();
    } catch {}
    forward("login.html");
});

const errors = getErrorFromSession();
showErrors(errors);
clearErrorFromSession();