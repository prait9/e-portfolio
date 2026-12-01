# Prait Kirilo | Portfolio

A single-page portfolio showcasing Prait Kirilo’s projects, technical skills, education, and experience. Built with HTML, CSS, and vanilla JavaScript, the site runs without a package manager or a build step for local development.

## Features

- Four overlapping project cards that expand into a larger preview with links to GitHub and the live project.
- Responsive navigation and a light or dark theme that remembers the visitor’s preference.
- A contact form powered by FormSubmit and a temporary local portrait preview.

## Run locally

Open `index.html` in a browser to preview the site. To test the contact form, serve the repository over HTTP using a local server such as the VS Code Live Server extension. The recipient must activate FormSubmit before receiving messages.

## Add a project

The Projects section starts with four placeholder cards. To fill a slot, edit a `.project-card` button in `index.html`.

1. Set `aria-label` to the project name. This also supplies the title in the expanded preview.
2. Save the screenshot under `assets/projects/` and replace the placeholder `span` with an image, such as `<img class="project-cover" src="assets/projects/example.webp" alt="Screenshot of the project dashboard">`.
3. Set `data-github` to the repository URL and `data-live` to the public project URL. Leave either attribute empty if the corresponding link is unavailable.

## Repository structure

| Path | Purpose |
| --- | --- |
| `index.html` | Page content, project cards, and dialog markup |
| `styles.css` and `theme.css` | Layout, typography, color themes, and component styles |
| `main.js` | Navigation, project previews, portrait preview, and footer year |
| `theme.js` and `contact.js` | Theme preferences and contact form behavior |
| `assets/` | Local images and technology logos |
| `scripts/prepare-dist.ps1` | Validates local HTML references and refreshes the deployment files |
| `dist/` | Generated static files used for deployment |
| `.openai/hosting.json` | Sites hosting configuration |

## Prepare for deployment

Edit the source files in the repository root, then run the following command from that directory.

```powershell
powershell.exe -NoProfile -ExecutionPolicy Bypass -File scripts/prepare-dist.ps1
```

The script validates local file references and copies the source files and assets into `dist/`. Publishing is a separate step in Sites.
