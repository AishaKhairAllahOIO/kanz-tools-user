---
name: universal-api-architecture
description: Establishes a consistent, professional, maintainable approach to integrating frontend applications with backend APIs across frameworks and languages. Use when inspecting, designing, implementing, refactoring, or reviewing API integration, authentication, data fetching, CRUD operations, or API-related architecture.
---

# Universal API Architecture

## 1. Purpose

Apply the same engineering principles to API integration in every project, regardless of framework, language, or backend technology.

This skill is **framework-agnostic**. It defines architectural principles and an implementation workflow, not one mandatory folder structure or library.

The goal is to keep API communication:

- centralized where appropriate;
- separated from UI and business presentation logic;
- organized by feature or domain;
- consistently typed and validated where supported;
- secure, testable, and maintainable;
- aligned with the project's existing conventions.

**Adapt the implementation to the project's actual stack. Do not force a React, TypeScript, TanStack Query, Axios, or any other specific technology onto a project.**

## 2. Mandatory First Step: Inspect Before Changing

Before writing or modifying code:

1. Inspect the repository structure and identify the application boundaries.
2. Identify the frontend framework, language, runtime, and build system.
3. Identify existing HTTP clients, API wrappers, data-fetching libraries, state-management tools, and validation libraries.
4. Inspect existing authentication and authorization flows.
5. Inspect backend routes, API documentation, OpenAPI/Swagger specifications, generated clients, DTOs, or representative request/response examples.
6. Identify existing naming, folder, error, logging, and testing conventions.
7. Determine whether the project is a monolith, frontend/backend monorepo, or separate applications.
8. Summarize the existing approach and propose the smallest coherent changes.

Do not start by creating files. Reuse sound existing infrastructure.

If important backend details are unavailable, clearly list what is unknown. Do not invent endpoints, payloads, response shapes, status codes, or authentication behavior. Ask only for information that is necessary to proceed safely; otherwise implement only what can be verified.

## 3. Universal Architecture Principles

Keep these responsibilities separate. They may be represented by separate files, modules, classes, packages, or layers depending on the stack.

### A. Transport / API Client Layer

A shared transport layer should own cross-cutting HTTP concerns where the project benefits from one:

- Base URL and environment-specific configuration.
- Request construction and serialization.
- Common headers and content negotiation.
- Authentication credentials or token attachment.
- Response parsing.
- Consistent network and HTTP error normalization.
- Timeouts and cancellation where supported.
- Request/response instrumentation that does not expose secrets.

Rules:

- Never hardcode environment-specific production URLs.
- Keep secrets out of browser/client bundles.
- Support the content types actually required by the backend, including JSON and multipart uploads when needed.
- Do not force JSON headers or JSON serialization onto FormData, binary, or other non-JSON requests.
- Preserve useful response metadata such as status, headers, pagination, and validation details when needed.
- Avoid building a complicated abstraction for a tiny project. Centralize shared behavior without hiding important HTTP semantics.

### B. Feature / Domain API Layer

Organize endpoint operations around meaningful resources or business domains, such as users, products, or orders.

This layer should:

- Define the operations exposed by each feature.
- Map feature operations to verified backend endpoints.
- Keep HTTP details out of UI components.
- Avoid mixing presentation logic with transport logic.
- Reuse shared request and response types where appropriate.

The exact structure is project-dependent. For example, a project may use feature folders, domain packages, framework services, or a conventional layered architecture. Do not impose a sample directory tree when it conflicts with established project conventions.

### C. Data / State Integration Layer

Use the project's existing data-fetching and state-management approach.

Responsibilities may include:

- Fetching and caching server data.
- Deduplicating requests.
- Managing loading, success, and error states.
- Mutations and cache invalidation.
- Pagination, filtering, and sorting.
- Cancellation and stale-data behavior.
- Optimistic updates when safe and justified.

Keep **server state** distinct from **local UI state** where the chosen stack supports that distinction.

Do not introduce a new data-fetching library merely to follow this skill. If the project has no such library, choose a simple approach appropriate to its size and framework, and explain the trade-off.

### D. Presentation Layer

UI components, pages, screens, and views should call the appropriate application or data layer rather than constructing raw HTTP requests themselves.

Presentation code should focus on:

- Rendering data.
- Collecting user input.
- Triggering application actions.
- Showing loading, empty, success, and error states.

Avoid embedding endpoint URLs, token refresh logic, response parsing, or duplicated request handling in UI components.

### E. Types, Schemas, and Validation

Use the strongest practical contract mechanism available in the stack:

- Static types or interfaces where supported.
- Runtime schemas or validators at trust boundaries where appropriate.
- Generated API clients/types when reliable backend specifications exist.
- Explicit request DTOs and response models.

Distinguish between:

- backend response models;
- create/update request payloads;
- query parameters;
- UI view models, when their shape differs from the API.

Do not assume that a create payload is identical to a response model. Do not use untyped data or broad escape hatches such as `any` unless there is a documented reason.

Client-side validation improves usability but does not replace backend validation.

## 4. Authentication and Authorization

First identify the actual backend authentication contract. Do not assume JWT, cookies, OAuth, or refresh tokens.

Implement authentication according to the existing system:

- Send credentials using the required secure mechanism.
- Keep secrets and private credentials out of public frontend configuration.
- Follow the backend's cookie, token, or session requirements.
- Handle expired sessions and unauthorized responses consistently.
- Prevent concurrent refresh races if token refresh exists.
- Avoid infinite retry loops on authentication failures.
- Clear or invalidate session state appropriately on logout or unrecoverable authentication failure.
- Enforce authorization on the backend; frontend route guards and hidden controls are not security boundaries.

Never log passwords, access tokens, refresh tokens, session cookies, or sensitive personal data.

## 5. Error Handling

Normalize errors at an appropriate shared boundary while preserving useful details for feature-specific handling.

Account for relevant cases, including:

- Network failures and timeouts.
- Malformed or unexpected responses.
- Client validation errors.
- Authentication failures (401).
- Authorization failures (403).
- Missing resources (404).
- Rate limiting (429).
- Server failures (5xx).
- Cancellation or aborted requests.

Rules:

- Do not silently swallow errors.
- Do not show raw stack traces or internal server details to end users.
- Preserve field-level validation errors when the backend provides them.
- Give users actionable messages where possible.
- Keep logging useful but redact secrets and sensitive information.
- Do not treat every error as the same generic failure.

## 6. API Contract Discipline

The backend contract is the source of truth for endpoint behavior.

Before implementing an operation, verify as much as possible:

- HTTP method and path.
- Path and query parameters.
- Request body and content type.
- Response body and status codes.
- Authentication requirements.
- Pagination and filtering conventions.
- Validation and error response formats.

Never guess an endpoint or silently change the backend contract.

If frontend and backend disagree:

1. Identify the exact mismatch.
2. Report the evidence.
3. Do not add fragile workarounds without explaining them.
4. Propose the smallest coordinated correction.
5. Change backend behavior only when the task explicitly includes backend work or the user approves it.

## 7. CRUD and Feature Completeness

For each requested resource, implement only the operations required by the task and supported by the backend.

For applicable CRUD features, consider:

- List and detail retrieval.
- Create.
- Update.
- Delete or archive/soft-delete, if supported.
- Search, filtering, sorting, and pagination, if required.

For every operation, verify:

- Correct method, route, and payload.
- Correct handling of response data.
- Loading and pending states.
- Error and validation states.
- Success feedback.
- Cache refresh or state synchronization after mutations.
- Permission behavior.

Do not assume that delete means permanent deletion. Confirm whether the backend uses soft deletion, archival, or another lifecycle.

## 8. File Uploads and Downloads

When files are involved:

- Confirm accepted file types, size limits, and backend field names.
- Use multipart/form-data when required.
- Let the HTTP runtime set multipart boundaries; do not manually set an incomplete multipart Content-Type header.
- Handle upload progress only if supported and useful.
- Validate files on both client and server.
- Handle binary responses and download filenames correctly.
- Never assume that a JSON response is returned from a file endpoint.

## 9. Security and Reliability

Apply security practices appropriate to the stack:

- Use HTTPS in production.
- Never commit secrets or credentials.
- Do not expose server-only environment variables to client code.
- Avoid unsafe logging of request bodies or headers.
- Treat all backend and user-provided data as untrusted.
- Consider CSRF protections when cookie-based authentication is used.
- Respect CORS configuration; do not attempt to bypass it from the client.
- Use timeouts and cancellation where appropriate.
- Retry only safe, appropriate requests; do not blindly retry non-idempotent mutations.
- Avoid duplicate submissions where the user experience or backend requires protection.
- Do not add security mechanisms that conflict with the backend contract.

## 10. Testing and Verification

Use the testing tools already present in the project.

Verify, as applicable:

- API client behavior and error normalization.
- Endpoint mapping and request payloads.
- Authentication and unauthorized behavior.
- Data transformation and validation.
- Query/cache behavior.
- CRUD success and failure paths.
- Loading, empty, and error UI states.
- File upload/download behavior.
- Regression behavior in affected features.

Use mocks for isolated tests, but do not treat mocked success as proof that the real backend contract works.

Run the relevant formatter, linter, type checker, unit/integration tests, and build commands available in the repository. Report commands that could not be run and why.

Never claim that an endpoint was tested against the real backend unless it actually was.

## 11. Implementation Workflow

Follow this workflow for API-related tasks:

### Phase 1 — Understand

- Inspect the project and backend contract.
- Identify existing conventions and reusable infrastructure.
- Identify unknowns and risks.

### Phase 2 — Plan

- Describe the intended layers and affected features.
- Identify files to create or modify.
- Select libraries only when necessary and compatible with the project.
- Keep the plan proportional to the project's size.

### Phase 3 — Implement

- Extend or create the shared transport layer only as needed.
- Implement feature/domain API operations.
- Add or update types and runtime validation where appropriate.
- Connect the data/state layer.
- Connect the UI through that layer.
- Implement loading, empty, error, and success states.

### Phase 4 — Verify

- Test relevant operations.
- Run project checks.
- Review the diff for duplicated logic, unnecessary abstractions, unrelated changes, and security issues.

### Phase 5 — Report

Summarize:

- What changed.
- Which endpoints/features were integrated.
- Which existing conventions or libraries were reused.
- Tests and checks run, with their actual results.
- Any assumptions, missing backend details, or remaining work.

## 12. Rules for AI Coding Agents

These rules are mandatory:

1. Inspect before editing.
2. Adapt to the project's stack; do not force a framework or library.
3. Preserve the existing architecture unless there is a clear, task-relevant reason to improve it.
4. Prefer small, focused, incremental changes.
5. Reuse existing clients, services, hooks, composables, stores, generated types, and utilities when they are sound.
6. Do not create duplicate API clients or competing data-fetching systems.
7. Do not put raw API calls in presentation components when a suitable application/API layer exists.
8. Do not invent endpoints, payloads, response models, or authentication rules.
9. Do not modify unrelated files or reformat the entire project unnecessarily.
10. Do not add dependencies without a concrete need; explain meaningful additions.
11. Do not expose secrets or weaken security to make an integration work.
12. Do not over-engineer small applications.
13. Explain important trade-offs and disclose assumptions.
14. If the requested change conflicts with the existing architecture or backend contract, explain the conflict before making a risky change.

## 13. Definition of Done

An API integration task is complete when all applicable conditions are met:

- The implementation follows the project's stack and conventions.
- API communication is appropriately separated from presentation code.
- Shared transport behavior is not duplicated.
- Feature/domain operations are organized clearly.
- Types and validation reflect the verified backend contract.
- Authentication and authorization behavior match the backend.
- Errors are handled consistently and meaningfully.
- Loading, empty, success, and error states are addressed.
- Mutations keep server data and UI state synchronized.
- Relevant tests and project checks pass, or failures are clearly reported.
- No unrelated architectural changes or unnecessary dependencies were introduced.
- Remaining assumptions and limitations are documented.
