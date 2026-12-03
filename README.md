# Stack Miner

A pixel-art study game for the **CSC 461 final**, Module 7: *Control II: Environments and Procedures*.

You mine memory chips on a circuit board. Every glowing ore block is a question. Each correct answer earns XP, and you level up and unlock new pickaxes along the way. Each wrong answer costs a heart and replays the full trace step by step, showing the code line, the stack frames and the output.

- **14 stages, 103 questions**, from subprogram basics up to closures, plus a final boss
- **3 question types:** multiple choice, "type the output", and "build the stack" (fill in DCP/SCP/return values)
- **About 10 minutes per stage.** Lose all your hearts and you retry the stage.
- **No install and no account.** It's one HTML file, and progress saves in your browser.

---

## Setup (2 minutes)

### Option A: just play it

1. On this repo's GitHub page, click **Code → Download ZIP**.
2. Unzip it anywhere.
3. Double-click **`index.html`**. It opens in your browser and you're playing.

Sound effects start after your first click. Use the **Sound** button on the home screen to turn them off.

### Option B: clone with git

```bash
git clone https://github.com/SurehSan/csc461-stack-miner.git
cd csc461-stack-miner
```

Then open `index.html` in Chrome, Edge, Firefox or Safari.

> **This repo is private.** Classmates need an invite first. The repo owner adds them under **Settings → Collaborators → Add people**. Once they accept, they can use Option A or B.

---

## How to play

| | |
|---|---|
| **The Memory Tower** | The home screen. Stages stack upward like activation records. Clearing a stage unlocks the next. **Unlock all** lets you jump straight to the topic you want to cram. |
| **Mining** | Click a glowing ore, or its numbered button under the board, to open its question. Grey chips are junk: smash them for fun. |
| **Hearts** | 3 per stage (4 for the boss). A wrong answer costs one heart. Lose them all and you get a *Segmentation fault*, then retry. XP you earned is kept. |
| **Stars** | 3 stars for no hearts lost, 2 for one lost, 1 for clearing. |
| **XP** | Each correct answer pays XP. A streak builds a combo up to ×3. Clearing a stage adds a bonus. Replaying a cleared stage pays half. |
| **Traces** | After any trace question, click **Replay trace step by step**. Use **Step**, **Back**, or the ← → keys. For four-mechanism questions, switch tabs for value / reference / value-result / name. |
| **Keyboard** | Keys 1–4 pick an answer and **Enter** submits or continues. |

### Stage order

| # | Stage | Topic |
|---|---|---|
| 1 | Boot Sector | Subprogram basics: definition, call, header, formal vs actual |
| 2 | Argument Bus | Positional, keyword and default arguments (Python) |
| 3 | Side-Effect Caves | Procedures vs functions, side effects, static vs stack-dynamic locals |
| 4 | Mode Gates | IN, OUT, IN OUT (Ada) |
| 5 | Copy Mines | Pass by value and by reference, aliasing |
| 6 | Echo Chambers | Pass by result and value-result, copy-out order |
| 7 | Thunk Depths | Pass by name and thunks |
| 8 | Four-Way Gauntlet | All four mechanisms on one program |
| 9 | Alias Arena | Two parameters, aliasing, expression arguments |
| 10 | Static Bedrock | Fully static environments (FORTRAN 77, COMMON) |
| 11 | Stack Tower | Activation records and recursion |
| 12 | Chain Links | Static vs dynamic chain, nested procedures |
| 13 | Closure Core | Procedures passed as parameters (closures) |
| 14 | **Kernel Panic** (boss) | New problems mixing every topic |

### Conventions the answers follow

These match the course's practice-sheet answer key:

- **Value-result** copies out **left to right**, to the address computed **at call time**.
- **Scoping** is static unless a question says "dynamic".
- **DCP** = the caller's AR. **SCP** = the lexical parent's AR. Main's DCP and SCP are "—".
- **FORTRAN** passes by reference, and `COMMON` blocks match by position.

---

## Repo layout

```
csc461-stack-miner/
├── index.html            the whole game (HTML + CSS + JS, no build step)
├── tools/
│   └── check-data.js     validates every question, trace and answer
├── resources/            course materials (not used by the code)
│   ├── module-7/         slides, activities and practice sheet the questions come from
│   └── other-modules/    other CSC 461 modules, kept for reference
└── README.md
```

The game never loads anything from `resources/`. That folder is only there so the source material sits next to the questions.

---

## Editing questions

All content lives in the first `<script>` block of `index.html`, inside `window.SM_DATA`. Each stage is an object, and each question in it has a `t` type field:

```js
{ t: 'mc',  q: 'Question text', c: ['correct answer', 'wrong', 'wrong'], ex: 'Explanation' }   // the first choice is correct; choices are shuffled in play
{ t: 'out', q: '...', code: `...`, a: '7', ex: '...', tr: [ /* trace steps */ ] }           // or lines: [['label', 'answer'], ...]
{ t: 'ar',  q: '...', code: `...`, cols: [...], rows: [...], ex: '...' }                       // build-the-stack table
```

A trace step is `[lineSelector, note, ops]`:

- `lineSelector` is a code line's text. Add `@2` for the 2nd line containing that text.
- `ops` can do any of these: `push: 'id:Title'`, `'id.var': value`, `pop: 'id'`, `out: 'printed text'`.

After editing, run the checker. It needs [Node.js](https://nodejs.org) 18 or newer:

```bash
node tools/check-data.js
```

It should end with `problems 0`. It checks that every trace step points at a real line and that every trace ends on the answer the question expects.
