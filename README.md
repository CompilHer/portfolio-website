# Personal Portfolio Website

A responsive, static personal portfolio built with semantic HTML5, modern CSS3,
Bootstrap 5, and Vanilla JavaScript (ES6+). Designed with a modular file
architecture, adaptive dark/light theming, WebP asset optimization, and static
cloud deployment readiness.

![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=flat&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=flat&logo=css3&logoColor=white)
![Bootstrap 5](https://img.shields.io/badge/Bootstrap_5-7952B3?style=flat&logo=bootstrap&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=flat&logo=javascript&logoColor=black)
![Status](https://img.shields.io/badge/Status-Pre--Deployment-blue?style=flat)

---

## Live Demo

- **Production URL:** _Pending deployment (GitHub Pages)_

---

## Tech Stack

| Layer | Technology | Status |
| :--- | :--- | :--- |
| **Structure** | HTML5 (Semantic Markup) | Active |
| **Styling** | CSS3 (Custom Properties, Flexbox, Grid) | Active |
| **UI Framework** | Bootstrap 5 (via CDN) | Active |
| **Interactivity** | Vanilla JavaScript (ES6+) | Active |

---

## Project Structure

```text
portfolio-website/
├── index.html                  # Main entry point
├── README.md                   # Project documentation
├── LICENSE                     # Open-source license
├── .gitignore                  # Version control exclusions
│
├── pages/                      # Secondary HTML views
│   ├── about.html
│   ├── projects.html
│   └── contact.html
│
├── css/                        # Custom stylesheets
│   ├── variables.css           # Design tokens (Slate Dark & Warm Editorial Light)
│   ├── style.css               # Core styles, Bootstrap overrides & CSS filters
│   └── responsive.css          # Custom breakpoint refinements
│
├── js/                         # JavaScript modules
│   └── main.js                 # Theme switcher, project search, form validation & copy-email
│
└── assets/                     # Static media & icons
    ├── images/
    │   ├── gallery/            # Event & hardware bench photography (WebP)
    │   ├── profile/            # Adaptive SVG monogram avatar
    │   └── projects/           # Project thumbnails & previews (WebP)
    └── icons/                  # Adaptive SVG terminal favicon
```

---

## Development Roadmap

### Phase 1: Core Architecture & Responsive UI

- [x] Initialize industry-standard directory structure
- [x] Configure `.gitignore` and project documentation
- [x] Define visual theme, typography, and content architecture
- [x] Build semantic HTML5 layout and Bootstrap 5 grid sections
- [x] Implement custom CSS variables, styling, and mobile responsiveness

### Phase 2: Interactivity & Polish

- [x] Add interactive features in `js/main.js` (theme toggle, live search, form validation, copy-email)
- [x] Optimize image assets (WebP conversion, lazy loading, LCP priority)
- [ ] Run Lighthouse accessibility, SEO, and performance audits
- [ ] Deploy to static hosting and attach live preview screenshots

---

## Running Locally

No build tools or package installation are required.

1. **Clone the repository:**

   ```bash
   git clone https://github.com/CompilHer/portfolio-website.git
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