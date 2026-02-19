# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm i          # Install dependencies
ng serve       # Start dev server (http://localhost:4200)
npm run build  # Production build
npm test       # Run Jest tests with coverage (outputs to reports/)
npm run watch  # Dev build in watch mode
```

To run a single test file:
```bash
npx jest src/app/app.component.spec.ts
```

## Architecture

Angular 18 NgModule-based (not standalone) application. The app is a form validation UI with a mock backend.

**Key files:**
- `src/app/app.module.ts` — root module; registers `MockBackendInterceptor` via `HTTP_INTERCEPTORS`
- `src/app/app.component.ts` — root component with `HttpClient` injected directly
- `src/app/shared/mock-backend/mock-backend.interceptor.ts` — intercepts all HTTP calls and returns fake responses with a 500ms delay

**Mock API endpoints** (handled by interceptor, no real server needed):
- `POST /api/checkUsername` → `{ isAvailable: boolean }` (true when username contains `'new'`)
- `POST /api/submitForm` → `{ result: string }`

**Shared types** in `src/app/shared/`:
- `interface/requests.ts` — `SubmitFormRequestData`
- `interface/responses.ts` — `CheckUserResponseData`, `SubmitFormResponseData`
- `enum/country.ts` — `Country` enum (7 countries)

## Testing

Uses Jest 29 with `jest-preset-angular`. Tests use Angular `TestBed` with `provideHttpClient()` and `provideHttpClientTesting()` (modern Angular 18 provider API, not `HttpClientTestingModule`).

Coverage and JUnit XML reports are written to `reports/`.

## Styling

Bootstrap 5.3 + ng-bootstrap 17. Component styles use `.component.scss`. Global styles in `src/styles.scss`.

## Angular & TypeScript Conventions

### TypeScript
- Avoid `any`; use `unknown` when type is uncertain
- Prefer type inference when the type is obvious

### Components
- Use standalone components (no `standalone: true` in decorator — it's the default)
- Set `changeDetection: ChangeDetectionStrategy.OnPush`
- Use `input()` / `output()` functions instead of `@Input()` / `@Output()` decorators
- Use `inject()` instead of constructor injection
- Use signals for local state; `computed()` for derived state; never `mutate()` — use `update()` or `set()`
- Prefer Reactive forms over template-driven forms
- Use `class` bindings instead of `ngClass`; `style` bindings instead of `ngStyle`
- Do NOT use `@HostBinding` / `@HostListener`; put host bindings in the `host` object of `@Component`/`@Directive`
- Use `NgOptimizedImage` for static images (not for inline base64)

### Templates
- Use native control flow: `@if`, `@for`, `@switch` — not `*ngIf`, `*ngFor`, `*ngSwitch`
- Use the `async` pipe to handle observables
- No arrow functions in templates; no assumptions about globals like `new Date()`

### Services
- `providedIn: 'root'` for singleton services
- Single responsibility per service

### Accessibility
- All UI must pass AXE checks and meet WCAG AA minimums (focus management, color contrast, ARIA attributes)
