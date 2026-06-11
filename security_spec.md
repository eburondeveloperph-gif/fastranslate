# Security Specification for Fast AI Translator

## Data Invariants
- A User document must have an ID matching the authenticated user's UID.
- A Translation document must belong to a valid User.
- Translations are stored in a subcollection under a User to strictly enforce ownership.
- Users can only read and write their own documents.

## The "Dirty Dozen" Payloads (Deny Cases)
1. Creating a User document for a different UID.
2. Updating a User's `email` or `id` after creation (immutability).
3. Injecting a massive string (>1KB) into `displayName`.
4. Creating a Translation for a different user.
5. Reading another user's profile.
6. Reading another user's translation history.
7. Updating a translation's `userId` or `id`.
8. Injecting a massive string into a translation's `text` field.
9. Modifying `updatedAt` to a past timestamp instead of `request.time`.
10. Deleting another user's profile.
11. Deleting another user's translations.
12. Creating a user without being authenticated.

## Role Definition
- Standard User: Can read/write their own data.
- Admin (eburondeveloperph@gmail.com): Added as admin if the feature is implemented, but current scope is standard users.
