# GK Language Academy — Security Specification

## Data Invariants
1. Default-deny catch-all rule rejects all unmatched paths.
2. Only verified owner accounts (`eyobdegefaw1424@gmail.com`, `gklanguages1st@gmail.com` with `email_verified == true`) hold full administrative access, staff role management, and activity log reads.
3. Authorized staff accounts in `staff_users/{staffKey}` gain access strictly to modules present in their `permissions` array while `active == true` and `email_verified == true`.
4. Public visitors can read only approved/published content (`announcements` where `status == 'published'`, `events` where `status != 'archived'`, `testimonials` where `status == 'approved'`, `gallery` where `permissionConfirmed == true`).
5. Visitor PII submitted to `contact_messages` is strictly write-only for the public (`isRead == false`, `isArchived == false`) and readable/manageable only by owners or staff with `messages` permission.
6. All document IDs enforce `^[a-zA-Z0-9_\-]+$` (max 128 chars) and all strings enforce strict `.size()` limits to prevent storage exhaustion.
7. Every create checks `hasAll` + `hasOnly` to block shadow fields; every update checks `isValid[Entity]`.

## Dirty Dozen Test Payloads (Expected: PERMISSION_DENIED)
1. Unauthenticated read on `/contact_messages/msg-1`.
2. Unauthenticated list on `/staff_users`.
3. Public contact message create with `isRead: true` (forged state).
4. Public contact message create with shadow field `{ adminNote: "injected" }`.
5. Unauthenticated create on `/courses/hack`.
6. Unverified email (`email_verified: false`) attempting owner write to `/public_settings/site`.
7. Staff user without `staff` permission attempting to elevate own permissions in `/staff_users/{id}`.
8. Staff user without `testimonials` permission attempting to approve `/testimonials/t-1`.
9. Unauthenticated read on draft announcement (`/announcements/draft-1` with `status: 'draft'`).
10. Unauthenticated list on pending testimonial (`/testimonials` where `status == 'pending'`).
11. Gallery upload with `permissionConfirmed: false`.
12. Document ID containing invalid characters or >128 bytes (`/courses/../../evil`).
