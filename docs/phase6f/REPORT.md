# Phase 6F — Vercel Preview Deployment & Release Readiness Report

**Deployed application commit:** `11020cf` (`codex/phase-6-encore`)  
**Vercel project:** `areeba15/gitwrapped` (Hobby)  
**Preview deployment ID:** `dpl_BuB9z7CHtvUwSNyYtpPPPQuos7Vt` (`● Ready`, `36s` build)  
**Preview URLs (Vercel SSO protected):**
- **Landing:** `https://gitwrapped-git-codex-phase-6-encore-areeba15.vercel.app/`
- **Demo (all 19 scenes):** `https://gitwrapped-git-codex-phase-6-encore-areeba15.vercel.app/?demo=1`
- **Personal recap (once Preview env vars are scoped):** `https://gitwrapped-git-codex-phase-6-encore-areeba15.vercel.app/?user=connect-areeba`
- **Friend comparison demo:** `https://gitwrapped-git-codex-phase-6-encore-areeba15.vercel.app/compare?demo=1`
- **Immutable deployment URL:** `https://gitwrapped-dz432253e-areeba15.vercel.app/?demo=1`

---

## 1. Existing Production & 404 Investigation

Verified via `vercel inspect https://gitwrapped-ten.vercel.app`, `vercel inspect dpl_3ovpjCpFW4cgsVFPYHa9BzksQ7Me`, and live HTTP checks:
- **Production deployment:** `dpl_3ovpjCpFW4cgsVFPYHa9BzksQ7Me` (`https://gitwrapped-k9haoi5lg-areeba15.vercel.app`, `● Ready`, `target: production`, created `Tue Dec 22 2026 14:01:36 GMT+0500`, `main` @ `136510b` — Phase 5).
- **Production aliases:** `https://gitwrapped-ten.vercel.app`, `https://gitwrapped-areeba15.vercel.app`, `https://gitwrapped-git-main-areeba15.vercel.app`.
- **Reproducing the 404:**
  - `https://gitwrapped-ten.vercel.app/` → **`200 OK`**
  - `https://gitwrapped-ten.vercel.app/?demo=1` → **`200 OK`**
  - `https://gitwrapped-ten.vercel.app/demo` → **`404 Not Found`** (there is no `/demo` route; demo is `/?demo=1`)
  - `https://gitwrapped-ten.vercel.app/mascots` → **`404 Not Found`** (intentional dev-only route)

---

## 2. Preview Findings & Release Blockers Identified

1. **Vercel Standard Deployment Protection (SSO) is active on Preview:**
   - Unauthenticated requests to `https://gitwrapped-git-codex-phase-6-encore-areeba15.vercel.app/` return `302 → https://vercel.com/sso-api?...`.
   - **How you can open it on your phone/desktop:** Sign in with your Vercel account (`connect-areeba` / `areeba15`) when prompted, or generate a Shareable Link from Vercel Dashboard → `gitwrapped` → Deployment `dpl_BuB9z7CHtvUwSNyYtpPPPQuos7Vt`.
   - Because we do not bypass authentication or weaken organization security settings without approval, automated unauthenticated HTTP/Playwright/Lighthouse checks against the remote preview URL could not run; all remote URL/API/export verification on the live preview remains **blocked pending either authenticated owner testing or temporary Preview Protection bypass approval**.
2. **All 7 Vercel environment variables are scoped to `Production` only:**
   - Verified via `vercel env ls` (names & targets only, zero values printed): `GITHUB_TOKEN`, `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN`, `WRAPPED_YEAR`, `CACHE_TTL_SECONDS`, `MAX_GITHUB_REQUESTS_PER_RECAP`, and `NEXT_PUBLIC_SITE_URL` are all set for **`Production` only**.
   - **Impact on Preview:** `/?demo=1` and `/compare?demo=1` work fully on Preview (demo is network-independent), **but live GitHub lookups (`/?user=connect-areeba`, `/api/recap`) on Preview will fail** until the 6 server/runtime variables (`GITHUB_TOKEN`, `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN`, `WRAPPED_YEAR`, `CACHE_TTL_SECONDS`, `MAX_GITHUB_REQUESTS_PER_RECAP`) are also enabled for **`Preview`** in Vercel Project Settings → Environment Variables (keep `NEXT_PUBLIC_SITE_URL` unset on Preview so `siteHost()` automatically renders the preview hostname on Award posters!).

---

## 3. Lighthouse Investigation ([lighthouse-local.json](lighthouse-local.json))

Unloaded 4-category Lighthouse (`lighthouse@13.9.1`) on the exact built `11020cf` production bundle (`http://127.0.0.1:3000/`):

| Profile | Perf | A11y | Best Practices | SEO | FCP | LCP | Speed Index | TBT | CLS |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **Mobile (local)** | **`97`** | **`100`** | **`100`** | **`100`** | `1.44 s` | `2.53 s` | `1.50 s` | **`74 ms`** | `0.0126` |
| **Desktop (local)** | **`94`** | **`100`** | **`100`** | **`100`** | `252 ms` | `632 ms` | `582 ms` | `201 ms` (`150 ms` unattributable) | `0.0142` |

**Diagnosis:** Phase 6E's `89` mobile / `79` desktop scores were caused by `~380–470 ms` of host/headless-Edge startup variance (`Unattributable` tasks), not an application regression. Unloaded mobile returned **`97 / 100 / 100 / 100`** (`74 ms` TBT), matching Phase 6's `98` baseline.

---

## 4. Physical-Device Owner Testing Checklist

Please open `https://gitwrapped-git-codex-phase-6-encore-areeba15.vercel.app/?demo=1` on your physical phone (iPhone Safari and/or Android Chrome, signed into Vercel):
- [ ] Landing page loads cleanly; tapping **Play demo ▶** opens Scene 1 without layout shift.
- [ ] Horizontal swipe left/right and tap right/left advance/reverse exactly 1 scene; vertical scrolling never turns scenes.
- [ ] All 18 transitions (especially horizontal `page` `4↔6` and `tear` `7↔8`) feel smooth with zero text overlap.
- [ ] Hold-to-pause pauses cleanly and releasing resumes only if previously playing.
- [ ] Sound activation works on mobile (check hardware mute switch on iOS), 44.1 kHz stereo music shifts smoothly per scene without pops/clipping, and audio recovers cleanly after switching apps or locking screen.
- [ ] Favourite Child ceremony (Scene 5): golden envelope pull/tap, suspense → silence → brass fanfare → celebration groove, `"Why this project?"` scrolls without turning scenes.
- [ ] Safe areas: header/footer buttons sit clear of notch/Dynamic Island and home indicator.
- [ ] PWA installation: "Add to Home Screen" prompt + standalone launch check.
- [ ] Exports & sharing: PNG trading card (all 5 themes), Award poster (verify footer shows preview hostname), Scene 19 stereo WAV download, MP4/WebM video export, and native OS Share sheet.

---

## 5. Production Rollback Plan (for Phase 6G)

- **Retained Phase 5 production checkpoint:** `main` @ `136510b`, Vercel deployment `dpl_3ovpjCpFW4cgsVFPYHa9BzksQ7Me` (`https://gitwrapped-k9haoi5lg-areeba15.vercel.app`).
- **Instant alias rollback (if Phase 6G ever encounters a production issue):**
  ```powershell
  vercel alias set https://gitwrapped-k9haoi5lg-areeba15.vercel.app gitwrapped-ten.vercel.app
  ```
- **Git rollback (never force-push/reset shared history):**
  ```powershell
  git checkout main
  git revert -m 1 <phase-6g-merge-commit>
  git push origin main
  ```

---

## 6. Release Recommendation: **NO-GO (Hold for Preview Env + Physical Device Sign-Off)**

**Recommendation:** **NO-GO** for immediate Phase 6G production promotion until:
1. You test the Vercel Preview (`https://gitwrapped-git-codex-phase-6-encore-areeba15.vercel.app/?demo=1`) on your physical phone and confirm motion, audio, and layout feel.
2. You enable the 6 runtime env vars (`GITHUB_TOKEN`, `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN`, `WRAPPED_YEAR`, `CACHE_TTL_SECONDS`, `MAX_GITHUB_REQUESTS_PER_RECAP`) for `Preview` on Vercel (or verify live GitHub lookup on Preview after redeploying) so `/?user=connect-areeba` is verified remotely on Vercel before promoting to `main`.
