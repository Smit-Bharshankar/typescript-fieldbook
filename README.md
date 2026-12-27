# Fieldnote

A compact, searchable TypeScript pocket book with a book-index layout, a quick-review chapter, and light and night reading themes.

## Start the site

```sh
npm install
npm run dev
```

Create an optimized production build with:

```sh
npm run build
```

## What is inside

- Fifteen concise lessons: foundations, objects, functions, unions and intersections, narrowing, interfaces and classes, generics, utility types, type-system boundaries, modules and compiler settings, async and browser code, collections, advanced type tools, advanced functions and classes, and ecosystem interoperability.
- A separate quick-review chapter that repeats common ideas with complete examples.
- A collapsible book map with links to all lessons and their covered topics.
- Search across lesson titles, explanations, tags, and code.
- Bookmarks, reading progress, and theme preference stored in the browser.
- Responsive layouts and light and night themes.

Lesson content lives in `src/content.ts`; the React reading interface lives in `src/App.tsx` and `src/App.css`.
