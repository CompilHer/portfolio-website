# Personal Portfolio Website

A high-performance, responsive personal portfolio built with semantic HTML5,
modern CSS3, Bootstrap 5, and zero-dependency Vanilla JavaScript (ES6+).
Engineered for top-tier Core Web Vitals, strict WCAG accessibility, adaptive
dual-theme styling, and static cloud deployment on GitHub Pages.

![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=flat&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=flat&logo=css3&logoColor=white)
![Bootstrap 5](https://img.shields.io/badge/Bootstrap_5-7952B3?style=flat&logo=bootstrap&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=flat&logo=javascript&logoColor=black)
![Lighthouse](https://img.shields.io/badge/Lighthouse-100%2F100%2F100%2F100-brightgreen?style=flat&logo=lighthouse&logoColor=white)
![Status](https://img.shields.io/badge/Status-Live-brightgreen?style=flat)

---

## Live Demo

- **Production URL:** [https://compilher.github.io/portfolio-website/](https://compilher.github.io/portfolio-website/)

---

## Performance & Lighthouse Audits

Audited on production (`https://compilher.github.io/portfolio-website/`) using **Lighthouse 13.6.0**:

| Profile | Performance | Accessibility | Best Practices | SEO | FCP / LCP | TBT | CLS | Payload |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **Desktop** | **100** | **100** | **100** | **100** | 0.6 s / 0.6 s | 0 ms | 0.003 | 300 KiB |
| **Mobile (Slow 4G)** | **98** | **100** | **100** | **100** | 2.0 s / 2.0 s | 0 ms | 0 | 299 KiB |

- **Agentic Browsing:** `2/2` passed (well-formed accessibility tree and near-zero layout shift).
- **Asset Optimization:** 100% SVG and WebP media assets, subsetted Material Symbols icon font (`~4.3 KiB`), and `fetchpriority="high"` LCP prioritization.

---

## Key Features

- **Adaptive Dual Theme:** Slate Dark and Warm Editorial Light palettes with `localStorage` persistence, OS `prefers-color-scheme` fallback, and an inline pre-paint script to prevent theme flashing.
- **Global Command Palette (`Ctrl + K` / `⌘K`):** Native `<dialog>` quick-launcher for keyboard navigation across pages, projects, theme switching, and clipboard actions.
- **Interactive Hero Mini-CLI:** Live terminal widget on the home page supporting clickable chips and commands (`whoami`, `projects`, `stack`, `theme`, `profile`, `help`).
- **Perspective Wave Dot-Matrix Canvas:** Desktop-only ambient HTML5 `<canvas>` with localized cursor amplitude lift, deferred via `requestIdleCallback`, auto-paused when tabs are hidden, and strictly honoring `prefers-reduced-motion`.
- **Hybrid Project Filtering:** Zero-JS CSS radio category filters progressively enhanced with live text search, dynamic result counts, and empty-state feedback.
- **Interactive Contact & Field Log:** Real-time inline form validation with asynchronous Formspree Fetch API submission, one-click email copy, a scroll-synced timeline spine, and an accessible photo lightbox.

---

## Tech Stack

| Layer | Technology | Status |
| :--- | :--- | :--- |
| **Structure** | HTML5 (Semantic Markup & ARIA) | Active |
| **Styling** | CSS3 (Custom Properties, Flexbox, Grid) | Active |
| **UI Framework** | Bootstrap 5.3.3 (via CDN with SRI) | Active |
| **Interactivity** | Vanilla JavaScript (ES6+, zero build step) | Active |
| **Form Handling** | Formspree (Fetch API + honeypot) | Active |
| **Hosting** | GitHub Pages (HTTPS enforced) | Live |

---

## Project Structure

```text
portfolio-website/
├── index.html                  # Main entry point (Hero CLI, telemetry & featured builds)
├── README.md                   # Project documentation & verified audit metrics
├── LICENSE                     # MIT open-source license
├── .gitignore                  # Version control exclusions
│
├── pages/                      # Secondary HTML views
│   ├── about.html              # Profile, skills matrix, timeline spine & photo lightbox
│   ├── projects.html           # 5 verified builds with CSS + JS hybrid filtering
│   └── contact.html            # Availability, copy-email & Formspree contact form
│
├── css/                        # Modular stylesheets
│   ├── variables.css           # Design tokens (Slate Dark & Warm Editorial Light)
│   ├── style.css               # Core styles, overrides & GPU-composited micro-interactions
│   └── responsive.css          # Custom breakpoint refinements
│
├── js/                         # Progressive enhancement layer
│   └── main.js                 # Theme toggle, Ctrl+K palette, wave canvas, CLI & validation
│
└── assets/                     # Optimized static media (SVG & WebP only)
    ├── images/
    │   ├── gallery/            # Event & hardware bench photography (WebP)
    │   ├── profile/            # Adaptive SVG monogram avatar
    │   └── projects/           # Project thumbnails & previews (WebP)
    └── icons/                  # Adaptive SVG terminal favicon
```

---

## Development Roadmap

### Phase 1: Core Architecture & Responsive UI

- [x] Initialize modular, zero-build static directory structure
- [x] Configure `.gitignore`, MIT license, and project documentation
- [x] Define Slate Dark / Warm Editorial Light design tokens and content architecture
- [x] Build semantic HTML5 layout and Bootstrap 5 responsive grid sections
- [x] Implement custom CSS variables, pure-CSS filtering, and mobile refinements

### Phase 2: Interactivity, UX Polish & Production Deployment

- [x] Add core interactivity in `js/main.js` (theme switcher, live search, Formspree validation, copy-email)
- [x] Integrate immersive UX upgrades (`Ctrl+K` command palette, hero CLI, perspective wave canvas, lightbox, micro-interactions)
- [x] Standardize all media assets to WebP/SVG, subset Material Symbols font, and prioritize LCP
- [x] Deploy to GitHub Pages with HTTPS enforced and verify zero-error production loads
- [x] Run formal Mobile & Desktop Lighthouse audits and document verified metrics

---

## Running Locally

No build tools, bundlers, or package installation are required.

1. **Clone the repository:**

   ```bash
   git clone [https://github.com/CompilHer/portfolio-website.git](https://github.com/CompilHer/portfolio-website.git)
   cd portfolio-website
   ```

2. **Launch the site:**

   - Open `index.html` directly in any modern browser, **or**
   - Use the **Live Server** extension in VS Code for automatic reload on save.

---

## Author

**Aniket Aragkar**

- GitHub: [@CompilHer](https://github.com/CompilHer)
- LinkedIn: [Aniket Aragkar](https://www.linkedin.com/in/aniket-aragkar/)
- Email: [ani.aragkar@gmail.com](mailto:ani.aragkar@gmail.com)

---

## License

This project is open source and available under the [MIT License](LICENSE).