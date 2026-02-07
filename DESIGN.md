## 1. How did you ensure idempotency?

- `POST /sessions` uses Mongo `findOneAndUpdate` with `upsert` and `$setOnInsert` keyed by `sessionId`, so concurrent or repeated calls return the same session.
- `POST /sessions/:sessionId/events` uses a unique index on `(sessionId, eventId)`; duplicate requests either create once or hit duplicate-key and return the existing event.
- `POST /sessions/:sessionId/complete` is idempotent by design: it always sets `status=completed` and `endedAt` if the session exists; calling it again does not change behavior semantically.

## 2. How does your design behave under concurrent requests?

- Mongo upserts and unique indexes provide atomicity for session creation and event insertion under concurrent requests.
- There is no in-process locking; multiple app instances can safely handle traffic because consistency is enforced at the database level.
- Reads (get session + events) are simple queries and tolerate slightly stale data in case of race conditions, which is acceptable for this assignment.

## 3. What MongoDB indexes did you choose and why?

- `conversation_sessions`:
  - `{ sessionId: 1 }` unique: fast lookups and idempotent creation.
  - `{ status: 1, startedAt: -1 }`: efficient querying of sessions by status and recency.
  - `{ startedAt: -1 }`: supports simple time-based queries.
- `conversation_events`:
  - `{ sessionId: 1, eventId: 1 }` unique: enforces event idempotency.
  - `{ sessionId: 1, timestamp: 1, _id: 1 }`: ordered retrieval by time per session with pagination.

## 4. How would you scale this system for millions of sessions per day?

- Horizontally scale the NestJS service behind a load balancer; the design is stateless.
- Use a MongoDB replica set or sharded cluster, sharding by `sessionId` to distribute sessions and events.
- Move events to their own cluster or database if volume grows faster than sessions.
- Introduce time-to-live (TTL) or archival for old sessions/events to control collection size.

## 5. What did you intentionally keep out of scope, and why?

- No authentication/authorization as explicitly out of scope.
- No background jobs or queues (no async processing, retries, or event streaming) to keep the design simple.
- No complex filtering, search, or analytics APIs; only endpoints required in the assignment are implemented.
- Minimal validation on `payload` and `metadata` (treated as generic JSON) to avoid over-specifying the domain.
