# Study Management – Exam Tracker System

## Design Overview

A modern, student-friendly dashboard for tracking subjects, managing exam schedules, monitoring syllabus progress, and visualizing study hours completion.

---

## Color Palette

### Status Colors
- **Urgent Exams** (≤7 days): Amber/Orange (`amber-500`, `amber-100`, `amber-800`)
- **Upcoming Exams** (>7 days): Blue (`blue-500`, `blue-100`, `blue-800`)
- **Completed Exams**: Gray/Muted (`gray-300`, `gray-100`, `gray-600`)

### Syllabus Status
- **Not Started**: Gray (`gray-100`, `gray-400`, `gray-700`)
- **In Progress**: Blue (`blue-50`, `blue-200`, `blue-700`)
- **Completed**: Green (`green-50`, `green-200`, `green-700`)

### Progress Bars
- **On Track** (≥70%): Blue (`blue-500`)
- **Behind Schedule** (<70%): Amber (`amber-500`)
- **Completed** (100%): Green (`green-500`)

### Background
- Clean gradient: `from-blue-50 via-white to-blue-50`
- Cards: White with subtle shadows

---

## Component Structure

```
src/
├── components/
│   ├── ProgressBar.tsx         # Reusable progress visualization
│   ├── SubjectCard.tsx         # Individual subject display with status
│   ├── AddSubjectForm.tsx      # Modal form for adding/editing subjects
│   ├── Dashboard.tsx           # Main view with filters and statistics
│   └── StudyTracker.tsx        # Data provider with Supabase integration
├── lib/
│   └── supabase.ts             # Supabase client configuration
└── App.tsx                      # Root component
```

---

## Key Features

### 1. Dashboard Statistics (Top Cards)
- **Total Subjects**: Overall count with BookOpen icon
- **Urgent Exams**: Count of exams within 7 days with Calendar icon
- **Completed**: Number of past exams with TrendingUp icon
- **Study Hours**: Progress across all subjects

### 2. Subject Cards
Each card displays:
- **Subject Name**: Bold, prominent heading
- **Exam Date**: Formatted as "MMM DD, YYYY"
- **Countdown Badge**:
  - "X days left" for upcoming
  - "Exam Today!" for current day
  - "Exam Completed" for past exams
- **Syllabus Status Badge**: Pill-shaped with dot indicator
- **Study Progress Bar**:
  - Visual representation of completed vs planned hours
  - Color-coded based on completion percentage
  - Shows exact hours (e.g., "28 / 40 hrs")
- **Hover Actions**: Edit and delete buttons appear on hover

### 3. Filtering & Sorting
**Filter Options:**
- All: Shows all subjects
- Urgent: Exams within 7 days
- Upcoming: All future exams
- Completed: Past exams

**Sort Options:**
- By Date: Chronological order (default)
- By Name: Alphabetical order

### 4. Visual Indicators
- **Border Accent**: Left border color indicates urgency
  - Amber: Urgent exams (≤7 days)
  - Blue: Upcoming exams (>7 days)
  - Gray: Completed exams
- **Card Opacity**: Completed exams are slightly faded (75% opacity)
- **Progress Transitions**: Smooth 500ms animations on progress bars
- **Hover Effects**: Cards elevate with enhanced shadow

---

## Example Subject Card Layout

```jsx
┌─────────────────────────────────────┐
│ [Edit] [Delete]          // Hover   │
│                                      │
│ Data Structures & Algorithms         │
│ 📅 Jan 8, 2026                       │
│                                      │
│ [●In Progress] [⏰ 5 days left]     │
│                                      │
│ ─────────────────────────────────── │
│                                      │
│ 📈 Study Progress      28 / 40 hrs  │
│ ████████████░░░░░░░░ 70%           │
│                                      │
│ 📚 Syllabus: In Progress             │
└─────────────────────────────────────┘
```

---

## Accessibility Features

✓ **High Contrast**: All text meets WCAG AA standards
✓ **Clear Labels**: Descriptive aria-labels for icon buttons
✓ **Keyboard Navigation**: Full keyboard support for forms and buttons
✓ **Responsive Design**: Mobile-first with breakpoints at sm, md, lg
✓ **Focus States**: Visible focus rings on interactive elements
✓ **Semantic HTML**: Proper heading hierarchy and landmarks

---

## Mobile Responsiveness

### Breakpoints
- **Mobile** (< 640px): Single column, simplified stats
- **Tablet** (640-1024px): 2-column grid for cards
- **Desktop** (> 1024px): 3-column grid, full features

### Mobile Optimizations
- Floating action button for adding subjects
- Stacked filter buttons on small screens
- Touch-friendly targets (min 44x44px)
- Collapsible statistics on very small screens

---

## Database Schema

### `subjects` Table
```sql
id                uuid (primary key)
user_id           uuid (references auth.users)
subject_name      text
exam_date         date
syllabus_status   enum ('not_started', 'in_progress', 'completed')
planned_hours     integer
completed_hours   integer
created_at        timestamptz
updated_at        timestamptz
```

### Row Level Security (RLS)
- Users can only view, insert, update, and delete their own subjects
- Anonymous authentication supported for demo purposes

---

## How This UI Improves Study Planning

### 1. **At-a-Glance Status Recognition**
- Color-coded badges and borders instantly show which exams need immediate attention
- Countdown timers create urgency for upcoming deadlines
- Progress bars provide visual feedback on study completion

### 2. **Quick Decision Making**
- Statistics dashboard shows overall progress
- Filtering helps students focus on urgent tasks
- Sorting by date helps prioritize chronologically

### 3. **Motivation & Accountability**
- Visual progress bars encourage completion
- Study hours tracking promotes consistent effort
- Green completion indicators provide positive reinforcement

### 4. **Reduced Cognitive Load**
- Clean, uncluttered design minimizes distractions
- Consistent patterns across all cards
- Logical information hierarchy (most important → details)

### 5. **Mobile Accessibility**
- Students can track progress anywhere
- Quick updates on-the-go
- Touch-optimized interface

---

## Optional Enhancements (Implemented)

✓ Filter subjects by exam status and syllabus status
✓ Sort by exam date or name
✓ Countdown badges showing days until exam
✓ Edit functionality with pre-filled forms
✓ Delete functionality with instant updates
✓ Smooth animations and hover effects

---

## Technical Implementation

### State Management
- React `useState` for local UI state
- `useEffect` for data fetching on mount
- Real-time updates through Supabase queries

### Performance Optimizations
- Lazy loading of subject data
- Optimistic UI updates for better UX
- Memoized calculations for derived values

### Error Handling
- Try-catch blocks for all database operations
- Console logging for debugging
- Graceful fallbacks for missing data

---

## Usage

1. **Adding a Subject**: Click the "Add Subject" floating button
2. **Viewing Progress**: Check the progress bar and badges on each card
3. **Filtering**: Use filter buttons to focus on specific exam statuses
4. **Editing**: Hover over a card and click the edit icon
5. **Deleting**: Hover over a card and click the delete icon

---

## Typography Hierarchy

- **Dashboard Title**: 4xl, bold (text-gray-900)
- **Card Titles**: xl, bold (text-gray-800)
- **Section Labels**: sm, medium (text-gray-700)
- **Values**: 3xl, bold for stats / sm for card details
- **Body Text**: sm, regular (text-gray-600)

---

## Animation Principles

- **Subtle**: No distracting movements
- **Purpose-driven**: Animations provide feedback
- **Fast**: 200-300ms for interactions, 500ms for progress
- **Smooth**: CSS transitions with ease-out timing

---

This design prioritizes usability, clarity, and motivation to help students effectively manage their study schedules and exam preparation.
