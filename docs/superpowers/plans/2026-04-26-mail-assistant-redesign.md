# Mail Assistant Redesign - Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Transform the Mail Assistant webapp with a dark terminal/cyberpunk aesthetic while preserving all existing functionality.

**Architecture:** Visual redesign only - update CSS variables, typography, and component styles. No JavaScript logic changes. The React component structure remains the same; we update App.css with the new design system.

**Tech Stack:** React 19 + Vite, CSS custom properties

---

## File Structure

- Modify: `frontend/index.html` - add Google Fonts imports
- Modify: `frontend/src/index.css` - add font imports, base dark theme
- Modify: `frontend/src/App.css` - complete redesign with terminal aesthetic

---

## Task 1: Set Up Fonts and Base Styles

**Files:**
- Modify: `frontend/index.html:1-15`
- Modify: `frontend/src/index.css:1-52`

- [ ] **Step 1: Add font imports to index.html**

Add Google Fonts import for IBM Plex Mono, IBM Plex Sans, and JetBrains Mono before the existing title tag:

```html
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500;600&family=IBM+Plex+Sans:wght@400;500;600&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet">
```

- [ ] **Step 2: Update index.css with design tokens**

Replace the entire content of `frontend/src/index.css` with:

```css
@import url('https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500;600&family=IBM+Plex+Sans:wght@400;500;600&family=JetBrains+Mono:wght@400;500&display=swap');

:root {
  /* Colors - Industrial Terminal Dark */
  --bg-primary: #0a0a0a;
  --bg-secondary: #111111;
  --bg-tertiary: #1a1a1a;
  --bg-elevated: #222222;
  
  --text-primary: #f0f0f0;
  --text-secondary: #888888;
  --text-muted: #555555;
  
  --border: #333333;
  --border-light: #444444;
  
  --accent: #00ffff;
  --accent-dim: rgba(0, 255, 255, 0.15);
  --accent-glow: rgba(0, 255, 255, 0.3);
  --accent-dark: #00cccc;
  
  --success: #00ff88;
  --error: #ff3366;
  --warning: #ff9500;
  
  /* Typography */
  --font-heading: 'IBM Plex Mono', monospace;
  --font-body: 'IBM Plex Sans', sans-serif;
  --font-mono: 'JetBrains Mono', monospace;
  
  /* Spacing */
  --space-xs: 4px;
  --space-sm: 8px;
  --space-md: 16px;
  --space-lg: 24px;
  --space-xl: 32px;
  --space-2xl: 48px;
  
  /* Effects */
  --glow: 0 0 20px var(--accent-glow);
  --transition: 150ms ease;
  
  font: 15px/145% var(--font-body);
  color-scheme: dark;
  color: var(--text-primary);
  background: var(--bg-primary);
  font-synthesis: none;
  text-rendering: optimizeLegibility;
  -webkit-font-smoothing: antialiased;
}

*, *::before, *::after {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
}

body {
  background: var(--bg-primary);
  min-height: 100vh;
}

h1, h2, h3, h4, h5, h6 {
  font-family: var(--font-heading);
  font-weight: 500;
  color: var(--text-primary);
  letter-spacing: -0.5px;
}

h1 { font-size: 48px; }
h2 { font-size: 28px; }
h3 { font-size: 20px; }

code, .mono {
  font-family: var(--font-mono);
}

::selection {
  background: var(--accent);
  color: var(--bg-primary);
}

/* Subtle grid background */
body::before {
  content: '';
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-image: 
    linear-gradient(rgba(0, 255, 255, 0.02) 1px, transparent 1px),
    linear-gradient(90deg, rgba(0, 255, 255, 0.02) 1px, transparent 1px);
  background-size: 40px 40px;
  pointer-events: none;
  z-index: -1;
}
```

- [ ] **Step 3: Verify build still works**

Run: `cd frontend && npm run build`
Expected: Build completes without errors

---

## Task 2: Sidebar Styling

**Files:**
- Modify: `frontend/src/App.css:45-170`

- [ ] **Step 1: Replace sidebar styles**

Replace the `.sidebar`, `.sidebar-brand`, `.brand-icon`, `.brand-text`, `.sidebar-nav`, `.nav-item`, `.nav-item.active`, `.nav-icon`, `.sidebar-footer`, `.user-info`, `.user-avatar`, `.user-name`, `.btn-logout` sections in App.css with:

```css
/* Layout */
.app {
  display: flex;
  min-height: 100vh;
  background: var(--bg-primary);
}

/* Sidebar */
.sidebar {
  width: 260px;
  background: var(--bg-primary);
  display: flex;
  flex-direction: column;
  position: fixed;
  height: 100vh;
  left: 0;
  top: 0;
  border-right: 1px solid var(--border);
}

.sidebar-brand {
  padding: 20px;
  display: flex;
  align-items: center;
  gap: 12px;
  border-bottom: 1px solid var(--border);
}

.brand-icon {
  font-size: 20px;
  color: var(--accent);
  text-shadow: 0 0 10px var(--accent-glow);
}

.brand-text {
  color: var(--text-primary);
  font-family: var(--font-heading);
  font-size: 16px;
  font-weight: 500;
  letter-spacing: -0.5px;
}

.sidebar-nav {
  flex: 1;
  padding: 16px 12px;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.nav-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 14px;
  border: none;
  background: transparent;
  color: var(--text-secondary);
  font-family: var(--font-mono);
  font-size: 13px;
  cursor: pointer;
  border-radius: 2px;
  transition: all var(--transition);
  text-align: left;
  position: relative;
}

.nav-item::before {
  content: '>';
  opacity: 0;
  margin-right: 4px;
  color: var(--accent);
  transition: opacity var(--transition);
}

.nav-item:hover {
  color: var(--text-primary);
  background: var(--bg-secondary);
}

.nav-item:hover::before {
  opacity: 1;
}

.nav-item.active {
  color: var(--accent);
  background: var(--accent-dim);
}

.nav-item.active::before {
  opacity: 1;
}

.nav-item.active::after {
  content: '';
  position: absolute;
  right: 0;
  top: 50%;
  transform: translateY(-50%);
  width: 2px;
  height: 60%;
  background: var(--accent);
  box-shadow: 0 0 8px var(--accent);
}

.nav-icon {
  font-size: 16px;
  width: 20px;
  text-align: center;
}

.sidebar-footer {
  padding: 16px;
  border-top: 1px solid var(--border);
}

.user-info {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 12px;
}

.user-avatar {
  width: 32px;
  height: 32px;
  background: var(--bg-tertiary);
  color: var(--accent);
  border: 1px solid var(--accent);
  border-radius: 2px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-family: var(--font-heading);
  font-weight: 500;
  font-size: 13px;
}

.user-name {
  color: var(--text-secondary);
  font-family: var(--font-mono);
  font-size: 12px;
}

.btn-logout {
  width: 100%;
  padding: 8px 12px;
  background: transparent;
  border: 1px solid var(--border);
  color: var(--text-secondary);
  font-family: var(--font-mono);
  font-size: 12px;
  cursor: pointer;
  border-radius: 2px;
  transition: all var(--transition);
  text-transform: uppercase;
  letter-spacing: 1px;
}

.btn-logout:hover {
  border-color: var(--error);
  color: var(--error);
  box-shadow: 0 0 10px rgba(255, 51, 102, 0.2);
}
```

- [ ] **Step 2: Commit**

```bash
git add frontend/index.html frontend/src/index.css frontend/src/App.css
git commit -m "feat: add fonts and sidebar terminal styling"
```

---

## Task 3: Main Content and Page Headers

**Files:**
- Modify: `frontend/src/App.css:168-205`

- [ ] **Step 1: Add main content and page header styles**

Replace `.main-content`, `.page`, `.page-header` sections:

```css
/* Main Content */
.main-content {
  flex: 1;
  margin-left: 260px;
  padding: 32px 40px;
  min-height: 100vh;
  background: var(--bg-primary);
}

/* Page */
.page {
  width: 100%;
  max-width: 1400px;
  margin: 0 auto;
}

/* Page Header */
.page-header {
  margin-bottom: 32px;
  padding-bottom: 24px;
  border-bottom: 1px solid var(--border);
}

.page-header h1 {
  font-size: 32px;
  font-weight: 500;
  color: var(--text-primary);
  margin-bottom: 8px;
}

.page-header h1::before {
  content: '> ';
  color: var(--accent);
  opacity: 0.7;
}

.page-header p {
  color: var(--text-secondary);
  font-size: 14px;
  font-family: var(--font-mono);
}
```

---

## Task 4: Button Components

**Files:**
- Modify: `frontend/src/App.css:200-300`

- [ ] **Step 1: Replace button styles**

Replace `.btn-primary`, `.btn-secondary`, `.btn-ghost`, `.btn-full`, `.btn-danger`, `.btn-icon`:

```css
/* Buttons */
.btn-primary {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 10px 20px;
  background: var(--accent);
  color: var(--bg-primary);
  border: none;
  border-radius: 2px;
  font-family: var(--font-mono);
  font-size: 13px;
  font-weight: 500;
  cursor: pointer;
  transition: all var(--transition);
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.btn-primary:hover {
  background: var(--accent-dark);
  box-shadow: var(--glow);
}

.btn-primary:disabled {
  opacity: 0.4;
  cursor: not-allowed;
  box-shadow: none;
}

.btn-secondary {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 10px 20px;
  background: transparent;
  color: var(--accent);
  border: 1px solid var(--accent);
  border-radius: 2px;
  font-family: var(--font-mono);
  font-size: 13px;
  font-weight: 500;
  cursor: pointer;
  transition: all var(--transition);
}

.btn-secondary:hover {
  background: var(--accent-dim);
  box-shadow: 0 0 15px var(--accent-glow);
}

.btn-ghost {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 8px 16px;
  background: transparent;
  color: var(--text-secondary);
  border: none;
  font-family: var(--font-mono);
  font-size: 13px;
  cursor: pointer;
  transition: all var(--transition);
}

.btn-ghost:hover {
  color: var(--accent);
}

.btn-full {
  width: 100%;
  justify-content: center;
}

.btn-danger {
  background: transparent;
  color: var(--error);
  border: 1px solid var(--error);
  padding: 8px 12px;
  border-radius: 2px;
  cursor: pointer;
  font-family: var(--font-mono);
  font-size: 12px;
  transition: all var(--transition);
}

.btn-danger:hover {
  background: var(--error);
  color: var(--bg-primary);
  box-shadow: 0 0 15px rgba(255, 51, 102, 0.3);
}

.btn-icon {
  width: 32px;
  height: 32px;
  padding: 0;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: 2px;
  font-size: 14px;
  background: transparent;
  border: 1px solid var(--border);
  color: var(--text-secondary);
  cursor: pointer;
  transition: all var(--transition);
}

.btn-icon:hover {
  border-color: var(--accent);
  color: var(--accent);
}
```

- [ ] **Step 2: Commit**

```bash
git add frontend/src/App.css
git commit -m "feat: add button terminal styling"
```

---

## Task 5: Cards and Forms

**Files:**
- Modify: `frontend/src/App.css:295-370`

- [ ] **Step 1: Replace card and form styles**

Replace `.card`, `.card-grid`, `.form-group`, `.form-group input`, `.form-inline`, `.form-stack`:

```css
/* Cards */
.card {
  background: var(--bg-secondary);
  border: 1px solid var(--border);
  border-radius: 2px;
  padding: 24px;
}

.card-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 20px;
  margin-top: 24px;
}

/* Forms */
.form-group {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.form-group label {
  font-size: 12px;
  font-weight: 500;
  color: var(--text-secondary);
  font-family: var(--font-mono);
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.form-group label::before {
  content: '> ';
  color: var(--accent);
  opacity: 0.6;
}

.form-group input,
.form-group select,
.form-group textarea {
  padding: 12px 14px;
  border: 1px solid var(--border);
  border-radius: 2px;
  font-size: 14px;
  color: var(--text-primary);
  background: var(--bg-tertiary);
  font-family: var(--font-mono);
  transition: all var(--transition);
}

.form-group input:focus,
.form-group select:focus,
.form-group textarea:focus {
  outline: none;
  border-color: var(--accent);
  box-shadow: 0 0 0 2px var(--accent-dim);
}

.form-group input::placeholder,
.form-group textarea::placeholder {
  color: var(--text-muted);
}

.form-inline {
  display: flex;
  gap: 12px;
  margin-bottom: 24px;
  align-items: flex-end;
}

.form-inline .form-group {
  flex: 1;
}

.form-inline .btn-primary {
  height: 42px;
}

.form-stack {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.form-row {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 16px;
  margin-bottom: 16px;
}

.form-row:last-child {
  margin-bottom: 0;
}
```

---

## Task 6: Login/Auth Page

**Files:**
- Modify: `frontend/src/App.css:365-445`

- [ ] **Step 1: Replace auth page styles**

Replace `.auth-page`, `.auth-card`, `.auth-header`, `.auth-logo`, `.auth-header h1`, `.auth-header p`, `.auth-form`, `.auth-form h2`, `.auth-switch`:

```css
/* Auth Page */
.auth-page {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--bg-primary);
  padding: 20px;
  position: relative;
}

.auth-page::after {
  content: 'MAIL ASSISTANT v1.0';
  position: absolute;
  bottom: 20px;
  left: 50%;
  transform: translateX(-50%);
  font-family: var(--font-mono);
  font-size: 11px;
  color: var(--text-muted);
  letter-spacing: 2px;
}

.auth-card {
  background: var(--bg-secondary);
  border: 1px solid var(--border);
  border-radius: 2px;
  width: 100%;
  max-width: 400px;
  overflow: hidden;
}

.auth-header {
  text-align: center;
  padding: 40px 40px 24px;
  border-bottom: 1px solid var(--border);
}

.auth-logo {
  font-size: 40px;
  margin-bottom: 16px;
  text-shadow: 0 0 20px var(--accent-glow);
}

.auth-header h1 {
  font-size: 24px;
  font-weight: 500;
  color: var(--text-primary);
  margin-bottom: 8px;
}

.auth-header p {
  color: var(--text-secondary);
  font-family: var(--font-mono);
  font-size: 12px;
}

.auth-form {
  padding: 24px 40px 40px;
}

.auth-form h2 {
  font-size: 16px;
  font-weight: 500;
  color: var(--text-primary);
  margin-bottom: 24px;
  text-align: center;
  font-family: var(--font-mono);
  text-transform: uppercase;
  letter-spacing: 1px;
}

.auth-form h2::before {
  content: '> ';
  color: var(--accent);
}

.auth-switch {
  text-align: center;
  margin-top: 20px;
  font-size: 13px;
  color: var(--text-secondary);
  font-family: var(--font-mono);
}

.auth-switch button {
  background: none;
  border: none;
  color: var(--accent);
  font-family: var(--font-mono);
  font-weight: 500;
  cursor: pointer;
  margin-left: 4px;
}

.auth-switch button:hover {
  text-decoration: underline;
}
```

- [ ] **Step 2: Commit**

```bash
git add frontend/src/App.css
git commit -m "feat: add auth page terminal styling"
```

---

## Task 7: Dashboard Stats

**Files:**
- Modify: `frontend/src/App.css:505-555`

- [ ] **Step 1: Replace stats styles**

Replace `.stats-grid`, `.stat-card`, `.stat-icon`, `.stat-content`, `.stat-value`, `.stat-label`:

```css
/* Stats */
.stats-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 16px;
}

.stat-card {
  background: var(--bg-secondary);
  border: 1px solid var(--border);
  border-radius: 2px;
  padding: 24px;
  display: flex;
  align-items: center;
  gap: 16px;
  transition: all var(--transition);
}

.stat-card:hover {
  border-color: var(--accent);
  box-shadow: 0 0 20px var(--accent-dim);
}

.stat-icon {
  width: 48px;
  height: 48px;
  background: var(--bg-tertiary);
  border: 1px solid var(--border);
  border-radius: 2px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 20px;
}

.stat-content {
  display: flex;
  flex-direction: column;
}

.stat-value {
  font-size: 32px;
  font-weight: 500;
  font-family: var(--font-mono);
  color: var(--accent);
  text-shadow: 0 0 10px var(--accent-glow);
  line-height: 1;
}

.stat-label {
  font-size: 12px;
  color: var(--text-secondary);
  font-family: var(--font-mono);
  text-transform: uppercase;
  letter-spacing: 1px;
  margin-top: 4px;
}

.stat-label::before {
  content: '> ';
  color: var(--text-muted);
}
```

---

## Task 8: Tables and Data Display

**Files:**
- Modify: `frontend/src/App.css:450-510`

- [ ] **Step 1: Replace table and alert styles**

Replace `.data-table`, `.data-table th`, `.alert`, `.alert-error`:

```css
/* Tables */
.data-table {
  width: 100%;
  border-collapse: collapse;
  font-family: var(--font-mono);
  font-size: 13px;
}

.data-table th,
.data-table td {
  padding: 14px 16px;
  text-align: left;
  border-bottom: 1px solid var(--border);
}

.data-table th {
  font-size: 11px;
  font-weight: 500;
  color: var(--text-muted);
  text-transform: uppercase;
  letter-spacing: 1px;
}

.data-table th::before {
  content: '// ';
  color: var(--accent);
  opacity: 0.5;
}

.data-table td {
  color: var(--text-primary);
}

.data-table tr:hover td {
  background: var(--bg-secondary);
}

.data-table tr:last-child td {
  border-bottom: none;
}

/* Alert */
.alert {
  padding: 12px 16px;
  border-radius: 2px;
  font-size: 13px;
  font-family: var(--font-mono);
  margin-bottom: 16px;
  border-left: 2px solid;
}

.alert-error {
  background: rgba(255, 51, 102, 0.1);
  color: var(--error);
  border-color: var(--error);
}
```

---

## Task 9: Template and Campaign Cards

**Files:**
- Modify: `frontend/src/App.css:550-660`

- [ ] **Step 1: Replace template and campaign card styles**

Replace `.template-card`, `.template-preview`, `.template-icon`, `.template-info`, `.template-actions`, `.campaigns-list`, `.campaign-card`, `.campaign-header`, `.campaign-header h3`, `.campaign-subject`, `.campaign-stats`, `.badge`, `.badge-draft`, `.badge-sent`, `.badge-failed`:

```css
/* Template Card */
.template-card {
  background: var(--bg-secondary);
  border: 1px solid var(--border);
  border-radius: 2px;
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 16px;
  transition: all var(--transition);
}

.template-card:hover {
  border-color: var(--accent);
  box-shadow: 0 0 20px var(--accent-dim);
}

.template-preview {
  background: var(--bg-tertiary);
  border: 1px solid var(--border);
  border-radius: 2px;
  height: 120px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.template-icon {
  font-size: 36px;
  opacity: 0.7;
}

.template-info h3 {
  font-size: 15px;
  font-weight: 500;
  color: var(--text-primary);
  margin-bottom: 4px;
  font-family: var(--font-mono);
}

.template-info p {
  font-size: 12px;
  color: var(--text-muted);
  font-family: var(--font-mono);
}

.template-actions {
  display: flex;
  gap: 8px;
}

/* Campaign Card */
.campaigns-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin-top: 24px;
}

.campaign-card {
  background: var(--bg-secondary);
  border: 1px solid var(--border);
  border-radius: 2px;
  padding: 20px 24px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  transition: all var(--transition);
}

.campaign-card:hover {
  border-color: var(--border-light);
}

.campaign-header {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 4px;
}

.campaign-header h3 {
  font-size: 15px;
  font-weight: 500;
  font-family: var(--font-mono);
}

.campaign-subject {
  color: var(--text-secondary);
  font-size: 13px;
  font-family: var(--font-mono);
}

.campaign-stats {
  font-size: 11px;
  color: var(--text-muted);
  margin-top: 8px;
  font-family: var(--font-mono);
}

.campaign-stats::before {
  content: '// ';
  color: var(--accent);
  opacity: 0.5;
}

/* Badges */
.badge {
  display: inline-flex;
  padding: 4px 10px;
  border-radius: 2px;
  font-size: 10px;
  font-family: var(--font-mono);
  font-weight: 500;
  text-transform: uppercase;
  letter-spacing: 1px;
  border: 1px solid;
}

.badge-draft {
  background: transparent;
  color: var(--text-secondary);
  border-color: var(--text-muted);
}

.badge-sent {
  background: var(--accent-dim);
  color: var(--accent);
  border-color: var(--accent);
}

.badge-failed {
  background: rgba(255, 51, 102, 0.1);
  color: var(--error);
  border-color: var(--error);
}
```

- [ ] **Step 2: Commit**

```bash
git add frontend/src/App.css
git commit -m "feat: add template and campaign card styling"
```

---

## Task 10: Template Editor

**Files:**
- Modify: `frontend/src/App.css:655-1025`

- [ ] **Step 1: Replace editor styles**

Replace all editor-related styles with:

```css
/* Editor Page */
.editor-page {
  margin: -32px -40px;
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  background: var(--bg-primary);
}

.editor-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 40px;
  background: var(--bg-secondary);
  border-bottom: 1px solid var(--border);
  position: sticky;
  top: 0;
  z-index: 10;
}

.header-left,
.header-right {
  display: flex;
  align-items: center;
  gap: 16px;
}

.template-name-input {
  font-size: 16px;
  font-family: var(--font-heading);
  font-weight: 500;
  padding: 8px 12px;
  border: 1px solid transparent;
  border-radius: 2px;
  width: 280px;
  background: transparent;
  color: var(--text-primary);
}

.template-name-input:hover {
  border-color: var(--border);
}

.template-name-input:focus {
  outline: none;
  border-color: var(--accent);
  background: var(--bg-tertiary);
}

.block-count {
  font-size: 12px;
  color: var(--text-muted);
  font-family: var(--font-mono);
  padding: 6px 12px;
  background: var(--bg-tertiary);
  border-radius: 2px;
}

.block-count::before {
  content: '// ';
  color: var(--accent);
  opacity: 0.5;
}

.editor-toolbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 40px;
  background: var(--bg-secondary);
  border-bottom: 1px solid var(--border);
  flex-wrap: wrap;
  gap: 16px;
}

.toolbar-blocks {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

.toolbar-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 8px 14px;
  background: var(--bg-tertiary);
  border: 1px solid var(--border);
  border-radius: 2px;
  font-family: var(--font-mono);
  font-size: 12px;
  font-weight: 500;
  color: var(--text-secondary);
  cursor: pointer;
  transition: all var(--transition);
}

.toolbar-btn:hover {
  border-color: var(--accent);
  color: var(--accent);
  background: var(--accent-dim);
}

.toolbar-icon {
  font-weight: 700;
  width: 16px;
  text-align: center;
  color: var(--accent);
}

.toolbar-ai {
  display: flex;
  gap: 8px;
}

.ai-input {
  width: 260px;
  padding: 8px 14px;
  border: 1px solid var(--border);
  border-radius: 2px;
  font-size: 13px;
  font-family: var(--font-mono);
  background: var(--bg-tertiary);
  color: var(--text-primary);
  transition: all var(--transition);
}

.ai-input:focus {
  outline: none;
  border-color: var(--accent);
  box-shadow: 0 0 0 2px var(--accent-dim);
}

.btn-ai {
  padding: 8px 16px;
  background: var(--accent);
  color: var(--bg-primary);
  border: none;
  border-radius: 2px;
  font-family: var(--font-mono);
  font-size: 12px;
  font-weight: 500;
  cursor: pointer;
  transition: all var(--transition);
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.btn-ai:hover {
  background: var(--accent-dark);
  box-shadow: 0 0 20px var(--accent-glow);
}

.btn-ai:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

.editor-content {
  display: flex;
  flex: 1;
  overflow: hidden;
}

.blocks-section {
  flex: 1;
  padding: 24px 40px;
  overflow-y: auto;
}

.empty-editor {
  text-align: center;
  padding: 80px 40px;
  background: var(--bg-secondary);
  border: 2px dashed var(--border);
  border-radius: 2px;
}

.empty-editor::before {
  content: '// EMPTY STATE';
  display: block;
  font-family: var(--font-mono);
  font-size: 11px;
  color: var(--text-muted);
  margin-bottom: 16px;
  letter-spacing: 1px;
}

.block-card {
  background: var(--bg-secondary);
  border: 1px solid var(--border);
  border-radius: 2px;
  margin-bottom: 16px;
  overflow: hidden;
  transition: all var(--transition);
}

.block-card:hover {
  border-color: var(--accent);
}

.block-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 16px;
  background: var(--bg-tertiary);
  border-bottom: 1px solid var(--border);
}

.block-type-select {
  padding: 6px 12px;
  border: 1px solid var(--border);
  border-radius: 2px;
  font-size: 12px;
  font-family: var(--font-mono);
  font-weight: 500;
  background: var(--bg-secondary);
  color: var(--text-primary);
  cursor: pointer;
}

.block-actions {
  display: flex;
  gap: 4px;
}

.block-actions button {
  width: 28px;
  height: 28px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background: var(--bg-secondary);
  border: 1px solid var(--border);
  border-radius: 2px;
  font-size: 12px;
  cursor: pointer;
  transition: all var(--transition);
  color: var(--text-secondary);
}

.block-actions button:hover:not(:disabled) {
  border-color: var(--accent);
  color: var(--accent);
}

.block-actions button:disabled {
  opacity: 0.3;
  cursor: not-allowed;
}

.block-body {
  padding: 16px;
}

.block-body input,
.block-body textarea,
.block-body select {
  width: 100%;
  padding: 12px;
  border: 1px solid var(--border);
  border-radius: 2px;
  font-size: 14px;
  background: var(--bg-tertiary);
  color: var(--text-primary);
  font-family: var(--font-mono);
  transition: all var(--transition);
}

.block-body input:focus,
.block-body textarea:focus,
.block-body select:focus {
  outline: none;
  border-color: var(--accent);
  box-shadow: 0 0 0 2px var(--accent-dim);
}

.block-body textarea {
  min-height: 100px;
  resize: vertical;
}

.field-group {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.field-group label {
  font-size: 11px;
  font-weight: 500;
  color: var(--text-muted);
  font-family: var(--font-mono);
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.field-row {
  display: flex;
  gap: 12px;
}

.field-row .field {
  flex: 1;
}

.input-large {
  font-size: 18px;
  font-weight: 500;
  font-family: var(--font-heading);
}

.divider-preview {
  text-align: center;
  padding: 20px;
  background: var(--bg-tertiary);
}

.divider-preview hr {
  border: none;
  border-top: 1px solid var(--border);
}

.divider-preview span {
  font-size: 10px;
  color: var(--text-muted);
  text-transform: uppercase;
  background: var(--bg-secondary);
  padding: 2px 8px;
  font-family: var(--font-mono);
  position: relative;
  top: -11px;
  letter-spacing: 1px;
}

/* Preview Section */
.preview-section {
  flex: 1;
  background: var(--bg-tertiary);
  border-left: 1px solid var(--border);
  display: flex;
  flex-direction: column;
  max-width: 500px;
}

.preview-header {
  padding: 16px 24px;
  background: var(--bg-secondary);
  border-bottom: 1px solid var(--border);
}

.preview-label {
  font-size: 11px;
  font-weight: 500;
  color: var(--text-muted);
  text-transform: uppercase;
  letter-spacing: 1px;
  font-family: var(--font-mono);
}

.preview-label::before {
  content: '// ';
  color: var(--accent);
  opacity: 0.5;
}

.preview-container {
  flex: 1;
  padding: 24px;
  overflow-y: auto;
}

.email-frame {
  background: var(--bg-primary);
  border: 1px solid var(--border);
  border-radius: 2px;
  padding: 32px;
  min-height: 400px;
  box-shadow: 0 0 40px rgba(0, 0, 0, 0.5);
}

.preview-empty {
  text-align: center;
  color: var(--text-muted);
  padding: 60px 20px;
  font-family: var(--font-mono);
  font-size: 12px;
}

.preview-block {
  margin-bottom: 20px;
}

.preview-heading {
  font-size: 24px;
  font-weight: 600;
  color: var(--text-primary);
  margin-bottom: 16px;
  font-family: var(--font-heading);
}

.preview-text {
  color: var(--text-secondary);
  line-height: 1.7;
  font-size: 14px;
}

.preview-image {
  width: 100%;
  border-radius: 2px;
}

.preview-button {
  display: inline-block;
  padding: 14px 28px;
  background: var(--accent);
  color: var(--bg-primary);
  text-decoration: none;
  border-radius: 2px;
  font-weight: 500;
  font-family: var(--font-mono);
  text-transform: uppercase;
  letter-spacing: 0.5px;
  transition: all var(--transition);
}

.preview-button:hover {
  background: var(--accent-dark);
  box-shadow: var(--glow);
}

.preview-divider {
  border: none;
  border-top: 1px solid var(--border);
  margin: 24px 0;
}

.preview-footer {
  font-size: 11px;
  color: var(--text-muted);
  text-align: center;
  margin-top: 24px;
  font-family: var(--font-mono);
}

/* Form Card */
.form-card {
  margin-top: 24px;
  background: var(--bg-secondary);
  border: 1px solid var(--border);
  border-radius: 2px;
  padding: 24px;
}
```

- [ ] **Step 2: Commit**

```bash
git add frontend/src/App.css
git commit -m "feat: add template editor terminal styling"
```

---

## Task 11: Settings Page and Empty States

**Files:**
- Modify: `frontend/src/App.css:1025-1130`

- [ ] **Step 1: Replace settings and empty state styles**

Replace `.settings-form`, `.settings-section`, `.settings-section h2`, `.settings-description`, `.form-actions`, `.empty-state`, `.empty-icon`, `.empty-state h3`, `.empty-state p`, `.loading`:

```css
/* Settings Page */
.settings-form {
  display: flex;
  flex-direction: column;
  gap: 32px;
}

.settings-section {
  background: var(--bg-secondary);
  border: 1px solid var(--border);
  border-radius: 2px;
  padding: 24px;
}

.settings-section h2 {
  font-size: 16px;
  font-weight: 500;
  margin-bottom: 8px;
  color: var(--text-primary);
  font-family: var(--font-heading);
}

.settings-section h2::before {
  content: '> ';
  color: var(--accent);
}

.settings-description {
  color: var(--text-secondary);
  font-size: 13px;
  font-family: var(--font-mono);
  margin-bottom: 20px;
}

.form-actions {
  display: flex;
  justify-content: flex-end;
}

/* Empty State */
.empty-state {
  text-align: center;
  padding: 60px 20px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 400px;
  grid-column: 1 / -1;
  background: var(--bg-secondary);
  border: 1px dashed var(--border);
  border-radius: 2px;
}

.empty-icon {
  font-size: 40px;
  margin-bottom: 16px;
  opacity: 0.6;
}

.empty-state h3 {
  font-size: 16px;
  font-weight: 500;
  color: var(--text-primary);
  margin-bottom: 8px;
  font-family: var(--font-mono);
}

.empty-state h3::before {
  content: '// ';
  color: var(--accent);
  opacity: 0.5;
}

.empty-state p {
  color: var(--text-muted);
  font-size: 13px;
  font-family: var(--font-mono);
}

.loading {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 200px;
  color: var(--text-muted);
  font-family: var(--font-mono);
}

.loading::before {
  content: 'LOADING...';
  animation: blink 1s infinite;
}

@keyframes blink {
  0%, 50% { opacity: 1; }
  51%, 100% { opacity: 0; }
}
```

- [ ] **Step 2: Commit**

```bash
git add frontend/src/App.css
git commit -m "feat: add settings and empty state terminal styling"
```

---

## Task 12: Responsive Styles

**Files:**
- Modify: `frontend/src/App.css:1025-1080`

- [ ] **Step 1: Replace responsive styles**

Replace the responsive media queries section:

```css
/* Responsive */
@media (max-width: 1200px) {
  .stats-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (max-width: 768px) {
  .sidebar {
    width: 60px;
  }

  .sidebar-brand .brand-text,
  .nav-item span:not(.nav-icon),
  .user-name,
  .nav-item::before {
    display: none;
  }

  .sidebar-brand {
    justify-content: center;
  }

  .nav-item {
    justify-content: center;
    padding: 12px;
  }

  .main-content {
    margin-left: 60px;
    padding: 20px;
  }

  .editor-content {
    flex-direction: column;
  }

  .preview-section {
    max-width: 100%;
    border-left: none;
    border-top: 1px solid var(--border);
  }

  .stats-grid {
    grid-template-columns: 1fr;
  }

  .form-row {
    grid-template-columns: 1fr;
  }

  .editor-toolbar {
    flex-direction: column;
    align-items: stretch;
  }

  .toolbar-blocks,
  .toolbar-ai {
    justify-content: center;
  }

  .ai-input {
    width: 100%;
  }
}
```

- [ ] **Step 2: Commit**

```bash
git add frontend/src/App.css
git commit -m "feat: add responsive terminal styling"
```

---

## Task 13: Final Verification

**Files:**
- Test: `frontend/` - run dev server and verify

- [ ] **Step 1: Start dev server and verify**

Run: `cd frontend && npm run dev`
Expected: Dev server starts, open http://localhost:5173 to verify:
- Dark terminal aesthetic is visible
- Sidebar has cyan accent on active nav items
- Stats show monospace numbers with cyan glow
- All pages render correctly
- No console errors

- [ ] **Step 2: Verify all pages work**

Test each page:
1. Login page - dark card with terminal style
2. Dashboard - stats with cyan numbers
3. Clients - table with monospace font
4. Templates - card grid with hover glow
5. Campaigns - status badges with terminal style
6. Settings - sectioned form with terminal headers
7. Template Editor - split view with live preview

- [ ] **Step 3: Final commit**

```bash
git add -A
git commit -m "feat: complete terminal aesthetic redesign"
```

---

## Spec Coverage Check

- [x] Dark terminal aesthetic - implemented via CSS variables and all components
- [x] Cyan accent (#00ffff) - used for active states, buttons, stats
- [x] Typography (IBM Plex Mono, IBM Plex Sans, JetBrains Mono) - imported and applied
- [x] All pages styled - Dashboard, Clients, Templates, Campaigns, Settings, Editor, Login
- [x] Sharp corners (2px radius max) - applied throughout
- [x] Terminal prefixes (>) - added to labels and section headers
- [x] Glow effects - on buttons, cards, stats
- [x] Responsive design - media queries updated
- [x] Loading animation - blinking terminal style
- [x] Grid background texture - subtle via body::before

**Plan complete and saved to `docs/superpowers/plans/2026-04-26-mail-assistant-redesign.md`.**

Two execution options:

1. **Subagent-Driven (recommended)** - I dispatch a fresh subagent per task, review between tasks, fast iteration

2. **Inline Execution** - Execute tasks in this session using executing-plans, batch execution with checkpoints

Which approach?
