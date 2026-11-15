# @ekz/formix

## 3.0.0

### Major Changes

- d612e56: Set `touched` on blur, and add `submit` to the form API.

  - `touched` now becomes `true` when a field is blurred. Focusing a field and calling `setValue` no longer set it, so an autofocused field opens without an error, and typing does not reveal one before the user leaves the field.
  - `submit(onValid)` marks every field in `invalidFields` touched when the form has errors, and otherwise calls `onValid` unless an async validation is pending. Array fields, which nothing focuses, used to be touched by `push`/`remove`; they are now touched only by `submit`.
  - Documented that `error` is not gated by `touched`; consumers gate its display.

## 2.2.0

### Minor Changes

- dd10a53: Add `invalidFields` and `hasErrors` to the form API.

  - `invalidFields` lists the refs that have a validation error, so a submit handler can mark exactly those touched to reveal their errors.
  - `hasErrors` is `true` when any validation has an error, independent of `pending`. `valid` keeps its meaning (no errors and nothing pending), which could not tell "invalid" apart from "an async validator is still running".
  - Documented that refs stored inside a field's value are not traversed; model optional sub-forms as an array field of zero or one item.

## 2.1.2

### Patch Changes

- 23d366c: Include declared `lib` (CJS, ESM, `.d.ts`) artifacts in published tarballs.

  The build was wired to a `prepublish` script, which npm ≥7 and Yarn Berry do not run at publish
  time, so `changeset publish` (`npm publish` under the hood) shipped tarballs containing only
  `package.json`, `README.md`, and `LICENSE`. `lib` is gitignored, so it was never present in a clean
  CI checkout either. Renamed the hook to `prepack`, which runs for both `npm publish`/`npm pack` and
  `yarn npm publish`/`yarn pack`, so `lib` is built into the tarball and `npm pack` output can be
  verified locally.

- Updated dependencies [23d366c]
  - @ekz/option@2.0.2

## 2.1.1

### Patch Changes

- bec4dc8: Keep `useField` referentially stable for validated fields. `getValidationResult` now collapses a no-error, no-pending result back to the shared empty singleton instead of allocating a fresh object each call, so a passing validated field's `useField` value no longer changes identity every render. Previously this destabilised any `useMemo`/effect keyed on the field — e.g. a paginated-list query whose debounced fetch would then never settle.

## 2.1.0

### Minor Changes

- 6aa0479: TypeScript 6 and React 19 type compatibility across `@ekz` libraries.

  - **@ekz/formix**: add TypeScript 6 to `peerDependencies`; standardize tests under `src/main/web/**/__tests__`.
  - **@ekz/blueprintjs**: upgrade Blueprint dependencies; widen `Table` `noResultsDescription` prop to `React.ReactNode` for React 19 types.
  - **@ekz/api**: replace Node `querystring` types in `stringifyQueryParams` with local option types (TypeScript 6); bump `axios` to `^1.18.0`.
  - **@ekz/react-utils**: fix `useTimer` ref typing for browser `setTimeout` (TypeScript 6).
  - **@ekz/async-data** and **@ekz/option**: compile and test tooling updates only; no public API changes.

### Patch Changes

- Updated dependencies [6aa0479]
  - @ekz/option@2.0.1

## 2.0.0

### Major Changes

- 074e8ca: Standardize on TypeScript builds with `esm` / `cjs` / `esnext` outputs and drop legacy tooling.

  - **@ekz/option** and **@ekz/async-data**: remove Flow; publish types from `lib/esm`.
  - **@ekz/formix**: remove webpack, Babel, and `bin/setup-node`; align package layout and entry points with other `@ekz/*` libraries.

  **Breaking:** `main` / `module` / `typings` now point at `lib/cjs` and `lib/esm` (not the old single-file `lib/index.js` bundle). Flow types are no longer published.

### Patch Changes

- Updated dependencies [074e8ca]
  - @ekz/option@2.0.0
