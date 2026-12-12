# Unified Music Tools and Staff Note Trainer Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add a complete high/low-clef note-name trainer and unify all music tools behind one responsive sidebar shell.

**Architecture:** A static `index.html` shell keeps four self-contained tools in persistent iframes and switches their visibility using `?tool=`. The new trainer shares pitch/clef geometry logic from `staff-notes.js`, keeping music theory calculations testable outside the DOM.

**Tech Stack:** Semantic HTML, CSS, browser SVG, vanilla JavaScript, Node.js assertion tests, SSH/Git deployment.

**Spec:** `docs/superpowers/specs/2026-12-12-unified-music-tools-design.md`

## Global Constraints

- Practice only natural-note names in treble and bass clefs.
- Preserve the three existing tools' core interaction algorithms.
- No external runtime dependencies or backend.
- Support keyboard C-D-E-F-G-A-B and responsive mobile layouts.
- Formal root is `/www/wwwroot/auyang.gddg08.top/`.

## Review Focus

- Mixed clef mode must never pair a note with the wrong clef range.
- Ledger-line notes must stay on the staff at every supported viewport.
- Keyboard shortcuts must be ignored while select controls are focused.
- Repeated answers must not inflate statistics after the question is locked.
- An invalid or missing `?tool=` value must still load a working default tool.

---

### Task 1: Testable Note and Staff Geometry Core

**Files:**
- Create: `tests/staff-notes.test.js`
- Create: `staff-notes.js`

**Interfaces:**
- Produces: `StaffNotes.CLEFS`, `StaffNotes.noteFromStep(step)`, `StaffNotes.stepFromNote(letter, octave)`, `StaffNotes.getPool(clef, difficulty)`, `StaffNotes.geometryFor(note, clef)`, `StaffNotes.noteToFrequency(note)`.

- [ ] **Step 1: Write failing tests for pitch parsing, clef ranges, mixed pools, geometry and frequencies.**
- [ ] **Step 2: Run `node tests/staff-notes.test.js`; expect a missing-module failure.**
- [ ] **Step 3: Implement `staff-notes.js` with diatonic steps, exact clef ranges and an SVG geometry object.**
- [ ] **Step 4: Re-run the test; expect all assertions to pass.**

### Task 2: Staff Note Trainer UI

**Files:**
- Create: `staff-practice.html`
- Test: `tests/staff-page.test.js`

**Interfaces:**
- Consumes: `window.StaffNotes` from Task 1.
- Produces: visible controls `#treble`, `#bass`, `#mixed`, `#basic`, `#extended`, answer buttons `data-answer`, and session stat elements.

- [ ] **Step 1: Add a failing static test that requires the SVG staff, clef/range controls, all seven answer buttons, stats and linked core script.**
- [ ] **Step 2: Run `node tests/staff-page.test.js`; expect a missing-page failure.**
- [ ] **Step 3: Build the responsive SVG, piano answer keyboard, HTML/CSS trainer and wire settings, questions, answer locking, audio, stats and persistence.**
- [ ] **Step 4: Re-run both test files; expect pass.**

### Task 3: Unified Sidebar Shell

**Files:**
- Create: `index.html`
- Create: `shared/shell.css`
- Create: `shared/shell.js`
- Create: `tests/tool-shell.test.js`

- [ ] **Step 1: Add a failing test requiring four tool routes, the iframe workspace, mobile trigger and route fallback.**
- [ ] **Step 2: Run `node tests/tool-shell.test.js`; expect a missing-shell failure.**
- [ ] **Step 3: Implement the shell, URL routing, accessible sidebar, loading state and responsive drawer.**
- [ ] **Step 4: Re-run all Node tests; expect pass.**

### Task 4: Deployment and Browser Verification

**Files:**
- Modify: `README.md`
- Modify remotely: `/www/wwwroot/auyang.gddg08.top/index.html`

- [ ] **Step 1: Run syntax checks and the full Node test command.**
- [ ] **Step 2: Serve locally and verify shell routing plus the trainer's controls and feedback at desktop and mobile sizes.**
- [ ] **Step 3: Commit on the feature branch, merge and push `main`.**
- [ ] **Step 4: Fast-forward the server repository to `main` and update the homepage music-tools link.**
- [ ] **Step 5: Verify public HTTP status, deployed checksums and live page interaction.**
