# FSC Tableau

> Mobile-first round-robin fencing tournament manager. Tracks scores, automatically ranks fencers by **Index 1** (wins/bouts) and **Index 2** (hit differential), and suggests an optimal match order to minimise back-to-back appearances by the same fencer.

🔗 **Live app:** https://marvin-steinke.github.io/fsc-tableau/

---

## 📸 Screenshots

<table>
  <tr>
    <td align="center" width="40%">
      <img alt="Tableau with recommended match order" src="https://github.com/user-attachments/assets/f32adef7-1a32-4f4d-8342-a16f0aebc769" />
      <br><sub><b>Tableau & recommended match order</b></sub>
    </td>
    <td align="center" width="40%">
      <img alt="Entering a bout result" src="https://github.com/user-attachments/assets/73ba4e57-c992-40e2-9c7c-8360f5a0556b" />
      <br><sub><b>Entering a bout result</b></sub>
    </td>
  </tr>
  <tr>
    <td align="center" width="40%">
      <img alt="Fencer stats" src="https://github.com/user-attachments/assets/e3f2456b-e614-41d4-826a-798ac728cfe0" />
      <br><sub><b>Individual fencer stats</b></sub>
    </td>
    <td align="center" width="40%">
      <img alt="Final ranking" src="https://github.com/user-attachments/assets/f9eef5ad-b608-43fd-a3c8-1f629666f750" />
      <br><sub><b>Live ranking</b></sub>
    </td>
  </tr>
</table>

---

## ✨ Features

- 🔄 **Automatic pair generation** for full round-robin tournaments
- 📊 **Real-time ranking** by Index 1 (wins/bouts) and Index 2 (hit differential)
- 🎯 **Smart match ordering** minimises back-to-back appearances by the same fencer
- 💾 **Cookie-based persistence** no server, no account, no setup

---

## 🚀 How to use

1. Tap **＋** to add fencers
2. Tap a grid cell to enter a result; use **±** to adjust, or tap the score to swap V/D when tied
3. Follow the suggested match order below the tableau, tap any pending entry to jump to it
4. Tap a fencer's row header to view stats or rename

---

## 🛠️ Development

```bash
npm install
npm run dev      # dev server -> http://localhost:5173
npm run build    # production build -> dist/
```