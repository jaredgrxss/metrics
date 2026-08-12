# Engineering Guidelines

## General

- Prefer simple, explicit code over clever abstractions.
- Follow existing patterns before introducing new ones.
- Do not add dependencies without a clear need.
- Do not refactor unrelated code while implementing a feature.
- Keep changes narrowly scoped.

## TypeScript

- Use strict TypeScript.
- Avoid `any`.
- Prefer explicit domain types over loosely shaped objects.
- Don't use type assertions to silence incorrect types.
- Prefer early returns over deeply nested conditionals.

## Tailwind

- Follow Tailwind's canonical utility conventions. Prefer existing utilities and theme tokens over custom CSS or arbitrary values.
- Do not hardcode pixel lengths in authored styling. Prefer standard utilities such as `ml-15`, `w-40`, `h-62.5`, `gap-4`, and `text-sm` over values such as `ml-[60px]`, `w-[160px]`, or `text-[13px]`.
- `px-4` and `py-2` are valid Tailwind utilities: `px` and `py` describe horizontal and vertical padding, not pixel units.
- Use `@theme` in `app/globals.css` for reusable design tokens. Use arbitrary values only when no existing utility or theme token represents the design, and prefer rem, percentages, viewport units, or CSS variables over pixels.
- Build responsive layouts mobile-first: use unprefixed utilities for the base layout, then `sm:`, `md:`, and larger variants for overrides.
- Prefer state and data variants such as `hover:`, `focus-visible:`, `disabled:`, and `data-*:` over custom selectors.
- Keep complete class names statically discoverable by Tailwind. Use `cn()` or complete class-string branches instead of constructing class fragments dynamically.
- Use `cn()`/`tailwind-merge` when combining conditional or consumer-provided class names.
- Keep utility classes in the order produced by the configured Tailwind-aware formatter.
- When working in an editor with the Tailwind CSS language server enabled, check its diagnostics, autocomplete, hover information, and canonical-class suggestions before completing styling work. Treat suggestions such as `ml-15` replacing `ml-[60px]` as guidance to use the canonical utility.
- Pixel values may remain only when required by a browser API, third-party library contract, or generated/vendor component. Do not copy those exceptions into new application styling.

## Architecture

- Keep business logic out of route handlers and UI components.
- Route handlers should translate transport concerns into domain calls.
- Database access should follow existing repository/data-access patterns.
- Prefer server components unless client-side interactivity is required.
- Avoid creating abstractions until there is a demonstrated need.

## Error Handling

- Do not silently swallow errors.
- Use existing application error types.
- Distinguish expected domain failures from unexpected system failures.

## Testing

- Test behavior rather than implementation details.
- Prefer integration tests for database-backed domain behavior.
- Avoid excessive mocking.
- Add regression tests for bugs.

## Commits and Pull Requests

- Use Conventional Commits for commit messages and pull request titles: `<type>(<scope>): <brief description>`.
- Keep each commit focused and give it a concise imperative description, for example `style(tailwind): use canonical utility classes`.
- Use a pull request description with explicit `WHAT`, `WHY`, and `WHERE` sections. Explain the validation performed when relevant.

## Before Completing Work

Run:

pnpm check && pnpm format

Do not:

- disable lint rules
- weaken tests
- suppress TypeScript errors
- modify unrelated files
