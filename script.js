// DOM Elements - Notes
const noteForm = document.getElementById("noteForm");
const noteId = document.getElementById("noteId");
const noteTitle = document.getElementById("noteTitle");
const noteCategory = document.getElementById("noteCategory");
const noteContent = document.getElementById("noteContent");
const notesContainer = document.getElementById("notesContainer");
const noteSearch = document.getElementById("noteSearch");
const noteSubmit = document.getElementById("noteSubmit");
const cancelNoteEdit = document.getElementById("cancelNoteEdit");

// DOM Elements - Reminders
const reminderForm = document.getElementById("reminderForm");
const reminderId = document.getElementById("reminderId");
const reminderTitle = document.getElementById("reminderTitle");
const reminderDate = document.getElementById("reminderDate");
const reminderTime = document.getElementById("reminderTime");
const remindersContainer = document.getElementById("remindersContainer");
const reminderSearch = document.getElementById("reminderSearch");
const reminderSubmit = document.getElementById("reminderSubmit");
const cancelReminderEdit = document.getElementById("cancelReminderEdit");
const filterButtons = document.querySelectorAll(".filter-buttons button");

// State
let notes = loadData("myNotes");
let reminders = loadData("myReminders");
let currentFilter = "all";

// Local Storage helpers
function loadData(key) {
    try {
        const data = JSON.parse(localStorage.getItem(key));
        return Array.isArray(data) ? data : [];
    } catch (error) {
        console.error("Error loading data:", error);
        return [];
    }
}

function saveData() {
    localStorage.setItem("myNotes", JSON.stringify(notes));
    localStorage.setItem("myReminders", JSON.stringify(reminders));
}

function generateId() {
    return Date.now().toString() + Math.random().toString(16).slice(2);
}

// --- Notes Management ---

noteForm.addEventListener("submit", function (e) {
    e.preventDefault();

    const title = noteTitle.value.trim();
    const category = noteCategory.value;
    const content = noteContent.value.trim();

    if (!title || !content) {
        alert("Please enter note title and content.");
        return;
    }

    if (noteId.value) {
        const note = notes.find(n => n.id === noteId.value);
        if (note) {
            note.title = title;
            note.category = category;
            note.content = content;
        }
        alert("Note updated successfully!");
    } else {
        notes.push({
            id: generateId(),
            title: title,
            category: category,
            content: content,
            createdAt: new Date().toLocaleString()
        });
        alert("Note added successfully!");
    }

    saveData();
    renderNotes();
    resetNoteForm();
});

function renderNotes() {
    notesContainer.innerHTML = "";
    const searchText = noteSearch.value.trim().toLowerCase();

    const filtered = notes.filter(note =>
        note.title.toLowerCase().includes(searchText) ||
        note.content.toLowerCase().includes(searchText) ||
        note.category.toLowerCase().includes(searchText)
    );

    if (filtered.length === 0) {
        notesContainer.innerHTML = '<p class="empty-message">No notes found.</p>';
        updateDashboard();
        return;
    }

    filtered.forEach(note => {
        const card = document.createElement("div");
        card.className = "note-card";

        const heading = document.createElement("h3");
        heading.textContent = note.title;

        const category = document.createElement("span");
        category.className = "category";
        category.textContent = note.category;

        const content = document.createElement("p");
        content.textContent = note.content;

        const date = document.createElement("small");
        date.textContent = "Created: " + note.createdAt;

        const actions = document.createElement("div");
        actions.className = "card-actions";

        const editBtn = document.createElement("button");
        editBtn.className = "edit-btn";
        editBtn.textContent = "Edit";
        editBtn.addEventListener("click", () => editNote(note.id));

        const deleteBtn = document.createElement("button");
        deleteBtn.className = "delete-btn";
        deleteBtn.textContent = "Delete";
        deleteBtn.addEventListener("click", () => deleteNote(note.id));

        actions.append(editBtn, deleteBtn);
        card.append(heading, category, content, date, actions);
        notesContainer.appendChild(card);
    });

    updateDashboard();
}

function editNote(id) {
    const note = notes.find(n => n.id === id);
    if (!note) return;

    noteId.value = note.id;
    noteTitle.value = note.title;
    noteCategory.value = note.category;
    noteContent.value = note.content;

    noteSubmit.textContent = "Update Note";
    cancelNoteEdit.hidden = false;
    noteForm.scrollIntoView({ behavior: "smooth" });
}

function deleteNote(id) {
    if (!confirm("Are you sure you want to delete this note?")) return;

    notes = notes.filter(n => n.id !== id);
    saveData();
    renderNotes();
}

function resetNoteForm() {
    noteForm.reset();
    noteId.value = "";
    noteSubmit.textContent = "Add Note";
    cancelNoteEdit.hidden = true;
}

cancelNoteEdit.addEventListener("click", resetNoteForm);
noteSearch.addEventListener("input", renderNotes);

// --- Reminders Management ---

reminderForm.addEventListener("submit", function (e) {
    e.preventDefault();

    const title = reminderTitle.value.trim();
    const date = reminderDate.value;
    const time = reminderTime.value;

    if (!title || !date || !time) {
        alert("Please fill in all reminder details.");
        return;
    }

    const reminderDateTime = new Date(date + "T" + time);
    if (isNaN(reminderDateTime.getTime())) {
        alert("Please enter a valid date and time.");
        return;
    }

    if (reminderDateTime <= new Date()) {
        alert("Please choose a future date and time.");
        return;
    }

    if (reminderId.value) {
        const reminder = reminders.find(r => r.id === reminderId.value);
        if (reminder) {
            reminder.title = title;
            reminder.date = date;
            reminder.time = time;
            reminder.notified = false;
        }
        alert("Reminder updated successfully!");
    } else {
        reminders.push({
            id: generateId(),
            title: title,
            date: date,
            time: time,
            completed: false,
            notified: false
        });
        alert("Reminder added successfully!");
    }

    saveData();
    renderReminders();
    resetReminderForm();
});

function renderReminders() {
    remindersContainer.innerHTML = "";
    const searchText = reminderSearch.value.trim().toLowerCase();

    const filtered = reminders.filter(reminder => {
        const matchesSearch = reminder.title.toLowerCase().includes(searchText);
        const matchesFilter =
            currentFilter === "all" ||
            (currentFilter === "pending" && !reminder.completed) ||
            (currentFilter === "completed" && reminder.completed);

        return matchesSearch && matchesFilter;
    });

    if (filtered.length === 0) {
        remindersContainer.innerHTML = '<p class="empty-message">No reminders found.</p>';
        updateDashboard();
        return;
    }

    filtered.sort((a, b) => {
        return new Date(a.date + "T" + a.time) - new Date(b.date + "T" + b.time);
    });

    filtered.forEach(reminder => {
        const card = document.createElement("div");
        card.className = "reminder-card";
        if (reminder.completed) {
            card.classList.add("completed");
        }

        const heading = document.createElement("h3");
        heading.textContent = reminder.title;

        const dateText = document.createElement("p");
        dateText.textContent = `Date: ${reminder.date} | Time: ${reminder.time}`;

        const status = document.createElement("p");
        status.textContent = `Status: ${reminder.completed ? "Completed" : "Pending"}`;

        const actions = document.createElement("div");
        actions.className = "card-actions";

        const toggleBtn = document.createElement("button");
        toggleBtn.textContent = reminder.completed ? "Undo" : "Complete";
        toggleBtn.addEventListener("click", () => toggleComplete(reminder.id));

        const editBtn = document.createElement("button");
        editBtn.className = "edit-btn";
        editBtn.textContent = "Edit";
        editBtn.addEventListener("click", () => editReminder(reminder.id));

        const deleteBtn = document.createElement("button");
        deleteBtn.className = "delete-btn";
        deleteBtn.textContent = "Delete";
        deleteBtn.addEventListener("click", () => deleteReminder(reminder.id));

        actions.append(toggleBtn, editBtn, deleteBtn);
        card.append(heading, dateText, status, actions);
        remindersContainer.appendChild(card);
    });

    updateDashboard();
}

function toggleComplete(id) {
    const reminder = reminders.find(r => r.id === id);
    if (!reminder) return;

    reminder.completed = !reminder.completed;
    saveData();
    renderReminders();
}

function editReminder(id) {
    const reminder = reminders.find(r => r.id === id);
    if (!reminder) return;

    reminderId.value = reminder.id;
    reminderTitle.value = reminder.title;
    reminderDate.value = reminder.date;
    reminderTime.value = reminder.time;

    reminderSubmit.textContent = "Update Reminder";
    cancelReminderEdit.hidden = false;
    reminderForm.scrollIntoView({ behavior: "smooth" });
}

function deleteReminder(id) {
    if (!confirm("Are you sure you want to delete this reminder?")) return;

    reminders = reminders.filter(r => r.id !== id);
    saveData();
    renderReminders();
}

function resetReminderForm() {
    reminderForm.reset();
    reminderId.value = "";
    reminderSubmit.textContent = "Add Reminder";
    cancelReminderEdit.hidden = true;
}

cancelReminderEdit.addEventListener("click", resetReminderForm);
reminderSearch.addEventListener("input", renderReminders);

// Filter buttons
filterButtons.forEach(button => {
    button.addEventListener("click", () => {
        filterButtons.forEach(btn => btn.classList.remove("active"));
        button.classList.add("active");
        currentFilter = button.dataset.filter;
        renderReminders();
    });
});

// --- Dashboard & Notifications ---

function updateDashboard() {
    document.getElementById("totalNotes").textContent = notes.length;
    document.getElementById("totalReminders").textContent = reminders.length;
    document.getElementById("completedReminders").textContent = reminders.filter(r => r.completed).length;
}

function checkReminders() {
    const now = new Date();

    reminders.forEach(reminder => {
        if (reminder.completed || reminder.notified) return;

        const reminderDateTime = new Date(reminder.date + "T" + reminder.time);
        if (!isNaN(reminderDateTime.getTime()) && now >= reminderDateTime) {
            reminder.notified = true;
            saveData();
            alert(`Reminder Alert!\n\nYour task is: ${reminder.title}`);
        }
    });
}

// Initial application load
renderNotes();
renderReminders();
checkReminders();

// Periodic reminder check
setInterval(checkReminders, 15000);
