# 🏆 Quiz Champion — KBC Style Game

A **Kaun Banega Crorepati (KBC)** style quiz game built with pure **HTML5 + CSS + JavaScript** — no libraries, no build step. Pick a category, answer 15 questions, use your lifelines, and climb the money ladder all the way to **₹1 Crore**!

**▶️ Play it live:** _(add your GitHub Pages link here after deploying)_

---

## 🎮 How to play

1. **Pick a category** on the start screen — the game asks *"Aap kis subject me khelna chahoge?"*
2. Answer each multiple-choice question (**A / B / C / D**) before the **30-second** timer runs out.
3. Every correct answer moves you **up the money ladder**.
4. A wrong answer ends the game — but you keep the money from the last **safe checkpoint**.
5. You can **Quit** any time and walk away with your current winnings.

## 🧠 Categories
- 🤖 **Artificial Intelligence** — robots, machine learning & the future
- 🌍 **General Knowledge** — a bit of everything
- 🔬 **Science & Technology**
- 🏏 **Sports**
- 💻 **Computers & Programming**
- 🎬 **Bollywood & Movies**

> Each category has 15 questions. Options are **shuffled every game**, so it stays fresh.

## 🆘 Lifelines (each usable once)
- **50:50** — removes two wrong options
- **📊 Audience Poll** — the audience votes (usually leans correct)
- **📞 Phone a Friend** — a friend suggests an answer (right ~70% of the time!)

## 💰 Money ladder & safe checkpoints
₹1,000 → ₹2,000 → … → **₹10,000 (safe)** → … → **₹3,20,000 (safe)** → … → **₹1,00,00,000**
If you lose after a safe checkpoint, you still take that amount home.

## ➕ Add your own questions / category
Open `questions.js` and add to the `CATEGORIES` object:
```js
mytopic: {
  name: "My Topic", icon: "⭐", blurb: "Short description",
  questions: [
    { q: "Your question?", o: ["A", "B", "C", "D"], a: 2 }, // a = index of correct option
    // …15 questions
  ],
}
```
The new category card appears on the start screen automatically.

## 🗂️ Project structure
```
.
├── index.html     # screens: category, game, result
├── style.css      # KBC-style neon/gold theme (responsive)
├── questions.js   # the question bank (edit this to add questions)
└── game.js        # game engine: ladder, lifelines, timer, scoring
```

## 🚀 Run locally
Just open `index.html` in a browser, or run a local server:
```bash
python3 -m http.server 8124
# then open http://localhost:8124
```

## 🛠️ Built with
HTML5 · CSS3 · Vanilla JavaScript · Web Audio API (sound effects)

---
_Made as a college project — fully offline, mobile-friendly, and easy to extend._
