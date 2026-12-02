# Prait Kirilo | Portfolio

A single-page portfolio showcasing Prait Kirilo’s projects, technical skills, education, and experience. Built with HTML, CSS, and vanilla JavaScript, the site runs without a package manager or a build step for local development.

## Features

- Four overlapping project cards that expand into a larger preview with links to GitHub and the live project.
- Responsive navigation and a light or dark theme that remembers the visitor’s preference.
- A dedicated Contact page with a Gmail draft form and a Free Time page.

## Run locally

Open `index.html` in a browser to preview the site. The contact form opens a prefilled Gmail draft in a new tab. Visitors sign in to Gmail if prompted, then send the draft from their own account.

The animation plays once per browser tab when the homepage opens at the top. Section links open directly, and the animation respects the visitor’s reduced-motion preference.

## Add a project

To edit a project or fill a placeholder, edit its `.project-card` button in `index.html`.

1. Set `aria-label` to the project name. This also supplies the title in the expanded preview.
2. Save the screenshot under `assets/projects/` and replace the placeholder `span` with an image, such as `<img class="project-cover" src="assets/projects/example.webp" alt="Screenshot of the project dashboard">`.
3. Set `data-github` to the repository URL and `data-live` to the public project URL. Leave either attribute empty if the corresponding link is unavailable.

### Fight The Beast

Set `data-live` on the Fight The Beast card to the public `https://www.roblox.com/games/...` link. Running `scripts/prepare-dist.ps1` with internet access resolves the current Roblox thumbnail and includes it in `dist/index.html`. Preview the `dist` page to see the fetched cover. Run the build again and republish to pick up later thumbnail changes.

## Repository structure

| Path | Purpose |
| --- | --- |
| `index.html`, `contact.html`, and `free-time.html` | Portfolio pages and project dialog markup |
| `styles.css` and `theme.css` | Layout, typography, color themes, and component styles |
| `main.js` | Navigation, project previews, skills orbit, and footer year |
| `theme.js` | Theme preferences |
| `assets/` | Local images and technology logos |
| `scripts/prepare-dist.ps1` | Validates local HTML references and refreshes the deployment files |
| `dist/` | Generated static files used for deployment |
| `.openai/hosting.json` | Sites hosting configuration |
