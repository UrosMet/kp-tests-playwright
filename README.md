# KP QA Automation — Playwright (TypeScript)

## Prerequisites
- Node.js 18+
- `npm i` then `npx playwright install` (installs browsers for all OS).

## Run
```bash
npm install
npx playwright install
npx playwright test tests/search-filters.spec.ts
$env:KP_SAMPLE_AD_URL="https://www.kupujemprodajem.com/namestaj/police/zidna-polica-3k/oglas/161889084?filterId=6345494146" npx playwright test tests/adresar-login.spec.ts
```

### Config via env
- `BASE_URL` (default: https://www.kupujemprodajem.com)
- `DIRECT_URL` — direct URL for the women blouse category if menu navigation changes
- `KP_SAMPLE_AD_URL` — direct URL to a public ad (not logged in)

### Artifacts
- HTML report: `npx playwright show-report`
- Screenshots/videos on failure saved under `playwright-report/`.