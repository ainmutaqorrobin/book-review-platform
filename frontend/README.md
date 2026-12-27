# Book Review Platform — Frontend

The frontend client for the Book Review Platform. Built with Next.js (App Router) + React + TypeScript, this UI connects to the backend API and provides a rich user experience, including debounced search, form validation, toast notifications, custom hooks, and modern UI components.

---

## 🔍 Route Overview (Next.js App Router)

Based on your folder structure (`/frontend/src/app/`), the main routes include:

- `/` — Home, with top rated and recently added books
- `/books` — Browse, search (`q`), sort (`sort`) and filter to your own books (`scope=mine`)
- `/books/[id]` — Book detail page
- `/books/[id]/review` — Submit review page
- `/create-book` — Create a book page
- Additional UI components and utility routes/hooks are in `/components/`, `/hooks/`, `/utils/`, and `/lib/`

---

## 🧠 Key Features

- ✅ **Debounced Search**: One search box in the header. It filters live on `/books` after a 300ms pause and opens `/books` from any other page.
- ✅ **Form Validation**: Built with React Hook Form + custom UI components (Shadcn UI) so that forms (e.g., review submission, book creation) enforce correct input.
- ✅ **Toast Notifications**: Instant feedback to the user (success, error, loading) using a toast library integrated into Next.js App Router.
- ✅ **Custom Hooks**: Encapsulate logic like fetching books, managing search state, or refreshing data so your components stay clean.
- ✅ **Loading Skeletons & Icons**: While fetching data (books, book details, reviews) a skeleton or loading spinner is shown to keep UI responsive and visually smooth.
- ✅ **Pretty Layout / UI**: Tailwind CSS + Shadcn UI ensures consistent styling, responsive design, and modern look & feel.
- ✅ **App Router**: Utilizes Next.js App Router architecture for nested layouts, server and client components, and route-based data fetching.

---

## 🎨 Design System

- **Tokens**: All colours, radii and shadows live in `src/app/globals.css`, with light and dark values. Use the token classes (`bg-card`, `text-muted-foreground`) instead of fixed colours so both themes keep working.
- **Colour roles**: Green marks actions. Marigold (`rating`) is only for ratings, and always has a number beside it because it is too light to read alone.
- **Type**: Literata (`font-serif`) for book titles and headings, Instrument Sans for everything else. `next/font` downloads both at build time, so builds need internet access.
- **Sizes**: Main controls are at least 44px high. Set this in `components/ui/`, not on individual pages.
- **Covers**: `BookCover` shows a generated cover when an image is missing or fails to load.
