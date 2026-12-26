# Nikhara website

Plain HTML, CSS and JavaScript with one small Node server. Nothing to install or build.

| File | What it is |
| ---- | ---------- |
| `public/company.js` | company name, founder, address, email. Put the real ones in and set `draft: false` before going live |
| `public/index.html` | all the words, the price too |
| `public/style.css`, `public/main.js` | look and behaviour |
| `serve.mjs` | the server; saves contact form messages |

## On this computer
`node serve.mjs`, then open http://localhost:5220

## On Netlify
Connect this repository; `netlify.toml` has the settings. Turn on form detection under Forms once, then deploy again: contact messages show up there.

## On your own server
With Docker:

    docker build -t nikhara-website .
    docker run -d --restart unless-stopped -p 80:3000 -v nikhara-messages:/messages nikhara-website

Without Docker (Node 18 or newer): `HOST=0.0.0.0 PORT=80 node serve.mjs`

For https, put it behind Nginx, Caddy, Dokploy or Cloudflare and point the domain there.

Messages from the contact form are in `messages/contact.jsonl` (with Docker: the `nikhara-messages` volume), one message a line. No email is sent.
