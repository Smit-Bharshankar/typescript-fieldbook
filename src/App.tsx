import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { completedTopicGroups, lessons, quickReview } from "./content";
import "./App.css";

type Theme = "light" | "night";
type IconName = "book" | "search" | "sun" | "moon" | "bookmark" | "copy" | "check" | "arrow-left" | "arrow-right" | "spark" | "close";

const QUICK_REVIEW_ID = "quick-review";

const iconPaths: Record<IconName, string> = {
  book: "M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 0 4 21.5v-16ZM4 17a2 2 0 0 1 2-2h14M8 7h8M8 10h6",
  search: "m20 20-4.5-4.5M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 0 1 15 0Z",
  sun: "M12 3v2m0 14v2M5.64 5.64l1.42 1.42m9.88 9.88 1.42 1.42M3 12h2m14 0h2M5.64 18.36l1.42-1.42m9.88-9.88 1.42-1.42M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z",
  moon: "M20.5 14.2A8.5 8.5 0 0 1 9.8 3.5 8.5 8.5 0 1 0 20.5 14.2Z",
  bookmark: "M6 4.75A1.75 1.75 0 0 1 7.75 3h8.5A1.75 1.75 0 0 1 18 4.75V21l-6-3.75L6 21V4.75Z",
  copy: "M8 8V5.75C8 4.78 8.78 4 9.75 4h8.5C19.22 4 20 4.78 20 5.75v10.5c0 .97-.78 1.75-1.75 1.75H16M5.75 8h8.5C15.22 8 16 8.78 16 9.75v10.5c0 .97-.78 1.75-1.75 1.75h-8.5C4.78 22 4 21.22 4 20.25V9.75C4 8.78 4.78 8 5.75 8Z",
  check: "m5 12 4 4L19 6",
  "arrow-left": "m15 18-6-6 6-6M9 12h11",
  "arrow-right": "M4 12h11m-6-6 6 6-6 6",
  spark: "m12 3 1.9 5.8L20 11l-6.1 2.2L12 19l-1.9-5.8L4 11l6.1-2.2L12 3Zm7 12 .8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8L19 15Z",
  close: "m18 6-12 12M6 6l12 12",
};

function Icon({ name, size = 18 }: { name: IconName; size?: number }) {
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.65"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={iconPaths[name]} />
    </svg>
  );
}

function readSavedList(key: string): string[] {
  try {
    const saved = window.localStorage.getItem(key);
    if (saved === null) return [];
    const parsed: unknown = JSON.parse(saved);
    return Array.isArray(parsed) && parsed.every((item) => typeof item === "string")
      ? parsed
      : [];
  } catch {
    return [];
  }
}

function readTheme(): Theme {
  try {
    const savedTheme = window.localStorage.getItem("fieldbook-theme");
    if (savedTheme === "light" || savedTheme === "night") return savedTheme;
  } catch {
    // Use the light paper palette when storage is unavailable.
  }
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "night" : "light";
}

type SyntaxKind = "keyword" | "type" | "function" | "string" | "number" | "comment" | "literal" | "property" | "operator" | "punctuation";
type SyntaxToken = { text: string; kind?: SyntaxKind };

const syntaxKeywords = new Set([
  "const", "let", "var", "function", "return", "if", "else", "switch", "case", "break", "default",
  "class", "extends", "implements", "new", "throw", "try", "catch", "finally", "for", "while", "in", "of",
  "import", "export", "from", "as", "async", "await", "this", "super", "constructor", "public", "private",
  "protected", "static", "readonly", "type", "interface", "keyof", "typeof", "infer", "satisfies", "enum",
]);

const syntaxTypes = new Set([
  "string", "number", "boolean", "unknown", "any", "never", "void", "object", "symbol", "bigint",
]);

const syntaxLiterals = new Set(["true", "false", "null", "undefined"]);

function tokenizeTypeScript(source: string): SyntaxToken[] {
  const tokens: SyntaxToken[] = [];
  let index = 0;
  let previousSignificant = "";
  let expectedName: "function" | "type" | null = null;

  function push(text: string, kind?: SyntaxKind): void {
    tokens.push(kind === undefined ? { text } : { text, kind });
    if (text.trim().length > 0) previousSignificant = text;
  }

  while (index < source.length) {
    const remaining = source.slice(index);
    const whitespace = remaining.match(/^\s+/)?.[0];
    if (whitespace !== undefined) {
      push(whitespace);
      index += whitespace.length;
      continue;
    }

    if (remaining.startsWith("//")) {
      const end = remaining.indexOf("\n");
      const comment = end === -1 ? remaining : remaining.slice(0, end);
      push(comment, "comment");
      index += comment.length;
      continue;
    }

    if (remaining.startsWith("/*")) {
      const closingIndex = remaining.indexOf("*/", 2);
      const length = closingIndex === -1 ? remaining.length : closingIndex + 2;
      push(remaining.slice(0, length), "comment");
      index += length;
      continue;
    }

    const firstCharacter = source[index];
    if (firstCharacter === '"' || firstCharacter === "'" || firstCharacter === "`") {
      let endIndex = index + 1;
      while (endIndex < source.length) {
        if (source[endIndex] === "\\") {
          endIndex += 2;
          continue;
        }
        if (source[endIndex] === firstCharacter) {
          endIndex += 1;
          break;
        }
        endIndex += 1;
      }
      const stringValue = source.slice(index, endIndex);
      push(stringValue, "string");
      index = endIndex;
      continue;
    }

    const number = remaining.match(/^(?:0[xX][\da-fA-F]+|\d+(?:\.\d+)?(?:[eE][+-]?\d+)?n?)/)?.[0];
    if (number !== undefined) {
      push(number, "number");
      index += number.length;
      continue;
    }

    const identifier = remaining.match(/^[A-Za-z_$][\w$]*/)?.[0];
    if (identifier !== undefined) {
      let kind: SyntaxKind | undefined;
      if (syntaxKeywords.has(identifier)) {
        kind = "keyword";
        if (identifier === "function") expectedName = "function";
        else if (identifier === "type" || identifier === "interface" || identifier === "class") expectedName = "type";
        else if (identifier !== "async" && identifier !== "export" && identifier !== "default") expectedName = null;
      } else if (syntaxTypes.has(identifier)) {
        kind = "type";
      } else if (syntaxLiterals.has(identifier)) {
        kind = "literal";
      } else if (expectedName === "function") {
        kind = "function";
        expectedName = null;
      } else if (expectedName === "type") {
        kind = "type";
        expectedName = null;
      } else if (previousSignificant === ".") {
        kind = "property";
      } else {
        const afterIdentifier = remaining.slice(identifier.length).match(/^\s*/)?.[0].length ?? 0;
        if (remaining[identifier.length + afterIdentifier] === "(") kind = "function";
      }
      push(identifier, kind);
      index += identifier.length;
      continue;
    }

    const operator = remaining.match(/^(?:===|!==|=>|==|!=|<=|>=|&&|\|\||\?\?|\?\.|\.\.\.|[=+*/%<>!&|?:-])/ )?.[0];
    if (operator !== undefined) {
      push(operator, "operator");
      index += operator.length;
      continue;
    }

    const punctuation = source[index];
    push(punctuation, "punctuation");
    index += 1;
  }

  return tokens;
}

function HighlightedCode({ code }: { code: string }): ReactNode[] {
  return tokenizeTypeScript(code).map((token, index) => {
    if (token.kind === undefined) return token.text;
    return <span className={`syntax-${token.kind}`} key={`${index}-${token.text}`}>{token.text}</span>;
  });
}

function CodeBlock({ code, label }: { code: string; label: string }) {
  const [copied, setCopied] = useState(false);

  async function copyCode(): Promise<void> {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div className="code-card">
      <div className="code-card-topline">
        <span className="code-language"><span className="language-dot" /> TypeScript</span>
        <button className="copy-button" type="button" onClick={copyCode} aria-label={`Copy ${label} example`}>
          <Icon name={copied ? "check" : "copy"} size={14} />
          <span>{copied ? "Copied" : "Copy"}</span>
        </button>
      </div>
      <pre aria-label={`${label} TypeScript example`}><code>{HighlightedCode({ code })}</code></pre>
    </div>
  );
}

function App() {
  const [activeId, setActiveId] = useState(QUICK_REVIEW_ID);
  const [theme, setTheme] = useState<Theme>(readTheme);
  const [query, setQuery] = useState("");
  const [bookmarks, setBookmarks] = useState<Set<string>>(() => new Set(readSavedList("fieldbook-bookmarks")));
  const [readIds, setReadIds] = useState<Set<string>>(() => new Set(readSavedList("fieldbook-read")));
  const [showSearchResults, setShowSearchResults] = useState(false);
  const searchRef = useRef<HTMLInputElement>(null);
  const bookMapRef = useRef<HTMLDetailsElement>(null);

  const currentLesson = lessons.find((lesson) => lesson.id === activeId);
  const isQuickReview = activeId === QUICK_REVIEW_ID;
  const activeNumber = currentLesson?.number ?? "00";
  const currentIndex = currentLesson ? lessons.findIndex((lesson) => lesson.id === currentLesson.id) : -1;
  const previousLesson = currentIndex > 0 ? lessons[currentIndex - 1] : undefined;
  const nextLesson = currentIndex >= 0 && currentIndex < lessons.length - 1 ? lessons[currentIndex + 1] : undefined;

  const results = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    if (!normalized) return [];

    const entries = lessons.filter((lesson) => {
      const searchableText = [
        lesson.title,
        lesson.deck,
        lesson.description,
        lesson.chapter,
        ...lesson.tags,
        ...lesson.sections.flatMap((section) => [section.title, ...section.paragraphs]),
        ...lesson.sections.map((section) => section.code ?? ""),
      ].join(" ").toLowerCase();
      return searchableText.includes(normalized);
    });
    return entries;
  }, [query]);

  const normalizedQuery = query.trim().toLowerCase();
  const quickReviewMatches = ["quick", "review", "recall", "common concepts"].some(
    (term) => term.includes(normalizedQuery) || normalizedQuery.includes(term),
  );

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try {
      window.localStorage.setItem("fieldbook-theme", theme);
    } catch {
      // The visual theme still works for this session without storage.
    }
  }, [theme]);

  useEffect(() => {
    try {
      window.localStorage.setItem("fieldbook-bookmarks", JSON.stringify([...bookmarks]));
    } catch {
      // Bookmarks remain available until the page is refreshed.
    }
  }, [bookmarks]);

  useEffect(() => {
    try {
      window.localStorage.setItem("fieldbook-read", JSON.stringify([...readIds]));
    } catch {
      // Reading progress remains available until the page is refreshed.
    }
  }, [readIds]);

  useEffect(() => {
    function handleShortcut(event: KeyboardEvent): void {
      const target = event.target;
      const isTyping = target instanceof HTMLElement && (target.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName));
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        searchRef.current?.focus();
      } else if (event.key === "/" && !isTyping) {
        event.preventDefault();
        searchRef.current?.focus();
      } else if (event.key === "Escape") {
        setShowSearchResults(false);
        searchRef.current?.blur();
      }
    }

    window.addEventListener("keydown", handleShortcut);
    return () => window.removeEventListener("keydown", handleShortcut);
  }, []);

  function openEntry(id: string): void {
    setActiveId(id);
    setQuery("");
    setShowSearchResults(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function openBookMap(): void {
    const bookMap = bookMapRef.current;
    if (bookMap === null) return;
    bookMap.open = true;
    bookMap.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function toggleBookmark(id: string): void {
    setBookmarks((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function toggleRead(id: string): void {
    setReadIds((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  const matchingBookmarks = lessons.filter((lesson) => bookmarks.has(lesson.id));

  return (
    <div className="fieldbook-app">
      <header className="masthead">
        <a className="brand-lockup" href="#top" onClick={(event) => { event.preventDefault(); openEntry(QUICK_REVIEW_ID); }} aria-label="Fieldnote home">
          <span className="brand-emblem"><Icon name="book" size={21} /></span>
          <span className="brand-words">
            <span className="brand-name">Fieldnote</span>
            <span className="brand-subtitle">A TypeScript pocket book</span>
          </span>
        </a>

        <div className="masthead-center"><span className="masthead-rule" />A living book for learning by doing<span className="masthead-rule" /></div>

        <div className="masthead-actions">
          <label className="search-box">
            <Icon name="search" size={17} />
            <input
              ref={searchRef}
              type="search"
              value={query}
              placeholder="Search the book"
              aria-label="Search the book"
              onFocus={() => setShowSearchResults(true)}
              onChange={(event) => { setQuery(event.target.value); setShowSearchResults(true); }}
            />
            <kbd>Ctrl K</kbd>
          </label>
          <button
            className="theme-toggle"
            type="button"
            aria-label={theme === "light" ? "Switch to night mode" : "Switch to light mode"}
            onClick={() => setTheme(theme === "light" ? "night" : "light")}
          >
            <Icon name={theme === "light" ? "moon" : "sun"} size={18} />
          </button>
        </div>

        {showSearchResults && query.trim() && (
          <div className="search-results" role="region" aria-label="Search results">
            <div className="search-results-head"><span>Index matches</span><button type="button" onClick={() => { setQuery(""); setShowSearchResults(false); }} aria-label="Close search results"><Icon name="close" size={16} /></button></div>
            {quickReviewMatches && (
              <button className="search-result" type="button" onClick={() => openEntry(QUICK_REVIEW_ID)}>
                <span className="search-result-number"><Icon name="spark" size={14} /></span>
                <span><strong>Quick review</strong><small>Common ideas, at a glance</small></span>
                <Icon name="arrow-right" size={16} />
              </button>
            )}
            {results.length > 0 ? results.map((lesson) => (
              <button className="search-result" type="button" key={lesson.id} onClick={() => openEntry(lesson.id)}>
                <span className="search-result-number">{lesson.number}</span>
                <span><strong>{lesson.title}</strong><small>{lesson.chapter} · {lesson.deck}</small></span>
                <Icon name="arrow-right" size={16} />
              </button>
            )) : !quickReviewMatches && <p className="no-results">No entries found. Try a topic such as “union” or “generic”.</p>}
            <div className="search-hint"><kbd>Esc</kbd> to close · Search titles, concepts, and explanations</div>
          </div>
        )}
      </header>

      <div className="book-frame" id="top">
        <aside className="index-rail" aria-label="Book index">
          <div className="rail-topline"><span>THE WORKING EDITION</span><span className="edition-number">№ 01</span></div>
          <div className="rail-title-block">
            <p className="eyebrow">A small book for a large language</p>
            <h1>TypeScript<br /><em>Fieldnote</em></h1>
            <p className="rail-description">Keep the useful ideas close. Find the right page when you need it.</p>
          </div>

          <div className="rail-divider"><span>CONTENTS</span><span className="divider-line" /></div>
          <nav className="chapter-list" aria-label="Chapters">
            <button className={`chapter-link quick-link ${isQuickReview ? "is-active" : ""}`} type="button" onClick={() => openEntry(QUICK_REVIEW_ID)}>
              <span className="chapter-number"><Icon name="spark" size={15} /></span>
              <span className="chapter-name"><strong>Quick review</strong><small>Common ideas, at a glance</small></span>
              <span className="chapter-arrow">↗</span>
            </button>
            <div className="nav-section-label">THE NOTES</div>
            {lessons.map((lesson) => (
              <button className={`chapter-link ${activeId === lesson.id ? "is-active" : ""}`} type="button" key={lesson.id} onClick={() => openEntry(lesson.id)}>
                <span className="chapter-number">{lesson.number}</span>
                <span className="chapter-name"><strong>{lesson.chapter}</strong><small>{lesson.title}</small></span>
                {readIds.has(lesson.id) && <span className="read-mark" aria-label="Read"><Icon name="check" size={12} /></span>}
              </button>
            ))}
          </nav>

          <div className="rail-bottom">
            <div className="reading-progress">
              <div className="progress-heading"><span>YOUR READING</span><span>{readIds.size} / {lessons.length}</span></div>
              <div className="progress-track"><span style={{ width: `${Math.min(100, (readIds.size / lessons.length) * 100)}%` }} /></div>
              <p>One page at a time.</p>
            </div>
            <div className="rail-colophon"><span className="colophon-mark">✳</span><span>Made for remembering<br />as much as learning.</span></div>
          </div>
        </aside>

        <main className="reading-room">
          <div className="room-topline">
            <div className="breadcrumb"><span>FIELDNOTE</span><span className="breadcrumb-slash">/</span><span>{isQuickReview ? "QUICK REVIEW" : currentLesson?.chapter.toUpperCase()}</span></div>
            <div className="room-tools">
              <span className="book-status"><span className="status-dot" /> WORKING EDITION</span>
              {activeId !== QUICK_REVIEW_ID && (
                <button className={`bookmark-button ${bookmarks.has(activeId) ? "is-bookmarked" : ""}`} type="button" onClick={() => toggleBookmark(activeId)} aria-label={bookmarks.has(activeId) ? "Remove bookmark" : "Bookmark this page"}>
                  <Icon name="bookmark" size={17} /><span>{bookmarks.has(activeId) ? "Saved" : "Save page"}</span>
                </button>
              )}
            </div>
          </div>

          <div className="page-grid">
            <article className="book-page">
              {isQuickReview ? (
                <>
                  <div className="page-kicker"><span className="kicker-index">A / 00</span><span className="kicker-line" /><span>THE POCKET INDEX</span></div>
                  <header className="article-heading review-heading">
                    <p className="article-overline">For the moment you know the idea, but not the name</p>
                    <h2>Quick<br /><em>review.</em></h2>
                    <p className="article-deck">A short walk through the TypeScript moves you reach for most. Each example is complete, so you can read it, copy it, and try it.</p>
                  <div className="article-meta"><span><Icon name="book" size={14} /> 7 pocket reminders</span><span className="meta-separator">·</span><span>About 3 minutes</span></div>
                  <button className="book-map-link" type="button" onClick={openBookMap}>See what’s in the book <span aria-hidden="true">↘</span></button>
                  </header>
                  <div className="review-intro"><span className="intro-ornament">✳</span><p>This chapter repeats the most useful ideas on purpose. The full notes explain the details; these pages help you spot what to look up.</p></div>
                  <div className="review-list">
                    {quickReview.map((card, index) => (
                      <section className="review-card" key={card.label}>
                        <div className="review-card-heading"><span className="review-label">{card.label}</span><span className="review-card-index">{String(index + 1).padStart(2, "0")}</span></div>
                        <h3>{card.title}</h3>
                        <p>{card.reminder}</p>
                        <CodeBlock code={card.code} label={card.title} />
                        <button className="read-more-link" type="button" onClick={() => openEntry(card.lessonId)}>Read the full note <Icon name="arrow-right" size={15} /></button>
                      </section>
                    ))}
                  </div>
                  <details className="book-map" id="book-map" ref={bookMapRef}>
                    <summary className="book-map-summary">
                      <span className="book-map-symbol"><Icon name="book" size={17} /></span>
                      <span className="book-map-summary-copy">
                        <span className="on-deck-mark">THE BOOK MAP · EDITION 01</span>
                        <strong>What’s here, and what comes next.</strong>
                        <small>{lessons.length} notes in this edition · {completedTopicGroups.length} roadmap groups covered</small>
                      </span>
                      <span className="book-map-open-label">Open index <span className="book-map-chevron">⌄</span></span>
                    </summary>
                    <div className="book-map-content">
                    <div className="book-map-heading">
                      <div className="on-deck-mark">A SHORT CONTENTS PAGE</div>
                      <h3 id="book-map-title">A compact map of the language.</h3>
                      <p>The original roadmap is now covered. The notes stay compact, with a full explanation close by when you need one.</p>
                    </div>
                    <div className="roadmap-grid">
                      <section className="roadmap-column roadmap-current" aria-labelledby="current-topics-title">
                        <div className="roadmap-label" id="current-topics-title"><span className="roadmap-dot is-current" /> IN THIS EDITION <span>{lessons.length} NOTES</span></div>
                        <div className="covered-list">
                          {lessons.map((lesson) => (
                            <button className="covered-item" type="button" key={lesson.id} onClick={() => openEntry(lesson.id)}>
                              <span className="covered-number">{lesson.number}</span>
                              <span className="covered-copy"><strong>{lesson.deck}</strong><small>{lesson.tags.join(" · ")}</small></span>
                              <Icon name="arrow-right" size={14} />
                            </button>
                          ))}
                        </div>
                      </section>
                      <section className="roadmap-column roadmap-covered" aria-labelledby="covered-roadmap-title">
                        <div className="roadmap-label" id="covered-roadmap-title"><span className="roadmap-dot is-current" /> ROADMAP TOPICS COVERED <span>{completedTopicGroups.length} GROUPS</span></div>
                        {completedTopicGroups.map((group) => (
                          <div className="planned-group" key={group.title}>
                            <h4>{group.title}</h4>
                            <ul>{group.topics.map((topic) => <li key={topic}>{topic}</li>)}</ul>
                          </div>
                        ))}
                      </section>
                    </div>
                    </div>
                  </details>
                  <div className="article-endnote"><span>✳</span><p>A personal book is allowed to be a work in progress.</p><span>✳</span></div>
                </>
              ) : currentLesson ? (
                <>
                  <div className="page-kicker"><span className="kicker-index">A / {currentLesson.number}</span><span className="kicker-line" /><span>{currentLesson.chapter.toUpperCase()}</span></div>
                  <header className="article-heading">
                    <p className="article-overline">{currentLesson.deck}</p>
                    <h2>{currentLesson.title}</h2>
                    <p className="article-deck">{currentLesson.description}</p>
                    <div className="article-meta"><span><Icon name="book" size={14} /> {currentLesson.minutes} minute read</span><span className="meta-separator">·</span><span>{currentLesson.sections.length} short sections</span></div>
                  </header>
                  <div className="tag-row" aria-label="Topics in this note">{currentLesson.tags.slice(0, 5).map((tag) => <span className="topic-tag" key={tag}>{tag}</span>)}</div>
                  <div className="lesson-sections">
                    {currentLesson.sections.map((section, index) => (
                      <section className="lesson-section" id={`section-${index + 1}`} key={section.title}>
                        <div className="section-number">{String(index + 1).padStart(2, "0")}</div>
                        <div className="section-body">
                          <h3>{section.title}</h3>
                          {section.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
                          {section.code && <CodeBlock code={section.code} label={section.title} />}
                          {section.note && <aside className="margin-note"><span className="note-star">✳</span><p>{section.note}</p></aside>}
                        </div>
                      </section>
                    ))}
                  </div>
                  <div className="lesson-footer-note"><span className="footer-rule" /><span>Filed under {currentLesson.chapter.toLowerCase()}</span><span className="footer-rule" /></div>
                  <div className="page-navigation">
                    {previousLesson ? <button type="button" className="page-nav-button previous" onClick={() => openEntry(previousLesson.id)}><span><Icon name="arrow-left" size={16} /> Previous note</span><strong>{previousLesson.title}</strong></button> : <button type="button" className="page-nav-button previous" onClick={() => openEntry(QUICK_REVIEW_ID)}><span><Icon name="arrow-left" size={16} /> Back to</span><strong>Quick review</strong></button>}
                    {nextLesson && <button type="button" className="page-nav-button next" onClick={() => openEntry(nextLesson.id)}><span>Next note <Icon name="arrow-right" size={16} /></span><strong>{nextLesson.title}</strong></button>}
                  </div>
                  <button
                    className={`finish-reading ${readIds.has(currentLesson.id) ? "is-done" : ""}`}
                    type="button"
                    aria-pressed={readIds.has(currentLesson.id)}
                    onClick={() => toggleRead(currentLesson.id)}
                  >
                    <Icon name="check" size={16} />
                    {readIds.has(currentLesson.id) ? "Mark this page as unread" : "Mark this page as read"}
                  </button>
                </>
              ) : null}
              <div className="page-folio"><span>FIELDNOTE · TYPESCRIPT</span><span>{isQuickReview ? "00" : activeNumber}</span></div>
            </article>

            <aside className="margin-rail" aria-label="Page details">
              <div className="margin-block index-card">
                <div className="margin-heading"><span>IN THIS BOOK</span><span className="tiny-star">✳</span></div>
                <p className="margin-big-number">{String(lessons.length).padStart(2, "0")}</p>
                <p className="margin-caption">notes, growing<br />one idea at a time</p>
                <div className="margin-mini-rule" />
                <div className="bookmarks-summary"><Icon name="bookmark" size={15} /><span>{matchingBookmarks.length} saved {matchingBookmarks.length === 1 ? "page" : "pages"}</span></div>
                {matchingBookmarks.length > 0 && <div className="saved-pages">{matchingBookmarks.slice(0, 3).map((lesson) => <button type="button" key={lesson.id} onClick={() => openEntry(lesson.id)}>{lesson.number} <span>{lesson.title}</span></button>)}</div>}
              </div>
              {!isQuickReview && currentLesson && (
                <div className="margin-block page-outline">
                  <div className="margin-heading"><span>ON THIS PAGE</span></div>
                  <ol>{currentLesson.sections.map((section, index) => <li key={section.title}><a href={`#section-${index + 1}`}><span>{String(index + 1).padStart(2, "0")}</span>{section.title}</a></li>)}</ol>
                </div>
              )}
              <div className="margin-quote">
                <span className="quote-mark">“</span>
                <p>Types are a way to make useful assumptions visible.</p>
                <span className="quote-credit">A FIELDNOTE TO SELF</span>
              </div>
              <div className="margin-stamp"><span className="stamp-ring">T<br /><i>S</i></span><span>STUDIED<br />IN PRACTICE</span></div>
            </aside>
          </div>
        </main>
      </div>
      <footer className="site-footer"><span>FIELDNOTE · A PERSONAL REFERENCE BOOK</span><span>Keep a page. Keep going.</span><span>EDITION 01 · 2026</span></footer>
    </div>
  );
}

export default App;
