# TarikhDekho — Frontend Skill File

## Source of truth for tarikhdekho-web (Next.js)

## Visual reference: github.com/tarikhDekho/web-poc

---

## 1. Tech Stack

| Purpose      | Package                                |
| ------------ | -------------------------------------- |
| Framework    | `next@15` App Router                   |
| Language     | TypeScript 5                           |
| Styling      | Tailwind CSS 3 + CSS custom properties |
| Components   | shadcn/ui (Radix primitives)           |
| Auth         | `firebase@10` client SDK               |
| Server state | `@tanstack/react-query@5`              |
| Client state | `zustand@4`                            |
| Forms        | `react-hook-form@7` + `zod@3`          |
| Icons        | `lucide-react`                         |
| Toasts       | `sonner`                               |
| Dates        | `dayjs`                                |

---

## 2. Design System

### Fonts (exact matches from POC)

```css
font-sans:    'Google Sans Flex', Inter, system-ui, sans-serif
font-display: 'Stack Sans Headline', Inter, sans-serif   /* headings, section titles, stat numbers */
font-brand:   'Jost', sans-serif                         /* "tarikhDekho" wordmark only */
```

Load from Google Fonts in `app/layout.tsx`.

### Token file

Copy the exact `tokens.css` file (provided by user) into `app/globals.css` as an `@import` or inline it at the top. Every color in the app must come from these variables.
there is tokens.css file

### Tailwind token mapping (exact names used in POC)

```typescript
// tailwind.config.ts
colors: {
  paper:     'var(--c-bg)',        // ← page background, NOT "bg"
  card:      'var(--c-card)',
  'input-bg':'var(--c-input-bg)',
  scrim:     'var(--c-scrim)',
  glow:      'var(--c-glow)',

  ink: {
    50: 'var(--c-ink-50)',   100: 'var(--c-ink-100)',
    200: 'var(--c-ink-200)', 300: 'var(--c-ink-300)',
    400: 'var(--c-ink-400)', 500: 'var(--c-ink-500)',
    600: 'var(--c-ink-600)', 700: 'var(--c-ink-700)',
    800: 'var(--c-ink-800)', 900: 'var(--c-ink-900)',
    950: 'var(--c-ink-950)',
  },

  // Sidebar uses "surface" namespace, NOT "sidebar"
  surface: {
    1:    'var(--c-sidebar-1)',
    2:    'var(--c-sidebar)',
    3:    'var(--c-sidebar-3)',
    4:    'var(--c-sidebar-4)',
    line: 'var(--c-sidebar-line)',
    text: 'var(--c-sidebar-text)',
    muted:'var(--c-sidebar-muted)',
    chip: 'var(--c-sidebar-chip)',
  },

  accent: {
    50:'var(--c-accent-50)',   100:'var(--c-accent-100)',
    200:'var(--c-accent-200)', 300:'var(--c-accent-300)',
    400:'var(--c-accent-400)', 500:'var(--c-accent-500)',
    600:'var(--c-accent-600)', 700:'var(--c-accent-700)',
    800:'var(--c-accent-800)', 900:'var(--c-accent-900)',
  },

  dot: {
    ongoing:'var(--c-dot-ongoing)', pending:'var(--c-dot-pending)',
    adjourned:'var(--c-dot-adjourned)', reserved:'var(--c-dot-reserved)',
    disposed:'var(--c-dot-disposed)', won:'var(--c-dot-won)',
    lost:'var(--c-dot-lost)',
  },

  toast: {
    success:'var(--c-toast-success)', 'success-fg':'var(--c-toast-success-fg)',
    danger:'var(--c-toast-danger)',   'danger-fg':'var(--c-toast-danger-fg)',
    'danger-bg':'var(--c-toast-danger-bg)', 'danger-tx':'var(--c-toast-danger-tx)',
  },

  modal: {
    bg:'var(--c-modal-bg)', text:'var(--c-modal-text)',
    muted:'var(--c-modal-text-muted)', border:'var(--c-modal-border)',
  },
}
```

### Component CSS layer (copy exactly into globals.css)

```css
@layer base {
  :root {
    color-scheme: light;
  }
  html {
    font-size: 16.5px;
  }
  @media (min-width: 768px) {
    html {
      font-size: 15.5px;
    }
  }
  body {
    @apply bg-paper text-ink-800 font-sans antialiased;
  }
  h1,
  h2,
  h3,
  h4 {
    @apply font-display text-ink-900;
    letter-spacing: -0.018em;
  }
  :focus-visible {
    outline: 2px solid theme("colors.accent.500");
    outline-offset: 2px;
    border-radius: 6px;
  }
  ::selection {
    background: theme("colors.accent.200");
    color: theme("colors.ink.900");
  }
}

@layer components {
  .card {
    @apply bg-card rounded-2xl border border-ink-200;
  }
  .card-lift {
    @apply transition-all duration-150 hover:border-ink-300 hover:shadow-soft;
  }

  .btn {
    @apply inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl font-medium transition-all duration-150 active:scale-[.98] disabled:opacity-50 disabled:pointer-events-none text-[14px] tracking-[-0.005em];
  }
  .btn-primary {
    @apply btn bg-ink-900 text-white hover:bg-ink-800;
  }
  .btn-accent {
    @apply btn bg-accent-600 text-white hover:bg-accent-700;
  }
  .btn-ghost {
    @apply btn bg-transparent text-ink-700 hover:bg-ink-100;
  }
  .btn-outline {
    @apply btn bg-card border border-ink-200 text-ink-800 hover:border-ink-400 hover:text-ink-900;
  }

  .input {
    @apply w-full px-3.5 py-2.5 rounded-xl bg-input-bg border border-ink-200 text-ink-900 placeholder:text-ink-400 outline-none transition-colors text-[14px] focus:border-accent-500 focus:ring-4 focus:ring-accent-100;
  }

  .status {
    @apply inline-flex items-center gap-1.5 text-[12.5px] text-ink-600 tracking-[-0.005em];
  }
  .status-dot {
    @apply w-2 h-2 rounded-full;
  }
  .meta-label {
    @apply text-[11px] uppercase tracking-[0.1em] font-medium text-ink-500;
  }
  .section-title {
    @apply font-display text-[20px] sm:text-[22px] font-semibold text-ink-900 tracking-tight;
  }
  .muted {
    @apply text-ink-500;
  }

  .sb {
    background: theme("colors.surface.2");
    color: theme("colors.surface.text");
  }
  .sb-link {
    @apply flex items-center gap-3 px-3 py-2 rounded-lg text-[13.5px] font-medium tracking-[-0.005em] transition-colors;
    color: theme("colors.surface.muted");
  }
  .sb-link:hover {
    background: theme("colors.surface.3");
    color: theme("colors.surface.text");
  }
  .sb-link-active {
    background: theme("colors.surface.4");
    color: theme("colors.surface.text");
  }
  .sb-link-active {
    @apply relative;
  }
  .sb-link-active::before {
    content: "";
    @apply absolute -left-3 top-1/2 -translate-y-1/2 w-[3px] h-4 rounded-full;
    background: theme("colors.accent.300");
  }

  .scrollbar-hide::-webkit-scrollbar {
    display: none;
  }
  .scrollbar-hide {
    -ms-overflow-style: none;
    scrollbar-width: none;
  }
  .safe-bottom {
    padding-bottom: max(env(safe-area-inset-bottom), 0.5rem);
  }
  .bg-grain {
    background-image: radial-gradient(
      rgba(22, 49, 114, 0.04) 1px,
      transparent 1px
    );
    background-size: 16px 16px;
  }
}
```

### Custom shadows + animations (tailwind.config.ts extend)

```typescript
boxShadow: {
  soft: '0 2px 8px rgba(3,23,66,0.06), 0 1px 2px rgba(3,23,66,0.04)',
  lift: '0 4px 16px rgba(3,23,66,0.10), 0 2px 4px rgba(3,23,66,0.06)',
},
borderRadius: { '2xl': '14px', '3xl': '20px' },
animation: {
  'fade-up':  'fade-up 0.3s cubic-bezier(0.16,1,0.3,1) both',
  'slide-in': 'slide-in 0.25s cubic-bezier(0.16,1,0.3,1) both',
  'fade-in':  'fade-in 0.2s ease both',
  'pop-in':   'pop-in 0.2s cubic-bezier(0.34,1.56,0.64,1) both',
},
keyframes: {
  'fade-up':  { from: { opacity:'0', transform:'translateY(12px)' }, to: { opacity:'1', transform:'translateY(0)' } },
  'slide-in': { from: { opacity:'0', transform:'translateX(-8px)' }, to: { opacity:'1', transform:'translateX(0)' } },
  'fade-in':  { from: { opacity:'0' }, to: { opacity:'1' } },
  'pop-in':   { from: { opacity:'0', transform:'scale(0.92)' }, to: { opacity:'1', transform:'scale(1)' } },
},
fontFamily: {
  sans:    ['Google Sans Flex', 'Inter', 'system-ui', 'sans-serif'],
  display: ['Stack Sans Headline', 'Inter', 'sans-serif'],
  brand:   ['Jost', 'sans-serif'],
  mono:    ['ui-monospace', 'SFMono-Regular', 'monospace'],
},
```

---

## 3. Status Meta (exact mapping)

```typescript
export const STATUS_META = {
  ongoing: { label: "Ongoing", dot: "bg-dot-ongoing" },
  pending: { label: "Pending", dot: "bg-dot-pending" },
  adjourned: { label: "Adjourned", dot: "bg-dot-adjourned" },
  reserved: { label: "Reserved", dot: "bg-dot-reserved" },
  disposed: { label: "Disposed", dot: "bg-dot-disposed" },
  won: { label: "Won", dot: "bg-dot-won" },
  lost: { label: "Lost", dot: "bg-dot-lost" },
} as const;
```

Normalise: `status.toLowerCase().trim()` before lookup. Fallback to `ongoing`.

---

## 4. Component Specs (pixel-level)

### StatCard

```tsx
<div className="card px-5 py-4 hover:border-ink-300 transition-colors">
  <div className="flex items-center gap-2 meta-label">
    <Icon className="w-3.5 h-3.5" strokeWidth={1.7} />
    <span>{label}</span>
  </div>
  <div className="mt-2 font-display text-[24px] sm:text-[28px] font-semibold text-ink-900 leading-none tracking-tight tabular-nums">
    {value}
  </div>
  <div className="text-[12px] text-ink-500 mt-1.5 truncate">{sub}</div>
</div>
```

### HearingCard (two-tone — most important pattern)

```tsx
const isToday = daysFromNow(item.nextHearingDate) === 0;
<div
  className={
    isToday
      ? "relative card px-5 py-4 bg-ink-950 text-white border-ink-950"
      : "card card-lift px-5 py-4 bg-white"
  }
>
  {/* Glow on today card */}
  {isToday && (
    <div
      className="absolute top-0 right-0 w-32 h-32 rounded-full opacity-20 pointer-events-none"
      style={{ background: "var(--c-glow)", filter: "blur(32px)" }}
    />
  )}
  <div className="flex items-center justify-between mb-3">
    <span className={`meta-label ${isToday ? "text-surface-muted" : ""}`}>
      {isToday ? "TODAY" : fmtRelative(item.nextHearingDate)}
    </span>
    <span
      className={`text-[13px] ${isToday ? "text-surface-muted" : "text-ink-500"}`}
    >
      {fmtTime(item.nextHearingDate)}
    </span>
  </div>
  <h3
    className={`font-display font-semibold text-[17px] tracking-tight leading-snug mb-1 ${isToday ? "text-white" : "text-ink-900"}`}
  >
    {item.petitioner} vs {item.respondent}
  </h3>
  <p
    className={`text-[13px] truncate mb-4 ${isToday ? "text-surface-muted" : "text-ink-500"}`}
  >
    {item.courtName}
  </p>
  <div className="flex items-center justify-between">
    {isToday ? (
      <span className="status text-white">
        <span className="status-dot bg-dot-ongoing animate-pulse" />
        IN COURT TODAY
      </span>
    ) : (
      <StatusChip status={normaliseStatus(item.caseStatus)} />
    )}
    <ArrowUpRight
      className={`w-4 h-4 ${isToday ? "text-surface-muted" : "text-ink-400"}`}
    />
  </div>
</div>;
```

### CaseCard

```tsx
<Link
  to={`/cases/${item.cnrNumber}`}
  className="card card-lift px-5 py-4 block group"
>
  <div className="flex items-start justify-between gap-2 mb-3">
    <StatusChip status={normaliseStatus(item.caseStatus)} />
    <span className="text-[11px] text-ink-400 font-mono">{item.cnrNumber}</span>
  </div>
  <h3 className="font-display font-semibold text-[15px] text-ink-900 tracking-tight truncate mb-1">
    {item.petitioner} vs {item.respondent}
  </h3>
  <p className="text-[12.5px] text-ink-500 truncate mb-3">{item.courtName}</p>
  {item.nextHearingDate && (
    <div className="flex items-center justify-between">
      <span className="text-[12px] text-ink-600 font-medium">
        {tsToString(item.nextHearingDate)}
      </span>
      <ChevronRight className="w-4 h-4 text-ink-300 group-hover:text-ink-600 transition-colors" />
    </div>
  )}
</Link>
```

### StatusChip

```tsx
export function StatusChip({ status }: { status: string }) {
  const key = status.toLowerCase().trim();
  const meta =
    Object.entries(STATUS_META).find(([k]) => key.includes(k))?.[1] ??
    STATUS_META.pending;
  return (
    <span className="status">
      <span className={`status-dot ${meta.dot}`} />
      {meta.label}
    </span>
  );
}
```

### SectionHeader

```tsx
function SectionHeader({
  title,
  sub,
  right,
}: {
  title: string;
  sub?: string;
  right?: React.ReactNode;
}) {
  return (
    <div className="flex items-end justify-between mb-4 gap-3">
      <div>
        <h2 className="section-title">{title}</h2>
        {sub && <p className="text-[13px] text-ink-500 mt-1">{sub}</p>}
      </div>
      {right}
    </div>
  );
}
```

### Sidebar nav item

```tsx
// Active detection via usePathname()
const isActive =
  pathname === href || (href !== "/dashboard" && pathname.startsWith(href));
<Link href={href} className={`sb-link ${isActive ? "sb-link-active" : ""}`}>
  <Icon
    className="w-[15px] h-[15px] shrink-0"
    strokeWidth={isActive ? 2 : 1.7}
  />
  <span>{label}</span>
</Link>;
```

### TopBar

```tsx
<header className="sticky top-0 z-20 bg-paper border-b border-ink-100 px-4 sm:px-8 lg:px-10 h-14 flex items-center justify-between gap-4">
  {/* Mobile: hamburger + brand */}
  <div className="md:hidden flex items-center gap-3">
    <button className="btn-ghost p-2" onClick={toggleSidebar}>
      <Menu className="w-5 h-5" />
    </button>
    <span className="font-brand font-semibold text-[17px] text-ink-900">
      tarikhDekho
    </span>
  </div>
  {/* Desktop: page title */}
  <div className="hidden md:block">
    <h1 className="font-display font-semibold text-[18px] text-ink-900 tracking-tight">
      {title}
    </h1>
    {sub && <p className="text-[12px] text-ink-500 mt-0.5">{sub}</p>}
  </div>
  {/* Right: search + bell */}
  <div className="flex items-center gap-1 ml-auto">
    <button className="btn-ghost p-2">
      <Search className="w-4 h-4" />
    </button>
    <button className="btn-ghost p-2 relative">
      <Bell className="w-4 h-4" />
      <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-dot-ongoing" />
    </button>
  </div>
</header>
```

---

## 5. App Shell Layout

```tsx
// app/(app)/layout.tsx
<div className="min-h-screen flex bg-paper">
  <Sidebar /> {/* fixed left, hidden on mobile */}
  <div className="flex-1 min-w-0 flex flex-col">
    <TopBar />
    <main className="flex-1 px-4 sm:px-8 lg:px-10 py-6 sm:py-8 pb-28 md:pb-12">
      <div className="max-w-6xl mx-auto">{children}</div>
    </main>
    <BottomNav /> {/* mobile only */}
  </div>
</div>
```

Sidebar widths: `w-[240px] md:w-[244px]`, `hidden md:flex`, sticky left.

---

## 6. Page Layout Pattern (Dashboard)

```tsx
<div className="space-y-10 animate-fade-up">
  {/* Stats row */}
  <section className="grid grid-cols-2 lg:grid-cols-4 gap-3">
    <StatCard
      icon={Calendar}
      label="TODAY'S HEARINGS"
      value={n}
      sub="In court today"
    />
    <StatCard
      icon={Clock}
      label="NEXT 7 DAYS"
      value={n}
      sub="Upcoming hearings"
    />
    <StatCard
      icon={Briefcase}
      label="ONGOING"
      value={n}
      sub={`${disposed} closed`}
    />
    <StatCard icon={Wallet} label="RECEIVABLES" value="₹0" sub="0 invoices" />
  </section>

  {/* Today & this week */}
  <section>
    <SectionHeader
      title="Today & this week"
      sub="Hearings in the next 7 days, sorted by date."
      right={
        <Link
          href="/watchlist"
          className="text-[13px] font-medium text-ink-700 hover:text-ink-900 inline-flex items-center gap-1"
        >
          All cases <ArrowRight className="w-4 h-4" />
        </Link>
      }
    />
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
      {hearings.map((h) => (
        <HearingCard key={h.cnrNumber} item={h} />
      ))}
    </div>
  </section>

  {/* Recently added */}
  <section>
    <SectionHeader
      title="Recently added"
      right={
        <Link href="/watchlist" className="...">
          View all <ArrowRight />
        </Link>
      }
    />
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
      {recent.map((c) => (
        <CaseCard key={c.cnrNumber} item={c} />
      ))}
    </div>
  </section>
</div>
```

---

## 7. API Types (Firestore Timestamps)

Firestore Timestamps serialize as `{ _seconds: number, _nanoseconds: number }` over JSON.

```typescript
export type FsTs = { _seconds: number; _nanoseconds: number };
export const tsToDate = (ts: FsTs | null | undefined): Date | null =>
  ts ? new Date(ts._seconds * 1000) : null;
export const tsToString = (
  ts: FsTs | null | undefined,
  fmt = "DD MMM YYYY",
): string => {
  const d = tsToDate(ts);
  return d ? dayjs(d).format(fmt) : "—";
};
export const daysFromNow = (ts: FsTs | null | undefined): number | null => {
  const d = tsToDate(ts);
  if (!d) return null;
  return Math.round((d.getTime() - Date.now()) / 86400000);
};
export const fmtRelative = (ts: FsTs | null | undefined): string => {
  const d = daysFromNow(ts);
  if (d === null) return "—";
  if (d === 0) return "TODAY";
  if (d === 1) return "TOMORROW";
  if (d > 0) return `IN ${d} DAYS`;
  return dayjs(tsToDate(ts)!).format("DD MMM YYYY");
};
```

---

## 8. Route Map

```
/                 → redirect to /dashboard (middleware)
/login            → (auth) layout — sign in / sign up
/dashboard        → (app) layout — today's hearings, stat cards, recently added
/watchlist        → (app) all watched cases, search, add case modal
/cases/[cnr]      → (app) case detail, hearing timeline, force sync
/hearings         → (app) week view grouped by date
/profile          → (app) settings, notification log, delete account
```

---

## 9. Sidebar Nav Items (for tarikhdekho-web — only what the API supports)

```typescript
const NAV = [
  { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { label: "Watchlist", href: "/watchlist", icon: Star },
  { label: "Hearings", href: "/hearings", icon: Calendar },
  { label: "Profile", href: "/profile", icon: User },
];
```

Show section label `WORKSPACE` above nav in `.meta-label` style.

---

## 10. Greeting logic (TopBar / Dashboard)

```typescript
const hour = new Date().getHours();
const greeting =
  hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";
// Display: "{greeting}, Counsel"
// Subtitle: "Here's what's on the docket today."
```

---

## 11. Environment Variables (.env.local)

```
NEXT_PUBLIC_FIREBASE_API_KEY=AIzaSyCAg8sE7w2QgSkoiidNJtBe9RzMCgwIXco
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=tarikhdekho.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=tarikhdekho
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=tarikhdekho.firebasestorage.app
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=345298193223
NEXT_PUBLIC_FIREBASE_APP_ID=1:345298193223:web:a9b9caef60b85a2e6a9a62
NEXT_PUBLIC_API_URL=https://tarikhdekho-core.onrender.com
```

---

## 12. Implementation Order

1. Project setup + Tailwind + token wiring + fonts
2. globals.css component layer (copy exact CSS from section 2)
3. Firebase client + AuthProvider + QueryProvider
4. Login page (sign in + sign up toggle)
5. Middleware (route guard)
6. AppShell — Sidebar + TopBar + BottomNav
7. Shared components — StatCard, HearingCard, CaseCard, StatusChip, SectionHeader, Empty
8. Dashboard page
9. Watchlist page + AddCaseModal
10. Case detail page
11. Hearings week page
12. Profile page
13. Final: TypeScript check, mobile responsive, toast wiring
