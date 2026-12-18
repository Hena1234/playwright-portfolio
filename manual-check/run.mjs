// B 그룹 일회성 확인 스크립트 (TC-31, TC-45). 자동 판정은 하지 않고 관찰 결과와 스크린샷만 남긴다.
// 실행: node manual-check/run.mjs
// 결과: manual-check/results/ (results.md, 스크린샷)
import { chromium, webkit } from '@playwright/test';
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const BASE_URL = 'https://www.saucedemo.com';
const PASSWORD = 'secret_sauce'; // 로그인 화면에 공개된 데모용 비밀번호
const OUT = join(dirname(fileURLToPath(import.meta.url)), 'results');
const BROWSERS = { chromium, webkit };

// TC-31 입력값: 이름에 특수문자, 우편번호에 100자 문자열 (잘린 위치를 알 수 있게 숫자 반복)
const TC31_INPUT = { firstName: '!@#$', lastName: 'User', postalCode: '1234567890'.repeat(10) };
const MOBILE_VIEWPORT = { width: 375, height: 667 };

const testId = (page, id) => page.locator(`[data-test="${id}"]`);

async function login(page) {
  await page.goto(BASE_URL);
  await testId(page, 'username').fill('standard_user');
  await testId(page, 'password').fill(PASSWORD);
  await testId(page, 'login-button').click();
  await testId(page, 'inventory-item').first().waitFor();
}

async function tc31(browser, name) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  await login(page);
  await testId(page, 'add-to-cart-sauce-labs-backpack').click();
  await testId(page, 'shopping-cart-link').click();
  await testId(page, 'checkout').click();
  await testId(page, 'firstName').waitFor();

  await testId(page, 'firstName').fill(TC31_INPUT.firstName);
  await testId(page, 'lastName').fill(TC31_INPUT.lastName);
  await testId(page, 'postalCode').fill(TC31_INPUT.postalCode);
  const entered = {};
  for (const field of ['firstName', 'lastName', 'postalCode']) {
    const input = testId(page, field);
    entered[field] = { value: await input.inputValue(), maxlength: await input.getAttribute('maxlength') };
  }
  await page.screenshot({ path: join(OUT, `TC-31-${name}-1-input.png`), fullPage: true });

  await testId(page, 'continue').click();
  // 다음 화면으로 넘어가는지 최대 3초 지켜본다.
  const moved = await page.waitForURL('**/checkout-step-two.html', { timeout: 3000 }).then(() => true, () => false);
  if (moved) await testId(page, 'finish').waitFor();
  const error = (await testId(page, 'error').count()) ? await testId(page, 'error').textContent() : null;
  const bodyText = await page.locator('body').innerText();
  const shown = Object.fromEntries(
    Object.entries(TC31_INPUT).map(([k, v]) => [k, bodyText.includes(v) ? '표시됨' : '표시 안 됨']),
  );
  const horizontalScroll = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
  await page.screenshot({ path: join(OUT, `TC-31-${name}-2-after-continue.png`), fullPage: true });
  await page.close();
  return { entered, moved, url: page.url(), error, shown, horizontalScroll };
}

async function tc45(browser, name) {
  const page = await browser.newPage({ viewport: MOBILE_VIEWPORT });
  await login(page);
  const widths = await page.evaluate(() => ({
    viewport: window.innerWidth,
    documentScrollWidth: document.documentElement.scrollWidth,
    bodyScrollWidth: document.body.scrollWidth,
  }));
  await page.screenshot({ path: join(OUT, `TC-45-${name}-inventory-full.png`), fullPage: true });
  await page.close();
  return { ...widths, horizontalScroll: widths.documentScrollWidth > widths.viewport };
}

mkdirSync(OUT, { recursive: true });
const results = {};
for (const [name, type] of Object.entries(BROWSERS)) {
  const browser = await type.launch();
  results[name] = { browserVersion: browser.version(), tc31: await tc31(browser, name), tc45: await tc45(browser, name) };
  await browser.close();
}

const lines = [
  '# B 그룹 일회성 확인 결과',
  '',
  `실행: ${new Date().toISOString()} · 판정은 하지 않고 관찰 결과만 기록한다.`,
  '',
  '## TC-31 특수문자·긴 값 입력',
  '',
  `입력: First Name \`${TC31_INPUT.firstName}\`, Last Name \`${TC31_INPUT.lastName}\`, Zip/Postal Code ${TC31_INPUT.postalCode.length}자 (\`1234567890\` 10회)`,
  '',
  '| 항목 | ' + Object.keys(results).join(' | ') + ' |',
  '|---|' + Object.keys(results).map(() => '---').join('|') + '|',
];
const row = (label, f) => lines.push(`| ${label} | ` + Object.values(results).map(f).join(' | ') + ' |');
row('First Name 실제 값', (r) => `\`${r.tc31.entered.firstName.value}\``);
row('Zip/Postal Code 실제 길이', (r) => `${r.tc31.entered.postalCode.value.length}자${r.tc31.entered.postalCode.value === TC31_INPUT.postalCode ? ' (전체 입력됨)' : ' (잘림)'}`);
row('입력칸 maxlength 속성', (r) => Object.entries(r.tc31.entered).map(([k, v]) => `${k}: ${v.maxlength ?? '없음'}`).join(', '));
row('다음 화면 이동', (r) => (r.tc31.moved ? '이동함' : '이동 안 함'));
row('이동 후 주소', (r) => r.tc31.url);
row('에러 문구', (r) => (r.tc31.error ? `"${r.tc31.error}"` : '없음'));
row('결제 확인 화면에 입력값 표시', (r) => Object.entries(r.tc31.shown).map(([k, v]) => `${k} ${v}`).join(', '));
row('가로 스크롤', (r) => (r.tc31.horizontalScroll ? '있음' : '없음'));
lines.push('', '스크린샷: `TC-31-<브라우저>-1-input.png`, `TC-31-<브라우저>-2-after-continue.png`', '');
lines.push('## TC-45 모바일 화면 크기 상품 목록 (375x667)', '');
lines.push('| 항목 | ' + Object.keys(results).join(' | ') + ' |', '|---|' + Object.keys(results).map(() => '---').join('|') + '|');
row('화면 너비', (r) => `${r.tc45.viewport}px`);
row('문서 너비 (documentElement.scrollWidth)', (r) => `${r.tc45.documentScrollWidth}px`);
row('body 너비 (body.scrollWidth)', (r) => `${r.tc45.bodyScrollWidth}px`);
row('가로 스크롤', (r) => (r.tc45.horizontalScroll ? '있음' : '없음'));
lines.push('', '스크린샷: `TC-45-<브라우저>-inventory-full.png` (전체 페이지)', '');
lines.push('## 브라우저 버전', '');
for (const [name, r] of Object.entries(results)) lines.push(`- ${name}: ${r.browserVersion}`);
writeFileSync(join(OUT, 'results.md'), lines.join('\n') + '\n');
console.log(lines.join('\n'));
