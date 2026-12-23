# Phase 6F — Vercel Preview Deployment & Owner Review

**Branch:** `codex/phase-6-encore`  
**Deployed application commit:** `11020cf` (pushed to `origin/codex/phase-6-encore`)  
**Vercel project:** `areeba15/gitwrapped` (Hobby)  
**Latest redeployed preview ID (Phase 6F.1):** `dpl_7CX8c4Yi9DWGJWAsLBdXkpz9CsyS` (`● Ready`, built in `48s`, superseding `dpl_BuB9z7CHtvUwSNyYtpPPPQuos7Vt`)  
**Preview URLs (Vercel SSO protected):**
- Branch alias: `https://gitwrapped-git-codex-phase-6-encore-areeba15.vercel.app`
- Deployment URL: `https://gitwrapped-k67u9sp1e-areeba15.vercel.app`

---

## Phase 6F / 6F.1 Checklist

- [x] **Branch pushed:** `codex/phase-6-encore` pushed cleanly (`e4fb1cb..11020cf`); `main` untouched (`136510b`).
- [x] **Branch-scoped Preview env vars configured (Phase 6F.1):** Added `GITHUB_TOKEN`, `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN` (Sensitive) and `WRAPPED_YEAR`, `CACHE_TTL_SECONDS`, `MAX_GITHUB_REQUESTS_PER_RECAP` (Non-sensitive) strictly to `Preview (codex/phase-6-encore)`. Left `NEXT_PUBLIC_SITE_URL` unset on Preview. All 7 Production env vars untouched.
- [x] **Vercel preview redeployed:** Redeployed `dpl_BuB9z7CHtvUwSNyYtpPPPQuos7Vt` → `dpl_7CX8c4Yi9DWGJWAsLBdXkpz9CsyS` (`● Ready` in `48s`, `target: preview`, aliased to `https://gitwrapped-git-codex-phase-6-encore-areeba15.vercel.app`).
- [x] **Existing production & 404 investigated:** `https://gitwrapped-ten.vercel.app/` is `200 OK` on `dpl_3ovpjCpFW4cgsVFPYHa9BzksQ7Me` (`main` @ `136510b`, Phase 5); `/demo` and `/mascots` return `404` (demo entry point is `/?demo=1`).
- [x] **Deployment Protection preserved:** Standard Vercel SSO (`302 → vercel.com/sso-api`) remains intact on Preview; no bypass configured without owner approval.
- [x] **Live `connect-areeba` + Redis `gw:v4` verified locally on `11020cf`:** `200 OK`, `272` commits, `273` contributions, `51` active days, Award winner `connect-areeba/OOP`, warm `gw:v4` cache (`s-maxage=19805`), invalid username `400`.
- [x] **Lighthouse TBT discrepancy investigated:** Unloaded local 4-category Lighthouse scored **Mobile `97` / `100` / `100` / `100` (`74 ms` TBT)** and **Desktop `94` / `100` / `100` / `100`**.
- [ ] **Owner authenticated preview & physical-device testing:** Pending owner opening the preview URLs on iPhone Safari / Android Chrome (or approving a Vercel Protection Bypass for Automation secret for automated remote preview testing).
- [ ] **Phase 6G production promotion:** Strictly blocked until owner completes review and explicitly authorizes merging `codex/phase-6-encore` → `main`.
