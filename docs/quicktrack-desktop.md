# Quicktrack Desktop & Automatic Tracking API

Defines contracts between the desktop helper app and the Cloudflare Worker backend.

## Device Registration

- **Endpoint**: `POST /api/devices`
- **Headers**: `Authorization: Bearer <user JWT>`
- **Body**:
  ```json
  { "deviceName": "MacBook Pro", "platform": "macos" }
  ```
- **Response**:
  ```json
  {
    "deviceId": "dev_123",
    "deviceKey": "cf_do_not_share_secret",
    "expiresAt": "2025-06-01T00:00:00Z"
  }
  ```
- Worker stores device credentials in `KV` (`SESSIONS` namespace) with device-specific scopes and expiration. The desktop agent uses `deviceKey` for subsequent requests (HMAC header or Bearer token).

## Quicktrack Timer Control

- **Start timer**
  - Endpoint: `POST /api/quicktrack/start`
  - Headers: `X-Device-Id`, `X-Device-Key`
  - Body:
    ```json
    {
      "label": "Design sprint",
      "projectId": "proj_123",
      "startedAt": 1713729900000
    }
    ```
  - Worker validates device key, forwards to `TimerHub` Durable Object (same payload as web).

- **Stop timer**
  - Endpoint: `POST /api/quicktrack/stop`
  - No body required; Worker triggers DO `stop` same as web.

- **Live status polling**
  - Endpoint: `GET /api/quicktrack/status`
  - Returns active timer metadata from DO (`TimerHub`).
  - Desktop can poll every 10 seconds to update menu bar UI.

## Automatic App Activity Ingestion

- **Endpoint**: `POST /api/activity`
- **Headers**: `X-Device-Id`, `X-Device-Key`
- **Body**:
  ```json
  {
    "events": [
      {
        "sourceApp": "Figma",
        "windowTitle": "Landing Page v3",
        "startedAt": "2025-04-21T11:15:00Z",
        "endedAt": "2025-04-21T12:30:00Z",
        "confidence": 0.82
      }
    ]
  }
  ```
- Worker enqueues each event onto `ACTIVITY_QUEUE` with metadata (`deviceId`, `userId`, `workspaceId`).

### Queue Consumer Responsibilities

1. Deduplicate events using `(userId, startedAt, sourceApp, windowTitle)` fingerprint in KV (TTL 24h).
2. Persist to `auto_context_events` (D1).
3. Optionally run heuristics (e.g., merging contiguous events).
4. Notify user via WebSocket (TimerHub) that new suggestions are available.

## Shortcut Configuration

- **Endpoint**: `PUT /api/quicktrack/shortcut`
- Body:
  ```json
  { "shortcut": "Ctrl+Shift+Q" }
  ```
- Saves config in D1 (`devices` table future) and returns to desktop app. Allows remote updates.

## Security Model

- Device keys scoped to user; stored hashed in D1 and cached in KV.
- Rate limiting: Worker enforces per-device quota (e.g., max 120 activity posts/hour).
- All payloads validated (length, timestamps) to avoid unbounded storage.
- Desktop logs minimal data (window titles) and allows user to filter blocked apps before sending.

## Future Enhancements

- WebSocket channel from Worker to desktop for push notifications.
- Activity classification service (Workers AI) invoked from queue consumer.
- Device heartbeat endpoint for presence detection.

---

Use this contract when building the desktop helper and corresponding Worker routes/queues.


