tarikhdekho-web/ (new repo)
├── app/
│ ├── (auth)/login/ → public, centered card
│ └── (app)/ → protected, sidebar shell
│ ├── dashboard/ → today's hearings
│ ├── watchlist/ → all watched cases + add modal
│ ├── cases/[cnr]/ → case detail + hearing timeline
│ ├── hearings/ → week view grouped by date
│ └── profile/ → settings + danger zone
├── components/ui/ → Shadcn primitives
├── lib/firebase.ts → client SDK singleton
├── lib/api.ts → typed fetch wrapper (auto-attaches token)
├── hooks/ → TanStack Query wrappers
├── providers/ → AuthProvider + QueryProvider
├── middleware.ts → cookie-based route guard
└── types/api.ts → frontend mirror of backend types
