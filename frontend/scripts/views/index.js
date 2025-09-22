import {
    clearErrorFromSession,
    forward,
    getErrorFromSession,
    requireAuth,
    setErrorInSession,
    showErrors, configureHeader
} from '../util.js';
import {createTodo, obtainCsrfCookie, getTodos, logout, updateTodo, setTodoDone, deleteTodo} from "../api.js";

// DOM-Elemente referenzieren
const todoList = document.getElementById('todoTableBody');
const modalEl    = document.getElementById('todoModal');
const todoModal  = new bootstrap.Modal(modalEl);
const todoId     = document.getElementById('todoId');
const todoTitle  = document.getElementById('todoTitle');
const dueDateEl    = document.getElementById('dueDate');
const priorityEl   = document.getElementById('priority');
const modalTitle = document.getElementById('todoModalLabel');
const btnSave    = document.getElementById('btnSaveTodo');
const btnNewTodo = document.getElementById('btnNewTodo');
const btnLogout = document.getElementById('btnLogout');
const tbody = document.getElementById('todoTableBody');
const btnShowDone = document.getElementById('btnShowDone');


// CSRF-Token erhalten und prüfen ob der Nutzer eingeloggt ist
initEventListeners();
const me = await requireAuth();
console.log('Logged in as:', me);
await configureHeader(me);
await obtainCsrfCookie();
await loadAndRenderTodos();
document.getElementById('userLabel').textContent = me?.firstName || me?.name;

// Lädt die To-dos vom Server und füllt die Tabelle.
async function loadAndRenderTodos() {
    try {
        const todos = await getTodos();
        fillTodoTable(todos);
    } catch (err) {
        setErrorInSession(err.message);
    }
}
// Befüllt die Haupttabelle mit den geladenen To-dos
function fillTodoTable(todos ) {
    todoList.innerHTML = ''; // Tabelle leeren
    todos.forEach((todo) => {
        const entry = document.createElement('tr');
        entry.classList.add('todo-row');
        entry.dataset.id = todo.id;
        entry.dataset.title = todo.title;
        entry.dataset.done = todo.done || 'false'; // Default status
        entry.dataset.dueDate = todo.dueDate ??  '';
        entry.dataset.priority = todo.priority || 'medium';

        const isOverdue = !todo.done && new Date(todo.dueDate) < new Date();
        const prioIconClass = {
            'low': 'bi-chevron-compact-down link-info',
            'medium': 'bi-dash-lg link-warning',
            'high': 'bi-chevron-double-up link-danger',
        }
        const doneButtonClass = todo.done ? 'btn-success' : 'btn-outline-success';
        const prioCls = prioIconClass[entry.dataset.priority];
        if (isOverdue) {
            entry.classList.add('table-danger'); // Bootstrap-Klasse für rote Zeile
        }
        entry.innerHTML = `<td>
                    <i class="bi ${prioCls}"></i>
                </td>
            <td>${entry.dataset.title} </td>
            <td>${new Date(entry.dataset.dueDate).toLocaleDateString('de-DE')}</td>
            `+
            `<td>
              <button class="btn btn-sm ${doneButtonClass} me-1 btn-done" id="btnDone-${todo.id}">
                <i class="bi bi-check2-circle"></i>
              </button>
              <button class="btn btn-sm btn-outline-danger me-1 btn-delete" id="btnDelete-${todo.id}">
                <i class="bi bi-trash"></i>
              </button>
            </td> 
    `;

        todoList.appendChild(entry);
    })
    applyDoneFilter(); // <— nach dem Befüllen anwenden
}


// UI-Helfer: aktualisiert Badge, Button-Style und Overdue-Hintergrund der Zeile
function renderRowState(tr, { done, dueDateISO }) {
    // Done-Button optisch toggeln
    const btn = tr.querySelector('.btn-done');
    if (btn) {
        btn.classList.toggle('btn-success', done);
        btn.classList.toggle('btn-outline-success', !done);
    }

    const iso = tr.dataset.dueDateISO;  // sauberes ISO-Datum
    const overdue = iso && new Date(iso) < new Date();

    // Tabellenzeile rot einfärben, wenn überfällig und nicht erledigt
    tr.classList.toggle('table-danger', !done && overdue);

    // Daten-Attribute aktualisieren
    tr.dataset.done = String(!!done);
}

// Filtert die To-dos nach dem "Erledigt"-Status
function applyDoneFilter() {
    const showCompleted = btnShowDone.dataset.active === "true";
    document.querySelectorAll('tr.todo-row').forEach(tr => {
        const isDone = tr.dataset.done === 'true';
        tr.style.display = (!showCompleted && isDone) ? 'none' : '';
    });
}
btnShowDone.addEventListener('click', () => {
    // Toggle state
    const active = btnShowDone.dataset.active === "true";
    btnShowDone.dataset.active = (!active).toString();

    // Optional: Button-Style anpassen
    btnShowDone.classList.toggle('btn-success', !active);
    btnShowDone.classList.toggle('btn-outline-success', active);

    applyDoneFilter();
});

// beim Start + bei Änderungen
btnShowDone?.addEventListener('change', applyDoneFilter);
/** Klick auf "Erledigt" schließt das To-do ab*/
async function handleTodoDone(e) {
    e.preventDefault();
    e.stopPropagation();

    const tr = e.target.closest('tr.todo-row');
    if (!tr) return;

    const id = tr.dataset.id;
    if (!id) return;

    // Toggle: wenn bereits erledigt -> wieder offen; sonst erledigen
    const currentlyDone = tr.dataset.done === 'true';
    const nextDone = !currentlyDone;

    try {
        await setTodoDone(id, nextDone);
        renderRowState(tr, {
            done: nextDone,
            // dueDate in ISO aus dataset holen, falls vorhanden; sonst leer
            dueDateISO: tr.dataset.dueDateISO || null
        });
    } catch (err) {
        setErrorInSession(err.message);
    }
    forward('index.html');
}

/** Klick auf "Löschen" */
async function handleDeleteTodo(e) {
    e.preventDefault();
    e.stopPropagation();

    const tr = e.target.closest('tr.todo-row');
    if (!tr) return;

    const id = tr.dataset.id;
    if (!id) return;

    if (!confirm('Wirklich löschen?')) return;

    try {
        await deleteTodo(id);
        tr.remove();
    } catch (err) {
        setErrorInSession(err.message);
    }
    forward('index.html');
}

// Klick auf eine Tabellenzelle öffnet das Modal zum Bearbeiten des To-dos
tbody.addEventListener('click', (e) => {
    if (e.target.closest('.btn-done')) {
        return handleTodoDone(e);
    }
    if (e.target.closest('.btn-delete')) {
        return handleDeleteTodo(e);
    }

    // Ab hier: Klick auf eine Tabellenzelle → Modal "Bearbeiten"
    const tr = e.target.closest('tr.todo-row');
    if (!tr) return;

    modalTitle.textContent = 'ToDo bearbeiten';
    btnSave.textContent = 'Speichern';

    // Form befüllen
    todoId.value    = tr.dataset.id || '';
    todoTitle.value = tr.dataset.title || '';
console.log(tr.dataset.dueDate);
    if (tr.dataset.dueDate) {
        dueDateEl.value = new Date(tr.dataset.dueDate).toISOString().split('T')[0];
    } else {
        dueDateEl.value = '';
    }
    priorityEl.value  = tr.dataset.priority || 'medium';

    todoModal.show();
});

// Initialisiert Event-Listener für die Buttons und Modal-Interaktionen
function initEventListeners() {
    // Klick auf "Neues To-do" öffnet das Modal im Erstellen-Modus
    btnNewTodo.addEventListener("click", () => {
        // Modal in Erstellen-Modus umschalten
        modalTitle.textContent = 'ToDo erstellen';
        btnSave.textContent = 'Erstellen';

        // Eingabefelder leeren
        todoId.value = '';
        todoTitle.value = '';
        dueDateEl.value = '';
        priorityEl.value = 'medium';

        const todoModal = new bootstrap.Modal(modalEl);
        todoModal.show();
    });

    // Klick auf "Speichern" im Modal
    btnSave.addEventListener('click', async (e) => {
        e.preventDefault();
        const id = todoId.value;
        const title = todoTitle.value.trim();
        const dueDate = dueDateEl.value ? new Date(dueDateEl.value).toISOString() : null;
        console.log(title, dueDate);
        const priority = priorityEl.value === 'low' ? 'low' : priorityEl.value === 'high' ? 'high' : 'medium';

        if (!title) {
            alert('Bitte Titel eingeben!');
            return;
        }
        try {
            if (id) {
                // Update
                await updateTodo(id, {title, dueDate, priority});
            } else {
                // Create
                await createTodo({title, dueDate, priority});
            }
        } catch (error) {
            setErrorInSession(error.message);
        }
            forward('index.html'); // Zurück zur Hauptseite
    });

    // Klick auf "Logout"
    btnLogout.addEventListener('click', async () => {
        try {
            await logout();
        } catch (e) {
            setErrorInSession('Logout fehlgeschlagen. Bitte versuche es erneut.');
        }
        forward('login.html'); // Weiterleitung zur Login-Seite
    });
}

// Zeige eventuelle Fehler aus der Session an
const errors = getErrorFromSession();
showErrors(errors);
clearErrorFromSession();
