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

export const plannedTopicGroups = [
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
