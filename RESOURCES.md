# TypeScript Resources

## Knowledge

- [Handbook: "The Basics" (typescriptlang.org)](https://www.typescriptlang.org/docs/handbook/2/basic-types.html)
  Official. Static checking, non-exception failures, `tsc`, emitting with errors (`noEmitOnError`), erased types, downleveling, strictness. Use for: the mental model of what TS is and does.
- [Handbook: "TypeScript for the New Programmer"](https://www.typescriptlang.org/docs/handbook/typescript-from-scratch.html)
  Official. "A Typed Superset of JavaScript": syntax, types, runtime behavior, erased types. Use for: TS vs JS runtime relationship.
- [Handbook: "TypeScript for JavaScript Programmers"](https://www.typescriptlang.org/docs/handbook/typescript-in-5-minutes.html)
  Official, written for JS devs. Inference, defining types, unions, generics, structural typing. Use for: the fast tour of everyday types.
- [Handbook: "Everyday Types"](https://www.typescriptlang.org/docs/handbook/2/everyday-types.html)
  Official. Annotations vs inference, return types, contextual typing (Anonymous Functions), object types, unions, literal types and literal inference, null/undefined. Use for: lessons 2–4 (reading everyday types, unions, narrowing).
- [Handbook: "More on Functions"](https://www.typescriptlang.org/docs/handbook/2/functions.html#generic-functions)
  Official. Generic functions, inference, constraints, specifying type arguments, guidelines for good generics. Use for: reading and writing generic signatures.
- [Handbook: "Generics"](https://www.typescriptlang.org/docs/handbook/2/generics.html)
  Official. Type variables, generic interfaces and classes, constraints, `keyof` constraints. Use for: generic types, and `keyof` later.
- [Handbook: "Narrowing"](https://www.typescriptlang.org/docs/handbook/2/narrowing.html)
  Official. Type guards, control flow, discriminated unions, `never`, exhaustiveness. Use for: unions and modelling state.
- [Handbook: "Utility Types"](https://www.typescriptlang.org/docs/handbook/utility-types.html)
  Official. Partial, Pick, Omit, Record, ReturnType and the rest. Use for: reading and deriving types (with the Handbook's keyof, typeof and indexed access pages).
- [Handbook: "Understanding Errors"](https://www.typescriptlang.org/docs/handbook/2/understanding-errors.html)
  Official and short. Nested errors as a chain of "why?". Use for: decoding long errors.
- [Handbook: "Type Declarations"](https://www.typescriptlang.org/docs/handbook/2/type-declarations.html) and ["Do's and Don'ts"](https://www.typescriptlang.org/docs/handbook/declaration-files/do-s-and-don-ts.html)
  Official. What `.d.ts` files are, where types come from, good signature habits. Use for: reading library types and reviewing PRs.
- [react.dev: "Using TypeScript"](https://react.dev/learn/typescript)
  Official React docs. Props (inline, `type` or `interface`), hooks (useState, useReducer, useContext, useMemo, useCallback), DOM events (hover to find the event type), children (`ReactNode` vs `ReactElement`), style props. Use for: every React + TS lesson.
- [React TypeScript Cheatsheet (GitHub)](https://github.com/typescript-cheatsheets/react)
  Community standard (47k+ stars, maintained by eps1lon and filiptammergard). Function components, `useState<User | null>`, forms and events, context, refs. The Netlify mirror wouldn't load for automated fetches, so link the GitHub README. Use for: patterns beyond react.dev.
- [TS Playground](https://www.typescriptlang.org/play)
  Official in-browser editor; shows errors + emitted JS side by side. Has a "TypeScript with React" example. Use for: experiments beyond the lesson exercises.
- [Total TypeScript: Beginner's TypeScript Tutorial (Matt Pocock)](https://www.totaltypescript.com/tutorials/beginners-typescript)
  Free, 18 interactive exercises, assumes JS knowledge. Highly regarded TS educator. (Site also sells paid workshops; the tutorial is free.) Use for: extra hands-on drills.

## Wisdom (Communities)

- [TypeScript Community Discord](https://discord.gg/typescript)
  Linked from the official community page. Has help channels. Use for: "why is this error happening in my real code?"
- [Stack Overflow: `typescript` tag](https://stackoverflow.com/questions/tagged/typescript)
  Listed on the official community page. Use for: searching specific error messages (paste the error code, e.g. `TS2339`).

## Gaps

- **r/typescript**: couldn't be fetched; unverified.
