# Istapio

React and TypeScript job directory with a Vite frontend. Use Node 24 and npm.

1. Run `npm ci --legacy-peer-deps`.
2. Set `VITE_API_URL` in a local .env file to the API base including /api/ and a trailing slash. The API must allow the frontend origin.
3. Run `npm run dev`. Configure production hosting to serve index.html for client routes.
4. Run `npm run lint` and `npm test`. Tests build the app and run a local preview with mocked API responses in headless Edge. Set BROWSER_CHANNEL=chrome for installed Chrome.

## Development

Create an issue and branch from develop for each task. Merge tested branches into develop only. Leave main unchanged.

## Integration notes

Sessions use tab-scoped sessionStorage. Saved job IDs are local to the browser. The server must authorize every privileged request. Admin UI roles are Admin, Administrator and SuperAdmin. Entity links use IDs. Reset email links should point to /reset-password?email=...&token=... with encoded query values.

The published API does not expose applicant submissions, user administration or payments. Both company list endpoints returned HTTP 400 during integration. New jobs depend on company selection. Verify real account, email delivery and write operations in staging before release.
