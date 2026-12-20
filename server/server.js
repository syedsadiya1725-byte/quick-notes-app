
const express = require("express");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.json());

// Frontend folder
const publicFolder = path.join(__dirname, "../public");

// Serve HTML, CSS and JavaScript files
app.use(express.static(publicFolder));

// JSON database file
const notesFile = path.join(__dirname, "notes.json");

// GET API - Fetch all notes
app.get("/notes", (req, res) => {
    try {
        const notes = JSON.parse(
            fs.readFileSync(notesFile, "utf8")
        );

        res.status(200).json(notes);

    } catch (error) {
        console.error("Error fetching notes:", error);

        res.status(500).json({
            success: false,
            message: "Unable to fetch notes"
        });
    }
});

// POST API - Add a new note
app.post("/notes", (req, res) => {
    try {
        const { text } = req.body;

        if (typeof text !== "string" || !text.trim()) {
            return res.status(400).json({
                success: false,
                message: "Note cannot be empty"
            });
        }

        const notes = JSON.parse(
            fs.readFileSync(notesFile, "utf8")
        );

        const newNote = {
            id: Date.now().toString(),
            text: text.trim()
        };

        notes.push(newNote);

        fs.writeFileSync(
            notesFile,
            JSON.stringify(notes, null, 2)
        );

        res.status(201).json({
            success: true,
            message: "Note added successfully",
            note: newNote
        });

    } catch (error) {
        console.error("Error adding note:", error);

        res.status(500).json({
            success: false,
            message: "Unable to save note"
        });
    }
});

// DELETE API - Delete a note
app.delete("/notes/:id", (req, res) => {
    try {
        const notes = JSON.parse(
            fs.readFileSync(notesFile, "utf8")
        );

        const updatedNotes = notes.filter(
            note => note.id !== req.params.id
        );

        if (updatedNotes.length === notes.length) {
            return res.status(404).json({
                success: false,
                message: "Note not found"
            });
        }

        fs.writeFileSync(
            notesFile,
            JSON.stringify(updatedNotes, null, 2)
        );

        res.status(200).json({
            success: true,
            message: "Note deleted successfully"
        });

    } catch (error) {
        console.error("Error deleting note:", error);

        res.status(500).json({
            success: false,
            message: "Unable to delete note"
        });
    }
});

// HOME ROUTE - Open frontend
app.get("/", (req, res) => {
    res.sendFile(
        path.join(publicFolder, "index.html")
    );
});

// Handle unknown API routes
app.use("/notes", (req, res) => {
    res.status(404).json({
        success: false,
        message: "API route not found"
    });
});

// Start server
app.listen(PORT, () => {
    console.log("--------------------------------");
    console.log("QUICK NOTES SERVER STARTED");
    console.log("--------------------------------");
    console.log(`Server URL: http://localhost:${PORT}`);
    console.log("GET    /notes");
    console.log("POST   /notes");
    console.log("DELETE /notes/:id");
    console.log("--------------------------------");
});
