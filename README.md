# Nargiz — portfolio

A simple personal portfolio built with HTML, CSS, and JavaScript for a course site. Open `index.html` in a browser, or serve the folder with any static file server.

## Pages

- `index.html` — Home
- `about.html` — About
- `projects.html` — Projects
- `notes.html` — Notes and reflections

The navigation bar and footer are repeated on each page so the site works without a build step. `js/main.js` marks the current page and toggles the menu on small screens. Shared styles live in `css/style.css`.

## Folder structure

```
nargizz08.github.io/
├── index.html
├── about.html
├── projects.html
├── notes.html
├── css/
│   └── style.css
├── js/
│   └── main.js
├── images/
│   └── profile.jpg
└── README.md
```

Place a portrait at `images/profile.jpg`. Until that file is added, the Home page shows an empty frame.

The footer icon links to [github.com](https://github.com).
