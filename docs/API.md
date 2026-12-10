# API specification

There is no public REST API yet. The app's "API" is three kinds of server entry points.

## 1. Server actions (UI → server)

Defined per module in `src/modules/<m>/actions.ts` with `tenantAction({ input, permission, handler })`.

- Input: validated by a Zod schema from `src/modules/<m>/schemas/`.
- Auth: signed-in user; tenant context resolved server-side (never trusted from the client).
- Output: `ActionResult<T>` (`src/lib/result.ts`):
  - `{ ok: true, data }`
  - `{ ok: false, error: { code, message, fieldErrors? } }`, code ∈ `UNAUTHENTICATED | FORBIDDEN | VALIDATION | NOT_FOUND | CONFLICT | INTERNAL`.
- Mutations that change money or history also write an audit event.

| Action | Module | Permission | Milestone |
|---|---|---|---|
| `signInAction(email, password, next?)` | auth | – | M0 ✅ |
| `createBranch`, `updateBranch` | tenancy | `branch.manage` | M1 |
| `inviteStaff`, `changeStaffRole`, `suspendStaff` | staff | `staff.manage` | M1 |
| `createStation`, `updateStation`, `upsertRatePlan` | stations | `station.manage` / `rate.manage` | M2 |
| `startSession`, `pauseSession`, `resumeSession`, `extendSession`, `endSession` | sessions | `session.operate` | M2 |
| `voidSession` | sessions | `session.void` | M2 |
| `addBillItem`, `applyDiscount`, `recordPayment` | billing | `billing.collect` / `billing.discount[_override]` | M3 |
| `voidBill`, `refundPayment` | billing | `billing.void` | M3 |
| `createBooking`, `cancelBooking` | bookings | `booking.manage` | M4 |
| `upsertCustomer` | crm | `customer.manage` | M4 |
| `closeDay` | reports | `report.financial` | M5 |

## 2. Database RPCs (Postgres functions)

Called via `supabase.rpc()` as the user. Security-definer functions re-check permissions inside.

| Function | Returns | Milestone |
|---|---|---|
| `current_user_permissions(p_tenant_id, p_branch_id?)` | `setof text` | M0 ✅ |
| `record_audit_event(p_tenant_id, p_branch_id, p_action, p_entity_type, p_entity_id, p_before?, p_after?, p_metadata?)` | `bigint` | M0 ✅ |
| `start_session`, `end_session` (computes billed minutes and amount) | session / bill | M2 |
| `record_payment`, `apply_discount`, `void_bill` (ledger + audit in one transaction) | bill | M3 |
| `daily_closing(branch, date)` | report rows | M5 |

## 3. Route handlers (HTTP)

| Method | Path | Auth | Purpose | Milestone |
|---|---|---|---|---|
| GET | `/api/health` | none | Liveness: `{ "status": "ok" }` | M0 ✅ |
| POST | `/auth/sign-out` | session | Ends session, 303 → `/login` | M0 ✅ |
| POST | `/api/webhooks/razorpay` | HMAC signature | Payments/subscriptions, idempotent | M10 |
| POST | `/api/webhooks/n8n` | shared secret + timestamp | Automation callbacks | M9 |
| GET | `/t/[slug]` | public | Tournament pages | M8 |

Webhooks: verify signature before parsing, store raw payload with an idempotency key, process once.
