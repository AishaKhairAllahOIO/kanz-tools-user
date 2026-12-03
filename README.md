# Kanz Tools - User

Client application built with React, TypeScript, Vite, TanStack Query, Axios, and Zod.

## API contract

`docs/Kanz-Tools-User-Endpoints.yaml` is the source of truth for supported user API operations.
Set `VITE_API_BASE_URL` to the API root ending in `/api/v1` (for example,
`http://localhost:3000/api/v1`).

Operations are organized by feature under `src/features`, with shared transport and error
handling in `src/shared/api`. Request and response schemas are validated at the API boundary
where the contract defines them.

The current specification does not define unit/package response schemas or cart request and
response schemas. Those catalog and booking screens are therefore available only with
`VITE_USE_MOCK=true`; live requests for these incomplete contracts are blocked. API features
not present in the user specification are not registered as application routes and cannot
send requests.

## Commands

- `npm run dev` - start the Vite development server
- `npm run build` - type-check and create a production build
- `npm run lint` - lint the project
