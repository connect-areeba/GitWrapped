# Phase 6F — Vercel Preview Deployment & Owner Review

**Branch:** `codex/phase-6-encore`  
**Deployed application commit:** `11020cf` (pushed to `origin/codex/phase-6-encore`)  
**Vercel project:** `areeba15/gitwrapped` (Hobby)  
**Preview deployment ID:** `dpl_BuB9z7CHtvUwSNyYtpPPPQuos7Vt` (`● Ready`, built in `36s`)  
**Preview URLs:**
- Branch alias: `https://gitwrapped-git-codex-phase-6-encore-areeba15.vercel.app`
- Deployment URL: `https://gitwrapped-dz432253e-areeba15.vercel.app`

---

## Phase 6F Checklist

- [x] **Branch pushed:** `codex/phase-6-encore` pushed cleanly (`e4fb1cb..11020cf`); `main` untouched (`136510b`).
- [x] **Vercel preview deployed:** Auto-deployed by GitHub integration as `dpl_BuB9z7CHtvUwSNyYtpPPPQuos7Vt` (`● Ready`, `target: preview`, not assigned to production domain).
- [x] **Existing production & 404 investigated:** `https://gitwrapped-ten.vercel.app/` is `200 OK` on `dpl_3ovpjCpFW4cgsVFPYHa9BzksQ7Me` (`main` @ `136510b`, Phase 5); `/demo` and `/mascots` return `404` (demo entry point is `/?demo=1`).
- [x] **Preview environment audit completed:** Identified that all 7 Vercel env vars are currently scoped to `Production` only (`Preview` has 0 env vars configured — demo works, live GitHub/Redis requires scoping 6 env vars to `Preview`).
- [x] **Deployment Protection documented:** Standard Vercel SSO (`302 → vercel.com/sso-api`) is active on Preview; intentionally not weakened or bypassed without owner approval.
- [x] **Lighthouse TBT discrepancy investigated:** Unloaded local 4-category Lighthouse scored **Mobile `97` Perf / `100` A11y / `100` Best Practices / `100` SEO (`74 ms` TBT)** and **Desktop `94` / `100` / `100` / `100`**, confirming Phase 6E's `89`/`79` was host/headless-Edge startup variance rather than app regression.
- [ ] **Owner authenticated preview & physical-device testing:** Pending owner opening the preview URL on iPhone Safari / Android Chrome (and approving Preview env var scoping if live GitHub lookup on Preview is desired before Phase 6G).
- [ ] **Phase 6G production promotion:** Strictly blocked until owner completes physical-device review and explicitly authorizes merging `codex/phase-6-encore` → `main`.
