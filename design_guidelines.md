# SLA Monitoring Dashboard - Design Guidelines

## Design Approach
**System**: Data-Focused Dashboard Design inspired by Linear, Datadog, and modern monitoring tools
**Rationale**: This is a mission-critical utility application requiring instant data comprehension, clear visual hierarchies, and zero ambiguity in status indicators. The design prioritizes functionality, real-time clarity, and operational efficiency.

**Core Principles**:
- Information density without clutter
- Instant status recognition through color
- Scannable data tables with clear hierarchies
- Minimal cognitive load for rapid decision-making

## Color Palette

### Status Colors (Critical - Traffic Light System)
**Green (Success/On Track)**: 142 71% 45%
**Yellow (Warning/Approaching Deadline)**: 45 93% 47%
**Red (Critical/Overdue)**: 0 84% 60%

### Neutral Base (Dark Mode Primary)
**Background**: 222 47% 11%
**Surface**: 217 33% 17%
**Border**: 217 33% 27%
**Text Primary**: 210 40% 98%
**Text Secondary**: 215 20% 65%

### Accent & Interactive
**Primary Blue**: 217 91% 60%
**Primary Blue Hover**: 217 91% 50%
**Surface Elevated**: 215 28% 17%

## Typography

**Font Family**: 
- Primary: 'Inter' (Google Fonts) - excellent for data displays
- Monospace: 'JetBrains Mono' (Google Fonts) - for incident numbers/codes

**Type Scale**:
- Headings (Dashboard Title): text-2xl font-semibold
- Section Headers: text-lg font-medium
- Table Headers: text-sm font-semibold uppercase tracking-wide
- Body/Data: text-sm font-normal
- Metrics/Numbers: text-3xl font-bold (for key stats)
- Small Labels: text-xs font-medium

## Layout System

**Spacing Units**: Use Tailwind units of 2, 4, 6, 8, 12, and 16 for consistency
- Component padding: p-4 to p-6
- Section spacing: space-y-6 to space-y-8
- Card spacing: p-4 internal, gap-4 between cards

**Grid Structure**:
- Container: max-w-7xl mx-auto px-4
- Dashboard stats: grid-cols-1 md:grid-cols-3 lg:grid-cols-4
- Main content: Single column full width for data table
- Filters sidebar: Optional lg:grid-cols-[240px_1fr] layout

## Component Library

### Core Components

**Status Indicator Badge**:
- Circular dot (h-3 w-3) or pill-shaped badge
- Colors: Green/Yellow/Red based on SLA status
- Always paired with text label (e.g., "On Track", "At Risk", "Overdue")

**Data Table**:
- Sticky header with dark background
- Alternating row backgrounds (subtle)
- Hover state on rows
- Monospace font for incident numbers
- Right-aligned numeric columns
- Fixed column widths for better scanning

**Stat Cards**:
- Dark surface background with subtle border
- Large number display (text-3xl)
- Label below (text-sm text-secondary)
- Optional trend indicator (↑↓ icons)

**File Upload Zone**:
- Dashed border (border-dashed)
- Icon + text centered
- Drag & drop visual feedback
- Show file name and size after upload

**Filter Panel**:
- Dropdown selects with dark styling
- Multi-select with checkboxes
- Date range picker
- Clear all filters button

### Navigation
**Top Bar**:
- Fixed position with backdrop blur
- Logo/title left
- Upload button right (primary blue)
- Breadcrumb if needed (text-sm)

**Tabs/Segments** (if multiple views):
- Horizontal tabs with active underline
- Active: border-b-2 border-primary

### Data Display
**Progress Indicators**:
- Horizontal progress bar for time consumed
- Color-coded by status (green → yellow → red)
- Percentage display alongside

**Time Display**:
- Remaining time in bold
- Elapsed time in secondary text
- Format: "2h 30m remaining" / "4h 15m elapsed"

### Overlays
**Modal for Incident Details**:
- Dark background with overlay (bg-black/50)
- Center-positioned card (max-w-2xl)
- Close button (X) top-right
- Scrollable content area

## Animations
**Minimal and Purposeful**:
- Status transitions: 200ms fade between colors
- Table row hover: 150ms background transition
- Real-time updates: Subtle pulse on newly updated rows (once)
- Loading states: Simple spinner, no elaborate animations

## Visual Hierarchy
1. **Primary**: SLA status (traffic light colors) - must be instantly visible
2. **Secondary**: Incident numbers and time remaining
3. **Tertiary**: Resolver groups, timestamps, metadata

## Key Interactions
- Click row to view incident details
- Filter panel toggles (if sidebar)
- Real-time auto-refresh indicator (subtle pulse dot)
- Export/download data option (secondary button)

## Accessibility Notes
- High contrast ratios for all status colors
- Clear focus indicators (ring-2 ring-primary)
- Keyboard navigation for tables (arrow keys)
- ARIA labels for status indicators
- Screen reader announcements for real-time updates