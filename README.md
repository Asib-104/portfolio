# Atikur Rahman Asib — Portfolio

Personal portfolio built with **HTML, CSS, and Node.js (Express)**.

## Run it locally

```bash
npm install
npm start
```

Then open http://localhost:3000

For auto-reload while editing: `npm run dev`

## Add your photo

Drop your profile picture into `public/assets/` and name it **`asib.jpg`**.
(Until you do, the About section shows an "AR" monogram placeholder.)

## Project structure

```
portfolio/
├─ server.js            Express server + /api/contact endpoint
├─ package.json
├─ data/
│  └─ messages.json     contact-form submissions land here
└─ public/
   ├─ index.html
   ├─ css/style.css
   ├─ js/main.js
   └─ assets/asib.jpg   ← your photo goes here
```

## Contact form

The form POSTs to `/api/contact`, which validates the input and appends it to
`data/messages.json`. To receive messages by email instead, replace the "save"
block in `server.js` with [nodemailer](https://nodemailer.com/) or an email API
(Resend, SendGrid, etc.) and add your SMTP/API credentials via environment
variables — never commit them.

## Deploy

This runs anywhere Node runs — Render, Railway, Fly.io, a VPS, etc. Most hosts
detect `npm start` automatically. Set the `PORT` env var if the host requires it
(the server already reads `process.env.PORT`).
