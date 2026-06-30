// server.js — Express backend for the portfolio
// Serves the static site from /public and handles the contact form.

const express = require("express");
const path = require("path");
const fs = require("fs");

const app = express();
const PORT = process.env.PORT || 3000;

// --- Middleware ---
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, "public")));

// --- Contact form endpoint ---
// Validates the message and saves it to data/messages.json.
// (Swap the "save" block for nodemailer/an email API when you want real delivery.)
const MESSAGES_FILE = path.join(__dirname, "data", "messages.json");

function readMessages() {
  try {
    return JSON.parse(fs.readFileSync(MESSAGES_FILE, "utf8"));
  } catch {
    return [];
  }
}

app.post("/api/contact", (req, res) => {
  const { name, email, message } = req.body || {};

  // Basic validation
  if (!name || !email || !message) {
    return res
      .status(400)
      .json({ ok: false, error: "Please fill in your name, email, and message." });
  }
  const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  if (!emailOk) {
    return res.status(400).json({ ok: false, error: "That email address looks off." });
  }

  const entry = {
    name: String(name).slice(0, 120),
    email: String(email).slice(0, 160),
    message: String(message).slice(0, 4000),
    receivedAt: new Date().toISOString(),
  };

  try {
    const messages = readMessages();
    messages.push(entry);
    fs.mkdirSync(path.dirname(MESSAGES_FILE), { recursive: true });
    fs.writeFileSync(MESSAGES_FILE, JSON.stringify(messages, null, 2));
  } catch (err) {
    console.error("Failed to save message:", err);
    return res.status(500).json({ ok: false, error: "Something broke on our end. Try again." });
  }

  console.log(`New message from ${entry.name} <${entry.email}>`);
  return res.json({ ok: true, message: "Thanks — your message has been received." });
});

// --- Fallback to index for the single page ---
app.get("*", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

app.listen(PORT, () => {
  console.log(`Portfolio running at http://localhost:${PORT}`);
});
