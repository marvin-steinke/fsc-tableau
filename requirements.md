# FSC Tableau — Requirements Specification

## 1. Overview

The application is a round-robin fencing tournament management tool ("Tableau"). It allows a tournament organizer to register fencers, enter match scores, and view live standings with automated ranking. The interface is optimized for touch devices. Tournament data persists across page reloads.

---

## 2. Data Model

### 2.1 Fencer
- A fencer has a **name** (unique, case-insensitive, non-empty, max 30 characters).
- A fencer maintains a list of **matches** — one for each other registered fencer.
- Derived statistics:
  - **Index 1 (Win Ratio)**: Number of won matches divided by number of completed matches, displayed to 2 decimal places.
  - **Index 2 (Score Differential)**: Total points scored minus total points conceded across all completed matches.
  - **Given Hits**: Total points scored across all completed matches.
  - **Placement**: Rank among all fencers, determined by sorting on Index 1 (descending), then Index 2 (descending), then Given Hits (descending) as tiebreakers.

### 2.2 Match
- A match is between exactly two fencers (**Fencer A** and **Fencer B**).
- Each fencer has an integer **score** (≥ 0, ≤ points per bout).
- A match has a **winner** (one of the two fencers, or null if incomplete).
- A match is **complete** when a winner has been assigned.
- A match is **incomplete** (clean state) when both scores are set to half the points-per-bout value and no winner is assigned.
- Matches are symmetric: the match between Fencer A and Fencer B is the same object regardless of access direction.

### 2.3 Tournament Configuration
- **Points per bout**: A positive integer (minimum 1, default 5) representing the maximum score in a single match.
- Points per bout can only be changed when no matches have been completed.

---

## 3. Functional Requirements

### 3.1 Fencer Management

| ID | Requirement |
|----|-------------|
| F-1 | The system shall allow adding a new fencer by name. |
| F-2 | When a fencer is added, a clean (incomplete) match shall be created between the new fencer and every existing fencer. |
| F-3 | The system shall prevent adding a fencer with an empty name. |
| F-4 | The system shall prevent adding a fencer with a name that already exists (case-insensitive comparison). |
| F-5 | The system shall allow renaming an existing fencer. Validation rules F-3 and F-4 apply to the new name. |
| F-6 | The system shall allow deleting a fencer, which removes the fencer and all associated matches from all opponents. |
| F-7 | Deleting a fencer shall require explicit user confirmation. |

### 3.2 Match Management

| ID | Requirement |
|----|-------------|
| M-1 | The system shall allow entering scores for a match between any two fencers. |
| M-2 | Each fencer's score in a match is bounded by 0 (minimum) and points-per-bout (maximum). |
| M-3 | The winner of a match is automatically determined as the fencer with the higher score. |
| M-4 | When both scores are equal, the user may manually toggle which fencer is the winner. |
| M-5 | The system shall allow deleting (resetting) a completed match, returning it to its clean/incomplete state. |
| M-6 | Deleting a match shall require explicit user confirmation. |
| M-7 | The system shall allow clearing all matches in the tournament simultaneously, resetting every match to its clean state while retaining all registered fencers. |
| M-8 | Clearing all matches shall require explicit user confirmation. |

### 3.3 Scoring & Rankings

| ID | Requirement |
|----|-------------|
| R-1 | The system shall calculate Index 1 (win ratio) for each fencer based on completed matches only. |
| R-2 | The system shall calculate Index 2 (score differential) for each fencer based on completed matches only. |
| R-3 | The system shall determine placement (rank) for each fencer using the sorting criteria: Index 1 > Index 2 > Given Hits (all descending). |
| R-4 | Rankings shall update in real-time as match results are entered or removed. |

### 3.4 Match Scheduling (Algorithmic)

| ID | Requirement |
|----|-------------|
| S-1 | The system shall provide pre-computed optimal match orders for tournaments with 2 to 10 fencers. |
| S-2 | The system shall implement a heuristic scheduling algorithm that minimizes consecutive matches involving the same fencer (collision minimization). |
| S-3 | The heuristic algorithm shall balance fencer usage (each fencer plays approximately evenly distributed matches). |

### 3.5 Persistence

| ID | Requirement |
|----|-------------|
| P-1 | The full tournament state — all fencers, all match results, and the points-per-bout setting — shall be persisted in browser cookies. |
| P-2 | On page reload, the application shall restore the tournament state from the stored cookies. |
| P-3 | Any change to fencers, match results, or points-per-bout shall immediately update the stored cookies. |

---

## 4. User Interface Requirements

### 4.1 Layout

| ID | Requirement |
|----|-------------|
| UI-1 | The application shall display a fixed toolbar at the top of the screen. |
| UI-2 | Below the toolbar, the application shall display a scrollable tableau (grid/table). |
| UI-3 | The interface shall be optimized for touch interaction. |

### 4.2 Toolbar

| ID | Requirement |
|----|-------------|
| TB-1 | The toolbar shall display the application title "FSC Tableau". |
| TB-2 | The toolbar shall contain an **Add Fencer** button (icon: person with plus symbol). |
| TB-3 | The toolbar shall contain a **Points Configuration** button (icon: hash/number symbol). |
| TB-4 | The toolbar shall contain a **Clear Matches** button (icon: rotate-left/undo symbol). |
| TB-5 | Each toolbar button icon shall remain yellow for the duration of the corresponding modal being open, and revert to white when the modal closes. |

### 4.3 Tableau Grid

| ID | Requirement |
|----|-------------|
| TG-1 | The tableau shall display a grid with one row per fencer and one column per fencer. |
| TG-2 | The header row shall show: a "Nr." label, a "Name" label, then numbered columns (1, 2, 3...) corresponding to each fencer. |
| TG-3 | Each data row shall show: the fencer's row number, the fencer's name (as a fencer cell), then one match cell per opponent. |
| TG-4 | Diagonal cells (fencer vs. themselves) shall be rendered as blacked-out/disabled cells. |
| TG-5 | When a match cell is active, the symmetric cell (transposed position) shall also be highlighted simultaneously. |

### 4.4 Fencer Cell

| ID | Requirement |
|----|-------------|
| FC-1 | A fencer cell shall display the fencer's name. |
| FC-2 | Tapping a fencer cell shall open the **Fencer Modal**. |
| FC-3 | A fencer cell shall provide visual feedback (background color change) when tapped. |

### 4.5 Match Cell

| ID | Requirement |
|----|-------------|
| MC-1 | An incomplete match cell shall display as empty (no text). |
| MC-2 | A complete match cell shall display the fencer's score, prefixed with "V" if the fencer is the winner (e.g., "V5", "3"). |
| MC-3 | Tapping a match cell shall open the **Match Entry Modal**. |
| MC-4 | A match cell shall provide visual feedback (background color change) when active. |
| MC-5 | Active state of a match cell shall be synchronized with its symmetric counterpart in the grid. |

### 4.6 Modals

#### 4.6.1 Generic Modal Behavior

| ID | Requirement |
|----|-------------|
| MO-1 | Confirmation modals shall have a **Cancel** button and an **Ok** button. |
| MO-2 | Information-only modals shall be dismissible by tapping outside the modal or a close action. |
| MO-3 | Modals shall support a header/toolbar area and a body/content area. |
| MO-4 | Modal buttons shall provide visual feedback when pressed. |

#### 4.6.2 Add Fencer Modal

| ID | Requirement |
|----|-------------|
| AF-1 | The modal header shall read "Fechter hinzufügen" (Add fencer). |
| AF-2 | The modal shall contain a text input field for the fencer's name, limited to 30 characters. |
| AF-3 | The text input shall receive focus automatically when the modal opens. |
| AF-4 | Pressing Ok shall validate the name and either add the fencer or show an error modal. |
| AF-5 | An error modal with text "Name ungültig!" shall appear for empty or duplicate names. |

#### 4.6.3 Fencer Modal (Stats + Edit)

| ID | Requirement |
|----|-------------|
| FM-1 | The modal shall have a header toolbar containing the fencer's name on the left and a **trash/dustbin icon** on the right. |
| FM-2 | Tapping the fencer's name in the header toolbar shall make the name editable (replace it with a text input pre-filled with the current name). |
| FM-3 | Pressing Enter while editing the name shall validate it (non-empty, unique) and apply the rename, or show an error modal for invalid names. |
| FM-4 | Tapping the dustbin icon shall trigger a delete confirmation before removing the fencer. |
| FM-5 | The modal body shall display a stats table with three rows: Index 1 (win ratio), Index 2 (score differential), and Placement (rank). |
| FM-6 | The modal shall be dismissible by tapping outside its bounds. |

#### 4.6.4 Match Entry Modal

| ID | Requirement |
|----|-------------|
| ME-1 | The modal shall have a header toolbar with the title "Gefecht eintragen" (Enter match). |
| ME-2 | If the match being entered is already completed (was previously saved), the header toolbar shall display a **trash/dustbin icon** on the right. |
| ME-3 | Tapping the dustbin icon shall trigger a delete confirmation and, if confirmed, reset the match to its clean/incomplete state and close the modal. |
| ME-4 | The modal body shall display both fencer names as labels. |
| ME-5 | The modal shall contain two number pickers, one per fencer, for entering scores. |
| ME-6 | Each number picker shall be bounded by 0 (min) and points-per-bout (max). |
| ME-7 | Each number picker shall display the current score prefixed with the match type indicator ("V" for victory, "D" for defeat). |
| ME-8 | Tapping the score display area of a number picker shall toggle the match type (V/D) for that fencer, available only when both scores are equal. |
| ME-9 | Pressing Ok shall save the match with the determined winner. |

#### 4.6.5 Points Configuration Modal

| ID | Requirement |
|----|-------------|
| PC-1 | The modal header shall read "Treffer/Gefecht" (Points per bout). |
| PC-2 | The modal shall contain a number picker initialized to the current points-per-bout value (min: 1, no upper bound). |
| PC-3 | If any matches are already completed, opening this modal shall instead show an error modal with text "Treffer/Gefecht ungültig!" and prevent changes. |
| PC-4 | Pressing Ok shall update the points-per-bout for the tournament. |

#### 4.6.6 Clear Matches Confirmation Modal

| ID | Requirement |
|----|-------------|
| CM-1 | The modal header shall read "Tableau leeren" (Clear tableau). |
| CM-2 | The modal body shall contain confirmation text. |
| CM-3 | Pressing Ok shall reset all matches to their clean/incomplete state. |

#### 4.6.7 Delete Match Confirmation Modal

| ID | Requirement |
|----|-------------|
| DM-1 | The modal header shall read "Gefecht entfernen?" (Remove match?). |
| DM-2 | The modal body shall contain confirmation text. |
| DM-3 | Pressing Ok shall reset the match to its clean/incomplete state. |

### 4.7 Number Picker Component

| ID | Requirement |
|----|-------------|
| NP-1 | The number picker shall display a current numeric value. |
| NP-2 | The number picker shall have an increment (+) button and a decrement (−) button. |
| NP-3 | The increment button shall be disabled when the value equals the maximum. |
| NP-4 | The decrement button shall be disabled when the value equals the minimum. |
| NP-5 | The number picker shall optionally display a match type prefix ("V" or "D") before the numeric value. |
| NP-6 | Tapping the central value display shall emit a toggle event (used for match type switching). |
| NP-7 | Buttons shall provide visual feedback when pressed. |

### 4.8 Match Order & Ranking Panel

| ID | Requirement |
|----|-------------|
| MO-P-1 | The panel shall appear below the tableau whenever at least two fencers are registered. |
| MO-P-2 | The panel header (title text and chevron) shall be fully tappable to collapse or expand the panel. |
| MO-P-3 | When the panel is collapsed the chevron icon shall point downward; when expanded it shall point upward. |
| MO-P-4 | The panel shall automatically expand whenever it switches between Match Order mode and Ranking mode. |
| MO-P-5 | While at least one match remains incomplete the panel shall display in **Match Order** mode showing the recommended bout sequence. |
| MO-P-6 | When every match in the tournament has been completed the panel shall switch to **Ranking** mode showing the final standings. |
| MO-P-7 | When a completed match is reset or removed the panel shall revert to Match Order mode. |
| MO-P-8 | In Ranking mode the first three places shall display medal emojis (🥇 1st, 🥈 2nd, 🥉 3rd); subsequent places show their numeric rank followed by a period. |
| MO-P-9 | Each ranking row shall display: medal/rank indicator, fencer name, Index 1 (win ratio to two decimal places), and Index 2 (score differential with sign). |
| MO-P-10 | In Match Order mode, pending match items shall be tappable to open the Match Entry Modal for that bout directly. |

---

## 5. Non-Functional Requirements

| ID | Requirement |
|----|-------------|
| NF-1 | The application shall run entirely in the client (browser) with no server-side logic. |
| NF-2 | The interface language shall be German. |
| NF-3 | The application shall be responsive to touch input with immediate visual feedback on all interactive elements. |
| NF-4 | The tableau shall support scrolling for tournaments with many fencers. |

---

## 6. Algorithmic Requirements

### 6.1 Pre-computed Match Orders
- For tournaments of 2–10 fencers, the system shall use hardcoded optimal match orderings that minimize consecutive-match fencer overlap.
- Example for 4 fencers: (1v2), (3v4), (1v3), (2v4), (1v4), (2v3).

### 6.2 Heuristic Scheduling
- The algorithm shall track per-fencer **usage count** (number of scheduled matches) and **distance** (matches elapsed since last appearance).
- Match selection shall prioritize fencers with lowest usage, avoiding fencers who appeared in the immediately preceding match.
- The optimization target is minimizing **collisions** (instances where the same fencer appears in two consecutive scheduled matches).

---

*End of Requirements Specification*
