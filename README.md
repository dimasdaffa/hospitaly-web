# Hospitaly Admin

Internal admin panel for RS Permata Sehat. Admins can find appointments by patient, doctor, or reference, then review bookings and cancellation requests. The Doctors page supports search, pagination, creating doctor accounts, editing profiles, and uploading JPEG or PNG photos up to 3 MB. Removing a directory profile requires confirmation. Vapor protects profiles referenced by appointments, schedules, or clinical notes. The panel uses the same Vapor API as the Hospitaly iOS app.

## Run locally

Start the Vapor stack and confirm that its health endpoint is available at `http://127.0.0.1:8081/health`. From this directory, run:

```sh
bun install
bun run dev --port 3001
```

Open [http://localhost:3001](http://localhost:3001) and sign in using an existing Vapor admin account. Port 3001 avoids the Grafana port from the backend stack.

For another environment, set `HOSPITALY_API_BASE_URL` in `.env.local` to the Vapor server origin. Run the deployed panel over HTTPS. The admin session cookie is marked secure in production.

## Checks

```sh
bun run lint
bun run build
```
