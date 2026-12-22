# Security Spec — Usta Tavacı Admin Panel & Dynamic Menu

## Data Invariants
1. **Single Admin Identity**: Only Google-authenticated users with `email_verified == true` and `email.lower() == 'tavaciusta2@gmail.com'` can create, update, or delete categories, menu items, or catalog metadata, or view inactive records.
2. **Public Catalog Scoping**: Unauthenticated visitors and non-admin signed-in users can only read/list `categories` and `menuItems` where `isActive == true`, and read `meta/catalog`.
3. **Referential Integrity**: Every `menuItems/{itemId}` document on create/update must reference an existing `/categories/{category}` document (checked via `exists()`).
4. **No Shadow Fields / Type Poisoning**: All creates enforce `hasAll` + `hasOnly`, all updates enforce `affectedKeys().hasOnly(...)` wrapped by `isValidCategory` / `isValidMenuItem` / `isValidCatalogMeta`.
5. **Safe Image URLs**: `image` fields must start with `https://`, `http://`, or `/` (blocking `javascript:` and `data:`), and never exceed 600 chars.
6. **Temporal & ID Integrity**: All document IDs match `^[a-zA-Z0-9_\-]+$` (<= 80 chars), `createdAt` equals `request.time` on create and is immutable on update, `updatedAt` equals `request.time` on create and update.
7. **Storage Safety**: Only verified `tavaciusta2@gmail.com` may write/delete files under `menu-images/**`, strictly restricted to `image/jpeg`, `image/png`, or `image/webp` and `<= 5 MB`.

## Dirty Dozen Adversarial Payloads (All Must Return `PERMISSION_DENIED`)
1. Anonymous user creates a menu item in `/menuItems/hack-1`.
2. Non-admin Google account (`attacker@gmail.com`, `email_verified: true`) updates price of `/menuItems/kilis-tava`.
3. Spoofed unverified admin (`tavaciusta2@gmail.com`, `email_verified: false`) creates a category.
4. Anonymous user executes unbounded `list` on `/menuItems` without `where('isActive', '==', true)`.
5. Non-admin signed-in user attempts `get` on an inactive menu item (`isActive: false`).
6. Admin creates a menu item with a ghost field `{ isFeaturedHack: true }`.
7. Admin creates a menu item with negative price `{ price: -50 }`.
8. Admin creates a menu item with `javascript:alert(1)` in `image`.
9. Admin creates a menu item referencing non-existent category `'ghost-cat'`.
10. Admin attempts to change immutable `createdAt` during an update.
11. Admin creates a document with invalid ID containing spaces/slashes or > 128 chars.
12. Admin writes client-forged `updatedAt` timestamp instead of `request.time`.
