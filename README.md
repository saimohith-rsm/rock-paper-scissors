# Rock • Paper • Scissors — Mini Project

**Developer:** Sai Mohith — 2nd Year CSE, Vignan's University  
**Project Type:** Front-end only (HTML, CSS, JavaScript)  
**Folder:** `rock-paper-scissors/`

---

## Project Summary
A modern, responsive Rock–Paper–Scissors web application built with vanilla HTML, CSS, and JavaScript. Designed with a **Glassmorphism + Neon Glow** aesthetic and optimized for a 2nd-year B.Tech mini project: clean code, accessible UI, and engaging interactions.

---

## Features
- Modern UI: glassmorphism, neon glow, smooth animations.
- Responsive: mobile-first, tablet and desktop layouts.
- Interactive gameplay:
  - Player vs Computer (randomized choice).
  - Animated countdown before reveal.
  - Dynamic result display: **You Win / You Lose / Draw** with color feedback.
  - Player and computer scores + round counter.
- Sounds generated via WebAudio (no external audio files required).
- Restart/reset functionality (short-click: reset scores; long-press or right-click: reset leaderboard).
- LocalStorage leaderboard: preserves wins/losses/draws and scores across sessions.
- Keyboard accessibility: `1` = Rock, `2` = Paper, `3` = Scissors, `R` = Restart.
- Toast messages and subtle animations for a better UX.
- Theme toggle (dark / light) persisted in localStorage.

---

## Folder Structure
rock-paper-scissors/
│
├── index.html → Main game page
├── style.css → Styling for all elements
├── script.js → Game logic + interactivity
├── assets/
│ ├── images/
│ │ ├── rock.png
│ │ ├── paper.png
│ │ └── scissors.png
│ └── icons/
│ └── restart.svg
└── README.md


**Note:** Provide your own images (rock.png, paper.png, scissors.png) in `assets/images/`. The code uses these image paths for visuals.

---

## How to Run
1. Clone or download the `rock-paper-scissors/` folder.
2. Ensure `index.html`, `style.css`, and `script.js` are in the same folder and the images exist under `assets/images/`.
3. Open `index.html` in any modern web browser (Chrome, Edge, Firefox).
4. Play using taps/clicks or keyboard (1/2/3). Use `R` to restart.

---

## Technologies Used
- HTML5
- CSS3 (Flexbox & Grid)
- JavaScript (ES6+)
- WebAudio API (for synthetic sound effects)
- LocalStorage (for simple persistence)
- Google Fonts (Poppins)

---

## Developer Credit
**Developed by Sai Mohith** | 2nd Year CSE | Vignan's University

---

## Extensions & Ideas (Optional Enhancements)
- Add a server-side leaderboard (Node/Express + DB).
- Add animated particle effects on wins using Canvas or libraries.
- Add user avatars and match history page.
- Implement multiplayer using WebRTC or Socket.IO.
