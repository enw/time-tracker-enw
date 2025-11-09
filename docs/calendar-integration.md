# Calendar Integration Blueprint

This document outlines the OAuth and sync pipeline for connecting Google and Microsoft calendars using Cloudflare Workers + Queues.

## OAuth Flow

1. **Start Authorization**
   - Frontend calls `POST /api/integrations/calendar/authorize` with provider (`google` or `microsoft`) and redirect URI.
   - Worker generates PKCE verifier, state nonce, stores both in `SESSIONS` keyed by user.
   - Worker responds with provider auth URL.

2. **Callback Handler**
   - Route: `GET /oauth/callback/calendar`.
   - Validates `state` against KV entry, exchanges authorization code for tokens via provider REST API.
   - Encrypts refresh token using `env.JWT_SECRET` (or dedicated key) and stores in `calendar_sources` (D1) with `sync_cursor = NULL`.
   - Enqueues a `CalendarSyncJob` on `CALENDAR_SYNC_QUEUE` to perform initial sync.

3. **Token Refresh**
   - Queue consumer refreshes tokens when API responses indicate expiration.
   - Updated tokens persisted back to D1 (encrypted).

## Queue Architecture

```
Worker (HTTP) -> CALENDAR_SYNC_QUEUE -> CalendarSync Consumer (same Worker)
```

- **Producer payload**
  ```json
  {
    "calendarSourceId": "cal_123",
    "provider": "google",
    "workspaceId": "ws_001",
    "userId": "usr_001",
    "cursor": null,
    "mode": "full" // or "delta"
  }
  ```
- **Batch size**: up to 50 messages.
- **Retry policy**: max 5 attempts, exponential backoff, DLQ enabled.

## Sync Consumer Steps

1. Fetch calendar source & decrypted credentials from D1.
2. If `mode === 'full'`, fetch events for trailing 30 days. Otherwise use `sync_cursor` for delta API.
3. Normalize events into internal shape:
   ```json
   {
     "id": "external-id",
     "title": "Design Review",
     "start": "2025-04-21T09:00:00Z",
     "end": "2025-04-21T09:30:00Z",
     "updatedAt": "2025-04-20T18:33:00Z"
   }
   ```
4. Upsert into `calendar_events` table (future table) and create `entry_sources` rows with type `calendar`.
5. Write processed event IDs to KV cache to prevent duplicates (TTL 48h).
6. Store new `sync_cursor` and `last_synced_at` in `calendar_sources`.

### Error Handling

- On HTTP 401/403: mark `calendar_sources.status = 'error'`, enqueue a smaller job that triggers token refresh and notifies user via email (future).
- On transient network errors: throw to requeue.
- Log structured errors to Workers Logs + Analytics Engine.

## Scheduled Maintenance

- Cron trigger (`*/30 * * * *`) enqueues delta sync jobs for all active calendars.
- Separate cron daily to purge expired KV states and clean `calendar_events` older than retention window.

## Security Considerations

- Store PKCE secrets and states in KV with 15-minute TTL.
- Encrypt refresh tokens with environment-specific key (Workers secret).
- Limit OAuth redirect domain to trusted production + preview hosts.
- Use `fetch` with provider base URLs allow-listed in `wrangler.jsonc` (when egress controls available).

---

This blueprint informs future implementation of `/api/integrations/calendar/*` routes and the `CALENDAR_SYNC_QUEUE` consumer logic.


