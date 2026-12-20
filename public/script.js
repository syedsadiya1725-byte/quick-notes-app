
const noteInput = document.getElementById("noteInput");
const addNoteBtn = document.getElementById("addNoteBtn");
const notesList = document.getElementById("notesList");
const noteCount = document.getElementById("noteCount");
const message = document.getElementById("message");

const API_URL = "/notes";

// Load all notes
async function loadNotes() {
    try {
        const response = await fetch(API_URL);

        if (!response.ok) {
            throw new Error("Failed to load notes");
        }

        const notes = await response.json();

        displayNotes(notes);
    } catch (error) {
        notesList.innerHTML =
            '<p class="empty-message">Unable to load notes. Please try again.</p>';
    }
}

// Display notes
function displayNotes(notes) {
    notesList.innerHTML = "";

    noteCount.textContent =
        `${notes.length} ${notes.length === 1 ? "note" : "notes"}`;

    if (notes.length === 0) {
        notesList.innerHTML =
            '<p class="empty-message">No notes yet. Create your first note!</p>';
        return;
    }

    notes.forEach(note => {
        const card = document.createElement("div");
        card.className = "note-card";

        const noteText = document.createElement("p");
        noteText.className = "note-text";
        noteText.textContent = note.text;

        const deleteBtn = document.createElement("button");
        deleteBtn.className = "delete-btn";
        deleteBtn.textContent = "Delete";

        deleteBtn.addEventListener("click", () => {
            deleteNote(note.id);
        });

        card.appendChild(noteText);
        card.appendChild(deleteBtn);

        notesList.appendChild(card);
    });
}

// Add a new note
async function addNote() {
    const text = noteInput.value.trim();

    if (!text) {
        message.textContent = "Please write a note first!";
        return;
    }

    addNoteBtn.disabled = true;
    addNoteBtn.textContent = "Adding...";

    try {
        const response = await fetch(API_URL, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ text })
        });

        if (!response.ok) {
            throw new Error("Unable to add note");
        }

        noteInput.value = "";
        message.textContent = "Note added successfully!";

        await loadNotes();
    } catch (error) {
        message.textContent = "Something went wrong. Try again.";
    } finally {
        addNoteBtn.disabled = false;
        addNoteBtn.textContent = "+ Add Note";
    }
}

// Delete a note
async function deleteNote(id) {
    try {
        const response = await fetch(`${API_URL}/${id}`, {
            method: "DELETE"
        });

        if (!response.ok) {
            throw new Error("Unable to delete note");
        }

        message.textContent = "Note deleted successfully!";

        await loadNotes();
    } catch (error) {
        message.textContent = "Could not delete note. Try again.";
    }
}

// Button click event
addNoteBtn.addEventListener("click", addNote);

// Load notes when page opens
loadNotes();
