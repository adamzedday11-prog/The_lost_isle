# Security Specification — The Lost Isle (Firestore)

## 1. Data Invariants
1. **Strict Ownership**: A save document at `/saves/{userId}` can only be read, created, updated, or deleted when `request.auth.uid == userId` and `request.auth.token.email_verified == true`.
2. **No List Enumeration**: Collection `list` on `/saves` is unconditionally denied (`if false`) so no user can enumerate or scrape other players' save documents.
3. **No PII in Saves**: `/saves/{userId}` stores only gameplay progress (coins, XP, islands, tools, inventory, quests, skins). Email addresses and credentials stay solely in Firebase Authentication.
4. **Immutable Ownership & Timestamps**: `ownerId` and `createdAt` cannot change after creation; `createdAt == request.time` on create and `updatedAt == request.time` on create/update.
5. **Strict Schema & Bounds**: Unknown shadow fields are rejected via `keys().hasAll(...) && keys().hasOnly(...)` on create and `diff().affectedKeys().hasOnly(...)` on update. All strings, numbers, maps, and arrays enforce explicit type and boundary limits.

## 2. Dirty Dozen Payloads (Must All Return `PERMISSION_DENIED`)
1. Unauthenticated read or write to `/saves/user123`.
2. Authenticated user `alice` trying to `get` `/saves/bob`.
3. Authenticated user attempting to `list` `/saves`.
4. Unverified email user (`email_verified: false`) attempting to create or update `/saves/{ownUid}`.
5. Create with spoofed `ownerId` (`ownerId: "bob"` inside `/saves/alice`).
6. Create with extra shadow field (`isAdmin: true` or `role: "owner"`).
7. Create with invalid document ID containing illegal characters (`user$bad!`).
8. Create or update with negative or oversized `coins` (`-10` or `999999999999`).
9. Create or update with forged client `createdAt` or `updatedAt` timestamp (not `request.time`).
10. Update changing immutable `ownerId` or `createdAt`.
11. Update setting `equippedSkin` to an unknown skin ID (`"god_mode_skin"`) or invalid type (`coins: "1000"`).
12. Create or update with oversized array (`unlockedIslands` with 13+ items or `name` > 18 chars).
