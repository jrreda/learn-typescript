# Learn TypeScript

A short, hands-on TypeScript course for a JavaScript developer working in a React + TypeScript codebase. The goal is to fix red squiggles without guessing, type components with confidence, and read library types.

Each lesson takes about 15 minutes. Every page is static HTML. The editors run the real TypeScript compiler (5.9, strict mode) in your browser, so you get the same errors you'd see in VS Code.

## How to use it

Open `index.html` in a browser and start with the first lesson you haven't finished. You don't need to install or build anything, but the editors do need an internet connection, because they load the compiler and React's types from jsDelivr.

If your browser blocks pages opened from `file://`, serve the folder instead:

```bash
python3 -m http.server 8766
```

Then open http://localhost:8766.

## Lessons

| #  | Lesson | What you practice |
|----|--------|-------------------|
| 1  | [What TypeScript Is](lessons/0001-what-typescript-actually-is.html) | Types are erased at runtime, and the checker runs separately from your code |
| 2  | [Reading Inferred Types](lessons/0002-reading-what-typescript-thinks.html) | Inference, widening, literal types and contextual typing |
| 3  | [Unions and Narrowing](lessons/0003-unions-and-narrowing.html) | Union types, narrowing with checks, and the `!` operator |
| 4  | [Typing React Components](lessons/0004-typing-react-components.html) | Props, `children`, event handlers and `useState` |
| 5  | [Reading Generics](lessons/0005-reading-generics.html) | Type parameters in signatures you call every day |
| 6  | [Discriminated Unions](lessons/0006-discriminated-unions.html) | Modeling state, plus `never` exhaustiveness checks |
| 7  | [Types From Types](lessons/0007-derived-types.html) | `keyof`, `typeof`, indexed access, utility types, `as const`, `ComponentProps` |
| 8  | [Typing Hooks](lessons/0008-typing-hooks.html) | `useRef`, `useReducer`, custom hook tuples and context |
| 9  | [Reading Long Errors](lessons/0009-reading-long-errors.html) | Working through multi-line error elaborations |
| 10 | [Data From Outside](lessons/0010-data-from-outside.html) | `unknown`, type predicates and API responses |
| 11 | [Reading Declaration Files](lessons/0011-reading-declaration-files.html) | `.d.ts` files, overloads and default type parameters |
| 12 | [Review and Challenge](lessons/0012-review-and-final-challenge.html) | `satisfies`, reviewing a PR's types, and a 10-error final challenge (~30 min) |

## Reference sheets

Short pages to come back to after a lesson. They're all linked from [index.html](index.html). Two are useful on any day:

- [Error index](reference/error-index.html): every TS error code from the course, what it means and the usual fix.
- [Glossary](reference/glossary.html): every term the course uses.

## What's in the repo

- `lessons/` and `reference/`: the course pages.
- `assets/`: the shared stylesheet, favicon and interactive components:
  - `ts-check.js`: a live editor that compiles as you type, shows a value's type when you click it, and checks that a fix doesn't cheat with `any`, `as` or `!`.
  - `type-predict.js`: you type the type you expect and it's checked against the compiler's answer.
  - `quiz.js`: multiple-choice questions with explanations.
- `MISSION.md`: why this course exists and what success looks like.
- `RESOURCES.md`: the sources the lessons cite, mainly the TypeScript Handbook, react.dev and the React TypeScript Cheatsheet.
- `NOTES.md` and `learning-records/`: notes on progress so far, used to plan the next lessons.
