# MIRA Blooms Security Specification (Phase 0)

## 1. Data Invariants
1. **Default Deny**: All unmatched paths under `/databases/{database}/documents` are denied.
2. **Write-Only Admin Authorization (`/adminWrites/{writeId}`)**:
   - `allow read: if false;` — nobody can ever read passcode tickets.
   - Only `create` is allowed when `passcode` matches the Beheringspaneel password and `createdAt == request.time`.
   - Every admin mutation on `siteConfig/main`, `siteMedia/{mediaId}`, and `reviews/{reviewId}` (hiding) must atomically reference a matching `lastWriteId` verified via `getAfter(/databases/$(database)/documents/adminWrites/$(lastWriteId))`.
3. **Site Configuration (`/siteConfig/main`)**:
   - Only `docId == 'main'` can be read publicly for storefront rendering (`allow list: if false`).
   - Only requests accompanied by a valid atomic `adminWrites` ticket may create or update `/siteConfig/main`.
   - `logoSrc` and `aboutPhotoSrc` are strictly bounded to `<= 300` characters so uploaded images live in `/siteMedia/{mediaId}`.
4. **Site Media (`/siteMedia/{mediaId}`)**:
   - Only requests accompanied by a valid atomic `adminWrites` ticket may create or update media documents.
   - `dataUrl` must begin with `data:image/(jpeg|jpg|png|webp|gif);base64,` and stay within `10..500000` characters.
   - `allow list` strictly requires `resource.data.active == true`.
5. **Customer Reviews (`/reviews/{reviewId}`)**:
   - Public storefront may read visible reviews (`resource.data.visible == true`).
   - Public visitors may create reviews (`visible == true`, `createdAt == request.time`, strict key/size checks).
   - Only requests accompanied by a valid atomic `adminWrites` ticket may hide (`visible: false`) a review.

## 2. "Dirty Dozen" Adversarial Payloads (All Must Return PERMISSION_DENIED)
1. **Reading `/adminWrites/{writeId}`**: Any `get`/`list` attempt on `/adminWrites` -> DENIED.
2. **Forged Config Write Without Ticket**: Writing `/siteConfig/main` without a matching `adminWrites` batch -> DENIED.
3. **Wrong Passcode in `/adminWrites`**: Creating ticket with invalid passcode -> DENIED.
4. **Reusing Old Write Ticket**: Updating `/siteConfig/main` with an old `writeId` whose `createdAt != request.time` -> DENIED.
5. **Shadow Field Injection on `siteConfig/main`**: Payload includes ghost field `isVerified: true` -> DENIED.
6. **Oversized Base64 Image Inside `siteConfig/main`**: Putting raw 200KB `data:image/...` in `aboutPhotoSrc` -> DENIED.
7. **Media ID Poisoning**: Creating `/siteMedia/invalid$id!` -> DENIED.
8. **SVG / Script Data URL in `/siteMedia`**: Sending `data:image/svg+xml;base64,...` -> DENIED.
9. **Media Size Exhaustion**: Sending `dataUrl` > 500,000 chars -> DENIED.
10. **Review Visibility Tampering on Create**: Creating `/reviews/r1` with `visible: false` -> DENIED.
11. **Review Shadow Field Injection**: Creating `/reviews/r1` with extra key -> DENIED.
12. **Unauthorized Review Deletion/Editing**: Attempting `deleteDoc(/reviews/r1)` or editing `text` -> DENIED.
