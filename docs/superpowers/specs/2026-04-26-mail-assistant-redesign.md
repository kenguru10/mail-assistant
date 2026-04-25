---
name: Mail Assistant Redesign - Industrial Terminal Aesthetic
description: Dark terminal/cyberpunk aesthetic for email campaign management
type: project
---

# Mail Assistant Redesign - Design Spec

## Overview
Redesign the Mail Assistant web application with an industrial/terminal aesthetic that matches its purpose as an email campaign management tool. The design should feel technical, efficient, and distinctive while maintaining full functionality.

## Aesthetic Direction: Industrial Terminal

A dark-mode-first design inspired by terminal/cyberpunk aesthetics. Clean, data-forward, and utilitarian without feeling cold.

## Visual Design

### Color Palette
| Role | Color | Usage |
|------|-------|-------|
| Background Primary | #0a0a0a | Main app background |
| Background Secondary | #111111 | Sidebar, cards |
| Background Tertiary | #1a1a1a | Input fields, hover states |
| Text Primary | #f0f0f0 | Headings, primary content |
| Text Secondary | #888888 | Labels, descriptions |
| Border | #333333 | Dividers, card borders |
| Accent | #00ffff | CTAs, active states, links |
| Accent Glow | rgba(0, 255, 255, 0.3) | Hover effects, focus rings |
| Success | #00ff88 | Success states |
| Error | #ff3366 | Error states |

### Typography
- **Headings**: IBM Plex Mono - 500 weight, technical feel
- **Body**: IBM Plex Sans - 400 weight, highly readable
- **Data/Code**: JetBrains Mono - for numbers, inputs, code-like elements
- **Sizes**:
  - H1: 48px (large headings)
  - H2: 28px (section titles)
  - Body: 15px
  - Small: 13px

### Spacing System
- Base unit: 8px
- Card padding: 24px
- Section gaps: 32px
- Element spacing: 16px

### Visual Effects
- **Borders**: 1px solid, sharp corners (2-4px radius max)
- **Shadows**: Minimal - subtle drop shadows only on modals
- **Glow**: Cyan glow on accent elements (box-shadow with accent color)
- **Background texture**: Very subtle grid pattern overlay (opacity 0.02)
- **Terminal prefixes**: ">" before section labels

## Page Designs

### 1. Login Page
- Dark card centered on terminal-style background
- Monospace input fields with blinking cursor effect on focus
- Cyan accent on primary button
- Terminal-style welcome message

### 2. Sidebar
- Darkest background (#0a0a0a)
- Brand with terminal-style icon
- Nav items: icon + text, cyan highlight on active
- User info at bottom with terminal aesthetic
- Logout button with hover glow

### 3. Dashboard
- Stats displayed as "terminal data blocks" - monospace numbers
- Grid of 4 stat cards with thin borders
- Terminal-style labels (e.g., "> CLIENTS:", "> TEMPLATES:")
- Accent color for numbers

### 4. Clients Page
- Terminal-styled table with monospace font
- Minimal delete action with confirmation
- Form inputs with sharp edges, cyan focus ring

### 5. Templates Page
- Card grid with template previews
- Sharp-edged cards with border highlight on hover
- "NEW TEMPLATE" button with terminal prefix
- Empty state with terminal-style message

### 6. Template Editor (Block Editor)
- Split view: editor left, preview right
- Toolbar with terminal-style block buttons
- AI generation with glowing input field
- Live preview in email-frame with shadow

### 7. Campaigns Page
- Campaign cards with status badges (terminal style)
- Send button with prominent cyan glow
- Form with clear section divisions

### 8. Settings Page
- Sectioned form with terminal-style headers
- Password fields with show/hide toggle
- Grouped inputs with clear labels ("> SMTP:", "> AI:")
- Save button with glow effect

## Components

### Buttons
- **Primary**: Cyan background, black text, glow on hover
- **Secondary**: Transparent with cyan border, cyan text
- **Danger**: Red accent for destructive actions
- **Ghost**: Text only, underline on hover
- All buttons: 2px radius, monospace text

### Inputs
- Dark background (#1a1a1a)
- 1px border (#333333), cyan on focus
- Monospace font for data entry
- Placeholder in muted gray

### Cards
- Dark background (#111111)
- 1px border (#333333)
- No border-radius (sharp corners)
- Hover: subtle border glow

### Tables
- Monospace font
- Alternating row backgrounds (subtle)
- Thin border between rows

### Badges/Tags
- Small, uppercase, monospace
- Solid background with contrasting text
- Draft: gray, Sent: cyan glow

## Animations

- **Page transitions**: Fade in (200ms)
- **Hover states**: 150ms ease
- **Button glow**: Smooth fade
- **Focus rings**: Quick expand
- **Stagger**: Subtle stagger on dashboard stats load

## Implementation Notes

1. Keep all existing functionality - this is a visual redesign only
2. Use CSS variables for all colors to enable easy tweaking
3. Maintain responsive behavior (mobile: stack sidebar nav)
4. Preserve accessibility - contrast ratios must meet WCAG AA
5. Keep the sidebar navigation structure the same
6. Maintain all API integrations and state management

## Acceptance Criteria

- [ ] Dark terminal aesthetic is immediately apparent
- [ ] Cyan accent is used sparingly but effectively
- [ ] Typography feels technical and distinctive
- [ ] All pages render correctly
- [ ] All existing functionality works
- [ ] Mobile responsive
- [ ] No generic "AI slop" aesthetics
- [ ] Design feels cohesive across all pages
