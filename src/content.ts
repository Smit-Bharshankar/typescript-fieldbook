export type LessonSection = {
  title: string;
  paragraphs: string[];
  code?: string;
  note?: string;
};

export type Lesson = {
  id: string;
  number: string;
  chapter: string;
  title: string;
  deck: string;
  description: string;
  tags: string[];
  minutes: number;
  sections: LessonSection[];
};

export const lessons: Lesson[] = [
  {
    id: "inference",
    number: "01",
    chapter: "Foundations",
    title: "Let TypeScript do the obvious work",
    deck: "Inference, annotations, and everyday values",
    description:
      "Start with the types TypeScript can already see, then add annotations where they make a boundary clearer.",
    tags: ["inference", "annotation", "primitives", "arrays", "tuples", "literal types"],
    minutes: 4,
    sections: [
      {
        title: "Inference is the default",
        paragraphs: [
          "TypeScript reads the value you assign and infers a useful type. A string stays a string, a number stays a number, and an array gets an element type.",
          "Use an annotation when it explains an API, when a value starts without an initial value, or when you need a wider set of allowed values. Avoid repeating a type that is already clear from the initializer.",
        ],
        code: `const courseName = "TypeScript Fieldbook";
const lessonCount = 12;
const lessonTitles = ["Objects", "Functions", "Generics"];

let selectedLesson: string;
selectedLesson = "Objects";

type Theme = "light" | "night";
const startingTheme: Theme = "light";`,
        note: "A const with a primitive initializer often gets a literal type. A let usually gets a wider type because its value can change.",
      },
      {
        title: "Small types that show up everywhere",
        paragraphs: [
          "Use arrays for a list of values of one kind. Use a tuple when each position has a particular meaning. Literal unions are a lightweight way to name a short set of valid choices.",
        ],
        code: `const scores: number[] = [8, 10, 9];
const coordinates: [number, number] = [12, 24];

type Direction = "north" | "south" | "east" | "west";
const direction: Direction = "east";

console.log(scores.length);
console.log(coordinates[0], coordinates[1]);
console.log(direction);`,
      },
    ],
  },
  {
    id: "objects",
    number: "02",
    chapter: "Modeling data",
    title: "Give objects a useful shape",
    deck: "Properties, optional values, and readonly data",
    description:
      "Describe the fields your code relies on. A good object type is a small, readable contract between parts of a program.",
    tags: ["object", "optional", "readonly", "type alias", "structural typing"],
    minutes: 5,
    sections: [
      {
        title: "Required and optional properties",
        paragraphs: [
          "A question mark makes a property optional. When reading it, account for the possibility that it is undefined. `readonly` prevents reassignment through that typed reference; it does not deeply freeze nested values at runtime.",
        ],
        code: `type Reader = {
  readonly id: number;
  name: string;
  email?: string;
};

const reader: Reader = {
  id: 7,
  name: "Mira",
};

function describeReader(person: Reader): string {
  if (person.email === undefined) {
    return person.name;
  }

  return person.name + " <" + person.email + ">";
}

console.log(describeReader(reader));`,
        note: "For nested data, define the nested shape too. A broad `object` type says very little about which properties are safe to read.",
      },
      {
        title: "TypeScript checks the shape",
        paragraphs: [
          "Object compatibility is structural: a value works when it has the required members with compatible types. A fresh object literal also gets an extra-property check, which helps catch misspelled keys.",
        ],
        code: `type ShelfLabel = {
  title: string;
  topicCount: number;
};

const shelfData = {
  title: "Everyday types",
  topicCount: 6,
  color: "sage",
};

const shelf: ShelfLabel = shelfData;
console.log(shelf.title, shelf.topicCount);`,
      },
    ],
  },
  {
    id: "functions",
    number: "03",
    chapter: "Building blocks",
    title: "Make function contracts clear",
    deck: "Parameters, return values, and callbacks",
    description:
      "Function types make the inputs and outputs of a piece of behavior visible where it is defined and used.",
    tags: ["functions", "parameters", "return type", "void", "callback"],
    minutes: 5,
    sections: [
      {
        title: "Type the boundary",
        paragraphs: [
          "Parameter types are important because callers provide those values. TypeScript can usually infer a return type from the function body, but an explicit return type is useful when it documents a public contract or catches an accidental return value.",
        ],
        code: `function makeGreeting(name: string): string {
  return "Hello, " + name + ".";
}

function writeGreeting(name: string): void {
  console.log(makeGreeting(name));
}

writeGreeting("Mira");`,
        note: "`void` describes a function whose return value is not meant to be used. It does not mean the function does nothing.",
      },
      {
        title: "Optional, default, and rest parameters",
        paragraphs: [
          "An optional parameter may be omitted. A default parameter uses its default when the caller leaves it out. A rest parameter gathers remaining arguments into an array.",
        ],
        code: `function formatNames(
  firstName: string,
  greeting: string = "Welcome",
  ...additionalNames: string[]
): string {
  const names = [firstName, ...additionalNames];
  return greeting + ": " + names.join(", ");
}

console.log(formatNames("Ari"));
console.log(formatNames("Ari", "Good morning", "Bo", "Chen"));`,
      },
      {
        title: "Callbacks are function values too",
        paragraphs: [
          "A callback type describes a function another function can call. Naming the type makes a repeated callback shape easier to read.",
        ],
        code: `type LessonFormatter = (title: string, lessonNumber: number) => string;

function formatLesson(
  title: string,
  lessonNumber: number,
  formatter: LessonFormatter,
): string {
  return formatter(title, lessonNumber);
}

const numberedTitle: LessonFormatter = (title, lessonNumber) => {
  return lessonNumber + ". " + title;
};

console.log(formatLesson("Functions", 3, numberedTitle));`,
      },
    ],
  },
  {
    id: "unions",
    number: "04",
    chapter: "Combining types",
    title: "Let a value have a few valid forms",
    deck: "Union and intersection types",
    description:
      "Unions model alternatives. Intersections combine requirements. Knowing which relationship you mean keeps object types honest.",
    tags: ["union", "intersection", "pipe", "ampersand", "composition"],
    minutes: 5,
    sections: [
      {
        title: "Union means one of these",
        paragraphs: [
          "A union type lists the valid alternatives with `|`. A value only needs to match one member. Until you narrow it, you can only use operations that are safe for every member.",
        ],
        code: `type RecordId = string | number;

function formatRecordId(id: RecordId): string {
  if (typeof id === "string") {
    return "record-" + id.toUpperCase();
  }

  return "record-" + id.toFixed(0);
}

console.log(formatRecordId("a17"));
console.log(formatRecordId(17));`,
      },
      {
        title: "Intersection means all of these",
        paragraphs: [
          "An intersection type combines requirements with `&`. A value must satisfy every part. This is handy for composing object capabilities from small named pieces.",
        ],
        code: `type HasTitle = {
  title: string;
};

type HasPageCount = {
  pageCount: number;
};

type BookRecord = HasTitle & HasPageCount;

const fieldbook: BookRecord = {
  title: "TypeScript Fieldbook",
  pageCount: 84,
};

console.log(fieldbook.title + " has " + fieldbook.pageCount + " pages.");`,
        note: "If two intersected types require the same property to be incompatible types, the combined type may have no possible value.",
      },
      {
        title: "Choose the relationship deliberately",
        paragraphs: [
          "Use a union when the value can be one variant or another. Use an intersection when one value needs to carry all of several sets of properties.",
        ],
        code: `type Ebook = {
  format: "ebook";
  downloadUrl: string;
};

type PrintedBook = {
  format: "print";
  shelf: string;
};

type BookEdition = Ebook | PrintedBook;

function describeEdition(edition: BookEdition): string {
  if (edition.format === "ebook") {
    return "Download at " + edition.downloadUrl;
  }

  return "Find it on shelf " + edition.shelf;
}

console.log(describeEdition({ format: "print", shelf: "A3" }));`,
      },
    ],
  },
  {
    id: "narrowing",
    number: "05",
    chapter: "Combining types",
    title: "Prove which type you have",
    deck: "Narrowing and type guards",
    description:
      "A check in your code can give TypeScript enough evidence to safely use a more specific type.",
    tags: ["narrowing", "type guard", "typeof", "in", "discriminated union", "never"],
    minutes: 6,
    sections: [
      {
        title: "Built-in checks narrow unions",
        paragraphs: [
          "`typeof`, equality checks, and the `in` operator narrow values based on facts that JavaScript can check at runtime. Put the check before the operation that needs the more specific type.",
        ],
        code: `type Contact =
  | { kind: "email"; address: string }
  | { kind: "phone"; number: string };

function describeContact(contact: Contact): string {
  if (contact.kind === "email") {
    return "Email " + contact.address;
  }

  return "Phone " + contact.number;
}

console.log(describeContact({ kind: "email", address: "reader@example.com" }));`,
        note: "A shared literal field such as `kind` is called a discriminant. It makes variants easy to narrow and keeps related fields together.",
      },
      {
        title: "Write a reusable type guard",
        paragraphs: [
          "A user-defined type guard returns a boolean and declares what a true result proves with the `value is SomeType` return annotation.",
        ],
        code: `function isString(value: unknown): value is string {
  return typeof value === "string";
}

function uppercaseIfString(value: unknown): string {
  if (isString(value)) {
    return value.toUpperCase();
  }

  return "The value is not text.";
}

console.log(uppercaseIfString("field notes"));
console.log(uppercaseIfString(42));`,
      },
      {
        title: "Make missing cases visible",
        paragraphs: [
          "When a switch handles every member of a union, the remaining value should be `never`. A helper that accepts `never` turns an omitted case into a compiler error when the union later grows.",
        ],
        code: `type LoadState =
  | { status: "loading" }
  | { status: "ready"; title: string }
  | { status: "failed"; message: string };

function assertNever(value: never): never {
  throw new Error("Unhandled state: " + String(value));
}

function stateLabel(state: LoadState): string {
  switch (state.status) {
    case "loading":
      return "Loading";
    case "ready":
      return "Ready: " + state.title;
    case "failed":
      return "Failed: " + state.message;
    default:
      return assertNever(state);
  }
}

console.log(stateLabel({ status: "ready", title: "Chapter one" }));`,
      },
    ],
  },
  {
    id: "interfaces-classes",
    number: "06",
    chapter: "Modeling data",
    title: "Name the shape and the contract",
    deck: "Type aliases, interfaces, and classes",
    description:
      "Use object types to model data and interfaces to describe contracts. A class can provide those members when you need runtime behavior and state.",
    tags: ["interface", "type alias", "class", "implements", "object"],
    minutes: 6,
    sections: [
      {
        title: "Aliases and interfaces both describe shapes",
        paragraphs: [
          "For plain object shapes, either a type alias or an interface works. Interfaces can be extended and reopened through declaration merging; aliases can express unions, intersections, and other type expressions.",
        ],
        code: `type EntryMetadata = {
  readonly id: number;
  title: string;
};

interface Searchable {
  matches(query: string): boolean;
}

interface CatalogEntry extends EntryMetadata, Searchable {
  section: string;
}

const entry: CatalogEntry = {
  id: 4,
  title: "Narrowing",
  section: "Combining types",
  matches(query: string): boolean {
    return this.title.toLowerCase().includes(query.toLowerCase());
  },
};

console.log(entry.matches("narrow"));`,
      },
      {
        title: "A class implements a contract",
        paragraphs: [
          "`implements` asks the compiler to check that a class has the required members. It does not create those members. The class still supplies the properties and methods itself.",
        ],
        code: `interface Bookmarkable {
  readonly id: string;
  save(): string;
}

class Bookmark implements Bookmarkable {
  constructor(
    public readonly id: string,
    public title: string,
  ) {}

  save(): string {
    return this.id + ":" + this.title;
  }
}

const savedBookmark = new Bookmark("narrowing", "Prove which type you have");
console.log(savedBookmark.save());`,
        note: "Reach for a class when you need an instance with behavior or lifecycle. Use a type or interface when you only need to describe data.",
      },
    ],
  },
  {
    id: "generics",
    number: "07",
    chapter: "Reusable types",
    title: "Keep the relationship between types",
    deck: "Generics, constraints, and reusable functions",
    description:
      "Generics let one implementation work with many types while preserving the connection between its inputs and outputs.",
    tags: ["generic", "type parameter", "constraint", "keyof", "reusable"],
    minutes: 6,
    sections: [
      {
        title: "A type parameter preserves information",
        paragraphs: [
          "A generic type parameter stands for a type chosen by the caller. Unlike `any`, it keeps the chosen type connected across the function boundary.",
        ],
        code: `function keepValue<Value>(value: Value): Value {
  return value;
}

const savedCount = keepValue(12);
const savedTitle = keepValue("Generics");

console.log(savedCount.toFixed(0));
console.log(savedTitle.toUpperCase());`,
      },
      {
        title: "Constrain only what you need",
        paragraphs: [
          "A constraint makes a generic requirement explicit. Here the function accepts any value with a numeric `length`, without requiring it to be a string or an array specifically.",
        ],
        code: `type HasLength = {
  length: number;
};

function describeLength<Value extends HasLength>(value: Value): string {
  return "Length: " + value.length;
}

console.log(describeLength("chapter"));
console.log(describeLength(["objects", "functions"]));`,
        note: "If a generic does not need to vary with the caller's type, a regular type is simpler.",
      },
      {
        title: "Connect a key to its object",
        paragraphs: [
          "`keyof` creates a union of property names. Combining it with a generic lets a function accept only keys that exist on the supplied object and return the matching property type.",
        ],
        code: `function readProperty<ObjectType, Key extends keyof ObjectType>(
  object: ObjectType,
  key: Key,
): ObjectType[Key] {
  return object[key];
}

const chapter = {
  title: "Reusable types",
  page: 37,
};

const chapterTitle = readProperty(chapter, "title");
const chapterPage = readProperty(chapter, "page");

console.log(chapterTitle.toUpperCase());
console.log(chapterPage.toFixed(0));`,
      },
    ],
  },
  {
    id: "utility-types",
    number: "08",
    chapter: "Reusable types",
    title: "Transform a type you already have",
    deck: "The utility types worth remembering",
    description:
      "Built-in utility types derive common variations from a source type, so related models do not drift apart.",
    tags: ["Partial", "Pick", "Omit", "Record", "Required", "utility types"],
    minutes: 5,
    sections: [
      {
        title: "Shape a form or update",
        paragraphs: [
          "`Partial<T>` makes every property optional. `Pick<T, Keys>` keeps selected properties. `Omit<T, Keys>` removes selected properties. These utilities are most useful when the derived type has a clear meaning in your program.",
        ],
        code: `type Chapter = {
  id: number;
  title: string;
  published: boolean;
};

type ChapterDraft = Partial<Chapter>;
type ChapterCard = Pick<Chapter, "id" | "title">;
type NewChapter = Omit<Chapter, "id">;

const draft: ChapterDraft = {
  title: "Utility types",
};

const card: ChapterCard = {
  id: 8,
  title: "Utility types",
};

const newChapter: NewChapter = {
  title: "Utility types",
  published: false,
};

console.log(draft, card, newChapter);`,
      },
      {
        title: "Require every key in a map",
        paragraphs: [
          "`Record<Keys, Value>` creates an object type with a value for each key. It is a concise fit for lookup tables with a known set of keys.",
        ],
        code: `type ChapterId = "objects" | "functions" | "generics";

const pageByChapter: Record<ChapterId, number> = {
  objects: 12,
  functions: 24,
  generics: 38,
};

console.log(pageByChapter.generics);`,
        note: "Utility types are type-level tools. They do not validate or transform a value at runtime.",
      },
    ],
  },
  {
    id: "unknown-never-assertions",
    number: "09",
    chapter: "At the edges",
    title: "Be careful at the edges of the type system",
    deck: "Unknown values, assertions, and never",
    description:
      "External data begins untrusted, assertions provide no runtime protection, and `never` helps describe impossible paths.",
    tags: ["unknown", "any", "assertion", "never", "runtime check"],
    minutes: 6,
    sections: [
      {
        title: "Prefer unknown for unchecked input",
        paragraphs: [
          "`unknown` can hold any value, but it does not let you use that value until you narrow it. This makes it a safer type for data from JSON, browser storage, or another boundary.",
        ],
        code: `function displayInput(value: unknown): string {
  if (typeof value === "string") {
    return value.toUpperCase();
  }

  if (typeof value === "number") {
    return value.toFixed(2);
  }

  return "Unsupported value";
}

console.log(displayInput("typescript"));
console.log(displayInput(12.5));`,
        note: "`any` removes these checks and can spread through later expressions. Keep it at a narrow boundary when you cannot avoid it.",
      },
      {
        title: "An assertion is a promise to the compiler",
        paragraphs: [
          "A type assertion changes what TypeScript believes; it does not convert or inspect a value. Assert only when another guarantee already exists, and still handle possible runtime cases such as a missing DOM element.",
        ],
        code: `const searchElement = document.querySelector("#book-search");

if (searchElement instanceof HTMLInputElement) {
  console.log(searchElement.value);
}

const fixedTheme = "night" as const;
console.log(fixedTheme);`,
        note: "A runtime check such as `instanceof` can validate a value. `as HTMLInputElement` cannot.",
      },
      {
        title: "Never describes the impossible",
        paragraphs: [
          "A function that always throws has return type `never`. The type also appears when narrowing has removed every possible union member, which makes it useful for exhaustive checks.",
        ],
        code: `function stopWithError(message: string): never {
  throw new Error(message);
}

type Result =
  | { kind: "success"; value: string }
  | { kind: "failure"; message: string };

function resultMessage(result: Result): string {
  if (result.kind === "success") {
    return result.value;
  }

  return stopWithError(result.message);
}

console.log(resultMessage({ kind: "success", value: "Ready" }));`,
      },
    ],
  },
  {
    id: "modules-project",
    number: "10",
    chapter: "Project foundations",
    title: "Make the project boundaries clear",
    deck: "Modules, imports, and compiler settings",
    description:
      "TypeScript code lives in modules, and compiler settings decide how those modules are checked and emitted.",
    tags: ["modules", "import", "export", "type-only import", "tsconfig", "strict"],
    minutes: 6,
    sections: [
      {
        title: "Export the types and values a module owns",
        paragraphs: [
          "An import or export makes a file a module. Keep a concept close to the file that owns it, then export only the parts other files need. With NodeNext module settings, use the runtime extension in relative import paths.",
        ],
        code: `// catalog.ts
export type Chapter = {
  id: number;
  title: string;
};

export const firstChapter: Chapter = {
  id: 1,
  title: "Foundations",
};

// reader.ts
import { firstChapter, type Chapter } from "./catalog.js";

function describeChapter(chapter: Chapter): string {
  return chapter.id + ". " + chapter.title;
}

console.log(describeChapter(firstChapter));`,
        note: "The comments mark two separate files. `type Chapter` is removed from the JavaScript output; `firstChapter` is a runtime value and stays.",
      },
      {
        title: "Keep the type checker strict",
        paragraphs: [
          "The project configuration belongs in `tsconfig.json`. Strict checking catches many mistakes near their source. `noUncheckedIndexedAccess` also makes an array lookup reflect that the requested position might not exist.",
        ],
        code: `{
  "compilerOptions": {
    "target": "ES2022",
    "module": "NodeNext",
    "moduleResolution": "NodeNext",
    "strict": true,
    "noUncheckedIndexedAccess": true,
    "exactOptionalPropertyTypes": true,
    "outDir": "./dist"
  },
  "include": ["src/**/*.ts"]
}`, 
        note: "Use settings that match the runtime or bundler. A browser app and a Node.js package can need different module and library settings.",
      },
      {
        title: "Organize by responsibility",
        paragraphs: [
          "A small project can start with a source folder and a clear entry point. As it grows, group related code by the part of the program it serves: models, data access, user interface, or shared helpers.",
          "Avoid creating a shared folder for code that has no real relationship. A useful module has one clear reason to change and a small public surface.",
        ],
      },
    ],
  },
  {
    id: "async-browser-data",
    number: "11",
    chapter: "Everyday application code",
    title: "Type the work at runtime boundaries",
    deck: "Promises, browser APIs, and incoming data",
    description:
      "Async work has a result type, browser APIs have concrete interfaces, and data from the network must be checked before it is trusted.",
    tags: ["Promise", "async", "await", "fetch", "DOM", "JSON", "runtime validation", "errors"],
    minutes: 7,
    sections: [
      {
        title: "An async function returns a promise",
        paragraphs: [
          "The return type of an async function is `Promise<Value>`. Inside the function, `await` gives you the resolved value. Prefer the sequential shape when each step depends on the result before it.",
        ],
        code: `type ChapterSummary = {
  id: number;
  title: string;
};

async function loadSummary(id: number): Promise<ChapterSummary> {
  const response = await fetch("/api/chapters/" + id);

  if (!response.ok) {
    throw new Error("The chapter could not be loaded.");
  }

  const payload: unknown = await response.json();

  if (
    typeof payload === "object" &&
    payload !== null &&
    "id" in payload &&
    typeof payload.id === "number" &&
    "title" in payload &&
    typeof payload.title === "string"
  ) {
    return { id: payload.id, title: payload.title };
  }

  throw new Error("The server returned an invalid chapter.");
}

async function showSummary(): Promise<void> {
  try {
    const summary = await loadSummary(10);
    console.log(summary.title);
  } catch (error: unknown) {
    if (error instanceof Error) {
      console.error(error.message);
    } else {
      console.error("An unexpected problem occurred.");
    }
  }
}

void showSummary();`,
        note: "`response.json()` is not runtime validation. Assigning it to `unknown` forces the program to inspect the shape before relying on it.",
      },
      {
        title: "Use the DOM types that match the element",
        paragraphs: [
          "The DOM library provides types for browser elements and events. A selector can still return `null`, so check the result before registering an event or reading a property.",
        ],
        code: `const titleInput = document.querySelector("#chapter-title");
const preview = document.querySelector("#chapter-preview");

if (titleInput instanceof HTMLInputElement && preview instanceof HTMLElement) {
  titleInput.addEventListener("input", (event: Event) => {
    const input = event.currentTarget;

    if (input instanceof HTMLInputElement) {
      preview.textContent = input.value;
    }
  });
}`, 
      },
      {
        title: "Model loading, success, and failure explicitly",
        paragraphs: [
          "A tagged union keeps data for each state together. It makes loading, success, and failure cases visible to the code that renders them, instead of relying on several unrelated booleans.",
        ],
        code: `type LoadResult<Value> =
  | { status: "loading" }
  | { status: "success"; value: Value }
  | { status: "failure"; message: string };

function resultLabel(result: LoadResult<string>): string {
  switch (result.status) {
    case "loading":
      return "Loading";
    case "success":
      return "Loaded: " + result.value;
    case "failure":
      return "Could not load: " + result.message;
  }
}

console.log(resultLabel({ status: "success", value: "Chapter 10" }));`,
      },
    ],
  },
  {
    id: "collections-enums",
    number: "12",
    chapter: "Objects and collections",
    title: "Choose the right shape for a collection",
    deck: "Index signatures, maps, tuples, and enums",
    description:
      "Different collections make different promises about their keys, values, order, and allowed changes.",
    tags: ["index signature", "Map", "Set", "readonly", "tuple", "enum", "literal union"],
    minutes: 6,
    sections: [
      {
        title: "Use an index signature for open-ended keys",
        paragraphs: [
          "An index signature describes objects whose keys are not known ahead of time but whose values share a type. If the keys are a known finite set, prefer `Record` or an explicit object type.",
        ],
        code: `type ScoreTable = {
  [readerName: string]: number;
};

const scores: ScoreTable = {
  Ari: 8,
  Bo: 10,
};

function scoreFor(readerName: string): number | undefined {
  return scores[readerName];
}

console.log(scoreFor("Ari"));`,
        note: "With `noUncheckedIndexedAccess`, reading an unknown key can produce `undefined`. Check for it before treating the result as present.",
      },
      {
        title: "Map and Set express collection intent",
        paragraphs: [
          "A `Map` stores key-value pairs and allows keys of types beyond strings. A `Set` stores unique values. Add their type arguments so reads and writes stay useful to the checker.",
        ],
        code: `const pageByTopic = new Map<string, number>();
pageByTopic.set("generics", 38);

const page = pageByTopic.get("generics");
if (page !== undefined) {
  console.log(page.toFixed(0));
}

const completedTopics = new Set<string>();
completedTopics.add("objects");
completedTopics.add("objects");

console.log(completedTopics.size);`,
      },
      {
        title: "Make fixed sequences readonly",
        paragraphs: [
          "Readonly arrays tell callers they may read items but cannot change the collection through that reference. A readonly tuple keeps a fixed position and type for each item.",
        ],
        code: `function formatCoordinates(point: readonly [number, number]): string {
  const [x, y] = point;
  return "(" + x.toFixed(0) + ", " + y.toFixed(0) + ")";
}

const origin: readonly [number, number] = [0, 0];
const chapterPages: readonly number[] = [12, 24, 38];

console.log(formatCoordinates(origin));
console.log(chapterPages.length);`,
      },
      {
        title: "Consider a literal union before an enum",
        paragraphs: [
          "Enums create a runtime object as well as a type. For a small set of string choices, a literal union is often simpler and keeps the values close to the data being modeled.",
        ],
        code: `type ReadingMode = "study" | "review" | "reference";
enum PublicationState {
  Draft = "draft",
  Published = "published",
}

function modeLabel(mode: ReadingMode): string {
  if (mode === "study") {
    return "Study mode";
  }

  if (mode === "review") {
    return "Review mode";
  }

  return "Reference mode";
}

function publicationLabel(state: PublicationState): string {
  if (state === PublicationState.Published) {
    return "Published";
  }

  return "Draft";
}

console.log(modeLabel("review"));
console.log(publicationLabel(PublicationState.Published));`,
        note: "Use an enum when its runtime object or named members are useful to the program. Do not add one just to avoid writing a short union.",
      },
    ],
  },
  {
    id: "advanced-type-tools",
    number: "13",
    chapter: "Reusable type tools",
    title: "Build a type from another type",
    deck: "Utility, mapped, conditional, and template types",
    description:
      "Type operators can derive related shapes and keep a family of data contracts in sync as the source type changes.",
    tags: ["Required", "Readonly", "Exclude", "Extract", "Parameters", "ReturnType", "Awaited", "mapped", "conditional", "template literal", "satisfies"],
    minutes: 8,
    sections: [
      {
        title: "Use utilities for common transformations",
        paragraphs: [
          "`Required` and `Readonly` change property modifiers. `Exclude` removes union members, while `Extract` keeps matching members. These are built-in type transformations; they do not change values at runtime.",
        ],
        code: `type Draft = {
  title?: string;
  published?: boolean;
};

type CompleteChapter = Required<Draft>;
type LockedChapter = Readonly<CompleteChapter>;

type Status = "draft" | "published" | "archived";
type PublicStatus = Exclude<Status, "draft">;
type FinishedStatus = Extract<Status, "published" | "archived">;

const chapter: LockedChapter = {
  title: "Type transformations",
  published: true,
};

const status: PublicStatus = "published";
const finished: FinishedStatus = "archived";

console.log(chapter.title, status, finished);`,
      },
      {
        title: "Derive the inputs and result of a function",
        paragraphs: [
          "`Parameters` extracts a function's parameter tuple, `ReturnType` extracts its return type, and `Awaited` unwraps the resolved value of a promise type.",
        ],
        code: `async function loadChapter(id: number): Promise<{ id: number; title: string }> {
  return {
    id,
    title: "Type transformations",
  };
}

type LoadArguments = Parameters<typeof loadChapter>;
type LoadedChapter = Awaited<ReturnType<typeof loadChapter>>;

const argumentsForLoad: LoadArguments = [13];
const loadedChapter: LoadedChapter = {
  id: 13,
  title: "Type transformations",
};

console.log(argumentsForLoad[0], loadedChapter.title);`,
      },
      {
        title: "Mapped types transform each property",
        paragraphs: [
          "A mapped type iterates through the keys of another type. It is useful for small, repeatable transformations that built-in utility types do not already provide.",
        ],
        code: `type Chapter = {
  id: number;
  title: string;
  published: boolean;
};

type ChangeFlags<Value> = {
  [Key in keyof Value]?: boolean;
};

const changed: ChangeFlags<Chapter> = {
  title: true,
};

console.log(changed.title);`,
      },
      {
        title: "Conditional types choose from a relationship",
        paragraphs: [
          "A conditional type tests a type relationship with `extends`. `infer` can capture a part of the matched type for use in the result.",
        ],
        code: `type ElementOf<Value> = Value extends readonly (infer Item)[] ? Item : never;

type ChapterTitle = ElementOf<readonly string[]>;
type ChapterPage = ElementOf<readonly number[]>;

const title: ChapterTitle = "Type transformations";
const page: ChapterPage = 13;

console.log(title, page);`,
      },
      {
        title: "Template literal types describe string patterns",
        paragraphs: [
          "Template literal types combine string literals and other types into new string unions. The `satisfies` operator checks that a value fits a type while preserving the value's more specific inferred type.",
        ],
        code: `type ChapterId = "objects" | "functions";
type ChapterRoute = "/chapters/" | "/review/";
type ChapterPath = \`\${ChapterRoute}\${ChapterId}\`;

const chapterPaths = {
  objects: "/chapters/objects",
  functions: "/chapters/functions",
} satisfies Record<ChapterId, ChapterPath>;

console.log(chapterPaths.objects);`,
      },
    ],
  },
  {
    id: "advanced-functions-classes",
    number: "14",
    chapter: "Functions and classes",
    title: "Handle the patterns behind the basics",
    deck: "Overloads, assertions, this, and inheritance",
    description:
      "A few specialized function and class features help when a simple signature or object shape cannot express the full contract.",
    tags: ["overload", "assertion function", "this", "inheritance", "abstract", "static", "protected"],
    minutes: 7,
    sections: [
      {
        title: "Use overloads for distinct call shapes",
        paragraphs: [
          "An overload gives callers a precise signature for each supported input shape. The implementation signature must handle every overload, but callers only see the overload signatures.",
        ],
        code: `function describe(value: string): string;
function describe(value: number): string;
function describe(value: string | number): string {
  if (typeof value === "string") {
    return "Text: " + value;
  }

  return "Number: " + value.toFixed(0);
}

console.log(describe("chapter"));
console.log(describe(14));`,
      },
      {
        title: "Assertion functions validate and narrow",
        paragraphs: [
          "An assertion function either returns normally after establishing a fact or throws. Its `asserts` return type tells TypeScript what must be true after the call.",
        ],
        code: `function assertIsString(value: unknown): asserts value is string {
  if (typeof value !== "string") {
    throw new Error("Expected a string.");
  }
}

function printUppercase(value: unknown): void {
  assertIsString(value);
  console.log(value.toUpperCase());
}

printUppercase("Fieldnote");`,
      },
      {
        title: "Type the this parameter when a method needs its receiver",
        paragraphs: [
          "A TypeScript `this` parameter is checked by the compiler and erased from emitted JavaScript. It can make a method's receiver requirement explicit, especially when the method is passed around as a callback.",
        ],
        code: `type Counter = {
  value: number;
  increase(this: Counter, amount: number): number;
};

const counter: Counter = {
  value: 0,
  increase(this: Counter, amount: number): number {
    this.value += amount;
    return this.value;
  },
};

console.log(counter.increase(2));`,
      },
      {
        title: "Use abstract and protected members for shared class behavior",
        paragraphs: [
          "An abstract class can provide shared implementation while requiring subclasses to fill in abstract members. A protected member is available inside the class and its subclasses, but not on instances from outside.",
        ],
        code: `abstract class BookEntry {
  protected constructor(
    public readonly id: number,
    protected title: string,
  ) {}

  abstract describe(): string;
}

class ChapterEntry extends BookEntry {
  static createdCount = 0;

  constructor(id: number, title: string, public page: number) {
    super(id, title);
    ChapterEntry.createdCount += 1;
  }

  describe(): string {
    return this.title + " starts on page " + this.page;
  }
}

const entry = new ChapterEntry(14, "Functions and classes", 64);
console.log(entry.describe());
console.log(ChapterEntry.createdCount);`,
        note: "Prefer composition and small interfaces when inheritance does not express a real shared relationship.",
      },
    ],
  },
  {
    id: "ecosystem",
    number: "15",
    chapter: "Working with the ecosystem",
    title: "Give JavaScript and libraries useful types",
    deck: "Declarations, interoperability, and practical debugging",
    description:
      "TypeScript can work with typed packages, plain JavaScript, and libraries that need a small declaration file to describe their public API.",
    tags: ["declaration file", "DefinitelyTyped", "JavaScript", "JSDoc", "library types", "migration", "debugging"],
    minutes: 7,
    sections: [
      {
        title: "A declaration file describes code that already exists",
        paragraphs: [
          "A `.d.ts` file supplies compile-time information for JavaScript code that has no types. It describes the interface; it does not implement or load the JavaScript. Prefer types shipped by a package, then a community `@types` package, before writing a local declaration.",
        ],
        code: `// legacy-format.d.ts
declare module "legacy-format" {
  export function formatTitle(value: string): string;
}

// reader.ts
import { formatTitle } from "legacy-format";

const heading = formatTitle("Working with libraries");
console.log(heading);`,
        note: "The comments show separate files. A local declaration should describe the real JavaScript API accurately; an incorrect declaration can hide runtime errors.",
      },
      {
        title: "Adopt JavaScript gradually",
        paragraphs: [
          "TypeScript can check JavaScript files when `allowJs` and `checkJs` are enabled. JSDoc annotations give JavaScript functions useful types before a file is converted to TypeScript.",
        ],
        code: `// greeting.js
/**
 * Builds a greeting for one reader.
 * @param {string} name
 * @returns {string}
 */
export function greet(name) {
  return "Hello, " + name + ".";
}

// main.js
import { greet } from "./greeting.js";

console.log(greet("Mira"));`,
      },
      {
        title: "Trust a library's declared API, not undocumented guesses",
        paragraphs: [
          "When a package includes types, import the values and types it actually exports. If the package's type definitions are missing or inaccurate, check its documentation and version before adding a local declaration.",
          "Avoid casting a library result to the type you hoped it would return. Validate uncertain data at the boundary and keep the result typed as `unknown` until that validation succeeds.",
        ],
      },
      {
        title: "Debug the first useful error",
        paragraphs: [
          "Read the earliest relevant TypeScript diagnostic and follow the value back to its source. A strict error often points to an assumption the program has not actually proved, such as a missing array item or a nullable lookup.",
          "For a gradual migration, keep each step small: type one boundary, fix the errors it exposes, and then move inward. Do not silence a whole file with `any` just to make the error count disappear.",
        ],
        code: `const chapterTitles: string[] = ["Foundations", "Functions"];
const requestedIndex = 3;
const requestedTitle = chapterTitles[requestedIndex];

if (requestedTitle === undefined) {
  console.log("There is no chapter at that index.");
} else {
  console.log(requestedTitle.toUpperCase());
}`, 
        note: "With `noUncheckedIndexedAccess`, the lookup type includes `undefined`; the branch makes the use safe instead of hiding the possibility.",
      },
    ],
  },
];

export type ReviewCard = {
  label: string;
  title: string;
  reminder: string;
  code: string;
  lessonId: string;
};

export const quickReview: ReviewCard[] = [
  {
    label: "01 · Let inference help",
    title: "Annotate the boundary",
    reminder: "Let obvious local values infer. Name the type where it clarifies a contract.",
    code: `type Theme = "light" | "night";

function setTheme(theme: Theme): void {
  console.log("Theme:", theme);
}

const startingTheme: Theme = "light";
setTheme(startingTheme);`,
    lessonId: "inference",
  },
  {
    label: "02 · Shape an object",
    title: "Name the required fields",
    reminder: "Use `?` for an optional property and `readonly` when callers should not reassign it.",
    code: `type Reader = {
  readonly id: number;
  name: string;
  email?: string;
};

const reader: Reader = {
  id: 3,
  name: "Ari",
};

console.log(reader.name);`,
    lessonId: "objects",
  },
  {
    label: "03 · Type a function",
    title: "Show inputs and output",
    reminder: "Parameters are the caller-facing contract. `void` marks an unused return value.",
    code: `function pageLabel(title: string, page: number): string {
  return title + " · page " + page;
}

function printPage(title: string, page: number): void {
  console.log(pageLabel(title, page));
}

printPage("Functions", 24);`,
    lessonId: "functions",
  },
  {
    label: "04 · Choose a union",
    title: "One of these types",
    reminder: "A union accepts any listed alternative. Narrow it before using a member-specific operation.",
    code: `type Id = string | number;

function formatId(id: Id): string {
  if (typeof id === "string") {
    return id.toUpperCase();
  }

  return id.toFixed(0);
}

console.log(formatId("r-12"));`,
    lessonId: "unions",
  },
  {
    label: "05 · Narrow a value",
    title: "Check before you use",
    reminder: "A runtime check gives TypeScript evidence about the value in that branch.",
    code: `function uppercaseIfText(value: unknown): string {
  if (typeof value === "string") {
    return value.toUpperCase();
  }

  return "This value is not text.";
}

console.log(uppercaseIfText("review"));`,
    lessonId: "narrowing",
  },
  {
    label: "06 · Reuse a relationship",
    title: "Keep the type connected",
    reminder: "A generic preserves the link between the type of an input and the type of its result.",
    code: `function keepValue<Value>(value: Value): Value {
  return value;
}

const currentPage = keepValue(24);
console.log(currentPage.toFixed(0));`,
    lessonId: "generics",
  },
  {
    label: "07 · Derive a type",
    title: "Reuse an existing shape",
    reminder: "Use a utility type when the derived shape has a clear role in the program.",
    code: `type Chapter = {
  id: number;
  title: string;
  published: boolean;
};

type ChapterCard = Pick<Chapter, "id" | "title">;

const card: ChapterCard = {
  id: 7,
  title: "Generics",
};

console.log(card.title);`,
    lessonId: "utility-types",
  },
];

export const completedTopicGroups = [
  {
    title: "Project foundations",
    topics: ["Modules and import/export", "Type-only imports", "Project structure", "tsconfig and strict settings"],
  },
  {
    title: "Everyday application code",
    topics: ["Promises and async/await", "Errors and safe API responses", "DOM and browser types", "JSON and runtime validation"],
  },
  {
    title: "More object and collection shapes",
    topics: ["Index signatures", "Maps and sets", "Readonly arrays and tuple patterns", "Enums and alternatives to enums"],
  },
  {
    title: "More reusable type tools",
    topics: ["Required, Readonly, Exclude, and Extract", "Parameters, ReturnType, and Awaited", "Mapped types", "Conditional and template literal types"],
  },
  {
    title: "Functions and classes in depth",
    topics: ["Overloads and assertion functions", "The `this` parameter", "Inheritance and abstract classes", "Static and protected members"],
  },
  {
    title: "Working with the wider ecosystem",
    topics: ["Declaration files and DefinitelyTyped", "JavaScript interoperability", "Typing third-party libraries", "Common migration and debugging patterns"],
  },
];
