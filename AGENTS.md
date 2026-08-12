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

## Before Completing Work

Run:

pnpm check && pnpm format

Do not:

- disable lint rules
- weaken tests
- suppress TypeScript errors
- modify unrelated files
