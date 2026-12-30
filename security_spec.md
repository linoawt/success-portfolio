# Security Specification — Portfolio CMS & Private Admin Inbox

## 1. Roles & Trust Boundary
- **Public Visitor (Unauthenticated or non-owner signed-in)**:
  - May `get` and `list` published non-PII content in `siteSettings`, `projects`, `skills`, `ventures`, and `experience`.
  - May `create` a single validated document in `inquiries` with initial `status == 'new'`, empty `adminNote`, and server-assigned timestamps (`request.time`).
  - May **never** read, list, update, or delete `inquiries`.
  - May **never** create, update, or delete any CMS content collection.
- **Verified Owner Admin (`azibapusuccess@gmail.com`)**:
  - Verified strictly via `request.auth != null && request.auth.token.email_verified == true && request.auth.token.email.lower() == 'azibapusuccess@gmail.com'`.
  - May manage `siteSettings/main` (update/create only, no delete), CRUD `projects`, `skills`, `ventures`, `experience`, and read/list/update status+notes/delete `inquiries`.

## 2. Invariants & Anti-Tampering Guarantees
- Default-deny catch-all rule (`match /{document=**} { allow read, write: if false; }`) sits at the top of the ruleset.
- Document IDs are bounded and match `^[a-zA-Z0-9_-]+$` (1–128 chars).
- Every `create` checks exact required keys via `keys().hasAll(...)` and `keys().hasOnly(...)` — no undeclared payload injection.
- Every `update` restricts mutable keys via `diff(resource.data).affectedKeys().hasOnly(...)`, preserving `createdAt` on all entities and preserving sender fields (`name`, `email`, `discipline`, `message`) on `inquiries`.
- Timestamps (`createdAt`, `updatedAt`) must equal `request.time`.
- URLs (`portraitUrl`, `studioImageUrl`, `imageUrl`) must be empty, `https://`, `http://`, or relative `/...` paths — blocking `javascript:`, `data:`, and `vbscript:` schemes.
- Array fields enforce bounded item counts and element type/length guards.
- Admin dashboard route (`/studio-vault-7k9p2m`) is completely unlinked from the public DOM, navbar, footer, and metadata. Real protection is enforced server-side by Firestore Security Rules and verified Google Auth — route obscurity is defense-in-depth only.

## 3. Dirty Dozen Attack Scenarios (Must All Fail)
1. Unauthenticated `list` or `get` on `/inquiries` → **DENIED**.
2. Unauthenticated `update` or `delete` on `/projects/{id}` → **DENIED**.
3. Signed-in user with different Gmail (e.g. `attacker@gmail.com`) attempting admin writes or inquiry reads → **DENIED**.
4. Signed-in user with matching email but `email_verified == false` → **DENIED**.
5. Public `create` on `/inquiries` with `status: 'replied'` or non-empty `adminNote` → **DENIED**.
6. Public `create` on `/inquiries` with extra injected field (`isAdmin: true`) → **DENIED**.
7. Public `create` on `/inquiries` with forged past `createdAt` timestamp → **DENIED**.
8. Public `create` on `/inquiries` with oversized `message` (> 4000 chars) or invalid email → **DENIED**.
9. Admin `update` on `/inquiries/{id}` mutating original sender `message` or `email` → **DENIED**.
10. Admin `create` on `/projects/{id}` with `imageUrl: "javascript:alert(1)"` → **DENIED**.
11. Admin `delete` on `/siteSettings/main` → **DENIED**.
12. Any read or write to an undeclared collection (e.g. `/users/123` or `/admins/123`) → **DENIED**.
