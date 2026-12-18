# 남은 TC 실행 결과 (2026-12-18)

- 실행 명령: `npx playwright test` (chromium, firefox, webkit 3종 전체 실행)
- 실행 환경: macOS (darwin), Playwright 1.66.0, 대상 https://www.saucedemo.com
- 실행 시간: 37.7초
- 예상하지 못한 실패가 0건이라 재실행은 필요하지 않았습니다.
- B 그룹(TC-31, TC-45)은 `manual-check/run.mjs` 일회성 스크립트로 Chromium과 WebKit에서 실행했습니다. 판정은 직접 하실 예정이라 "확인 필요"로 두었습니다.
- 남은 28개 TC를 모두 처리했습니다. 자동화 26개, 수동 확인 2개입니다.

## 1. 남은 TC 결과

| TC ID | 결과 | 브라우저별 차이 | 실제로 본 것(보고 요청한 문구·값·시간) | 비고 |
|---|---|---|---|---|
| TC-04 | Pass | 없음 | "Epic sadface: Password is required" | TC-03과 함께 데이터 기반 테스트로 바꿨습니다. TC-03은 아이콘 색 `rgb(226, 35, 26)`까지 확인하고, TC-04는 문구만 확인합니다. |
| TC-06 | Pass | 없음 | X 버튼을 누르면 오류 문구와 입력칸 아이콘 2개가 사라짐 | |
| TC-08 | Fail(알려진 결함) | 없음(3종 모두 약 5.1초) | 로그인 시간: chromium 5113ms, firefox 5071ms, webkit 5045ms (기준 3000ms) | performance_glitch_user. [bug-reports/TC-08.md](../bug-reports/TC-08.md) |
| TC-09 | Pass | 없음 | | |
| TC-10 | Pass | 없음 | 정렬 옵션 4개: "Name (A to Z)", "Name (Z to A)", "Price (low to high)", "Price (high to low)". 기본값은 "Name (A to Z)" | |
| TC-11 | Pass | 없음 | | |
| TC-13 | Pass | 없음 | | |
| TC-16 | Fail(알려진 결함) | 없음 | problem_user에서는 상품 6개 모두 `/assets/sl-404-Cq1a9k9X.jpg` 이미지를 씀. standard_user는 상품마다 이미지가 다름 | [bug-reports/TC-16.md](../bug-reports/TC-16.md). 보고만 함: problem_user에서 Z→A로 정렬해도 순서가 바뀌지 않음 |
| TC-18 | Pass | 없음 | 상세 화면에서 Add to cart를 누르면 버튼이 "Remove"로 바뀌고, 장바구니 숫자가 "1"이 됨 | Sauce Labs Backpack으로 확인했습니다. |
| TC-19 | Pass | 없음 | Back to products를 누르면 inventory.html로 돌아감. 담은 상품의 버튼은 "Remove"로 유지되고 장바구니 숫자는 "1" | |
| TC-20 (standard_user) | Pass | 없음 | 상품 6개의 이미지를 각각 클릭하면 모두 같은 상품명의 상세 화면으로 이동함 | |
| TC-20 (problem_user) | Fail(알려진 결함) | 없음 | 6개 모두 다른 상품으로 이동함: Backpack→Fleece Jacket, Bike Light→Bolt T-Shirt, Bolt T-Shirt→Onesie, Fleece Jacket→"ITEM NOT FOUND"(`id=6`), Onesie→Test.allTheThings() T-Shirt (Red), Test.allTheThings() T-Shirt (Red)→Backpack | 기대 결과는 standard_user와 같습니다. [bug-reports/TC-20.md](../bug-reports/TC-20.md) |
| TC-22 | Pass | 없음 | | |
| TC-24 | Pass | 없음 | | |
| TC-25 | Pass | 없음 | 상품 목록 화면에서 새로고침한 뒤에도 장바구니 숫자가 "2". 장바구니 화면에 Backpack과 Bike Light 2개가 그대로 있음 | 답변받은 방식(상품 목록에서 새로고침 → 숫자 → 장바구니 화면)과 기존 테스트가 같아서 수정하지 않았습니다. |
| TC-26 | Pass | 없음 | | |
| TC-27 | Fail(알려진 결함) | 없음 | 장바구니가 빈 상태에서 Checkout을 누르면 안내 없이 `https://www.saucedemo.com/checkout-step-one.html`로 이동함 | [bug-reports/TC-27.md](../bug-reports/TC-27.md) |
| TC-29 | Pass | 없음 | | 기존 "TC-28 확장" 테스트의 이름만 "TC-29 Last Name 누락"으로 바꿨습니다. |
| TC-30 | Pass | 없음 | | 기존 "TC-28 확장" 테스트의 이름만 "TC-30 Postal Code 누락"으로 바꿨습니다. |
| TC-32 | Fail(알려진 결함) | 없음 | error_user의 입력칸 실제 값: `{"firstName":"Test","lastName":"","postalCode":"12345"}`. Last Name이 비어 있는데도 checkout-step-two로 이동함 | [bug-reports/TC-32.md](../bug-reports/TC-32.md) |
| TC-33 | Pass | 없음 | | |
| TC-34 | Pass | 없음 | 제목 "Checkout: Overview". 라벨 "Payment Information:", "Shipping Information:"이 정확히 일치. 값은 "SauceCard #31337", "Free Pony Express Delivery!" | 답변에 따라 고쳤습니다. 라벨은 정확한 문구로 비교하고, 값은 비어 있지 않은지만 봅니다. 금액은 계산해서 판정합니다(Item total = 담은 상품 가격 합계, Total = Item total + Tax). |
| TC-38 | Pass | 없음 | | |
| TC-40 | Fail(알려진 결함) | 없음 | Reset App State 뒤 배지는 사라지지만, Backpack과 Bike Light 버튼은 "Remove"로 남음. 새로고침하면 "Add to cart"로 돌아옴 | [bug-reports/TC-40.md](../bug-reports/TC-40.md) |
| TC-41 | Pass | 없음 | | |
| TC-42 (standard_user) | Pass | 없음 | `https://saucelabs.com/`으로 이동함 | |
| TC-42 (problem_user) | Fail(알려진 결함) | 없음 | `https://saucelabs.com/error/404`로 이동함(페이지 제목 "Page not found \| Sauce Labs") | 기대 결과는 standard_user와 같습니다. [bug-reports/TC-42.md](../bug-reports/TC-42.md) |
| TC-46 | Pass | 없음 | 375x667에서 로그인, 상품 목록, 장바구니, 정보 입력, 결제 확인, 완료 화면 모두 버튼·입력칸이 375px 안에 있음 | 닫힌 메뉴의 X 버튼(-36px)은 aria-hidden이라 제외했습니다. 단계별 스크린샷은 테스트 첨부 파일로 남습니다. |
| TC-31 | 확인 필요 | Chromium, WebKit 같음 | First Name에 `!@#$`를 넣으면 그대로 유지됨. Postal Code 100자는 잘리지 않음. 모든 입력칸에 maxlength가 없음. 오류 없이 checkout-step-two.html로 이동함. 결제 확인 화면에는 입력값을 보여 주는 곳이 없음. 가로 스크롤 없음 | 스크린샷: `manual-check/results/TC-31-chromium-1-input.png`, `TC-31-chromium-2-after-continue.png`, `TC-31-webkit-1-input.png`, `TC-31-webkit-2-after-continue.png`. 기록: `manual-check/results/results.md` |
| TC-45 | 확인 필요 | Chromium, WebKit 같음 | 화면 폭 375, 문서 폭 375, body 폭 375. 가로 스크롤 없음. 전체 화면 스크린샷 크기 375x5255 | 스크린샷: `manual-check/results/TC-45-chromium-inventory-full.png`, `TC-45-webkit-inventory-full.png`. 기록: `manual-check/results/results.md` |

## 2. 기존 18개 결과

TC-01, 02, 03, 05, 07, 12, 14, 15, 17, 21, 23, 28, 35, 36, 37, 39, 43은 3종 브라우저에서 모두 Pass했습니다. TC-44는 이전처럼 3종 모두 Fail(알려진 결함, `test.fail()`)입니다. 결과는 이전과 같습니다.

- TC-02, 05, 07은 이미 정확한 문구를 비교하고 있으며(`toHaveText`), 실제 화면 문구와 일치합니다.
- 기준 이미지(`tests/visual.spec.ts-snapshots/`)는 바뀌지 않았습니다(md5 확인).
- TC-17은 그대로 두었습니다. 이번에 같은 파일(`tests/item-detail.spec.ts`)에 TC-18~20만 추가했습니다.

## 3. 합계

| 항목 | 건수 |
|---|---|
| 전체 실행 (테스트 46개 × 3종 브라우저) | 138 |
| 통과 | 114 |
| 실패(알려진 결함, `test.fail()`로 예상된 실패) | 24 (8개 테스트 × 3종: TC-08, 16, 20 problem_user, 27, 32, 40, 42 problem_user, 44) |
| 예상하지 못한 실패 | 0 |
| 일시적 실패(flaky) | 0 |
| B 그룹 일회성 실행 (판정 전) | 2개 TC × 2종 = 4 |

- 테스트 46개는 TC 44개에 해당합니다. TC-01~46 중 수동으로 확인한 TC-31과 TC-45만 자동 실행에서 빠집니다. TC-20과 TC-42는 standard_user와 problem_user로 각각 실행해서 테스트가 2개씩입니다.
- Playwright 요약에는 예상된 실패도 정상 결과로 세기 때문에 "138 passed"로 나옵니다.

## 4. 새로 찾은 결함

| TC | 증상 | 재현 브라우저 |
|---|---|---|
| TC-08 | performance_glitch_user 로그인에 약 5.1초가 걸림 (기준 3초) | chromium, firefox, webkit |
| TC-16 | problem_user에서 상품 6개가 모두 같은 이미지(`sl-404-Cq1a9k9X.jpg`)로 나옴 | chromium, firefox, webkit |
| TC-20 | problem_user에서 상품 이미지를 클릭하면 다른 상품의 상세로 이동함. Fleece Jacket은 "ITEM NOT FOUND"가 나옴 | chromium, firefox, webkit |
| TC-27 | 장바구니가 비어 있어도 Checkout을 누르면 안내 없이 정보 입력 화면으로 이동함 | chromium, firefox, webkit |
| TC-32 | error_user에서 Last Name이 입력되지 않았는데도 다음 단계로 이동함 | chromium, firefox, webkit |
| TC-40 | Reset App State 뒤에도 상품 버튼이 "Remove"로 남음 | chromium, firefox, webkit |
| TC-42 | problem_user에서 About을 누르면 `https://saucelabs.com/error/404`로 이동함 | chromium, firefox, webkit |

결함 리포트 없이 보고만 한 관찰 내용:
- problem_user에서 Z→A로 정렬해도 순서가 바뀌지 않음 (TC-16 작업 중 발견)

## 5. 추가·수정한 파일

수정한 파일:
- `pages/CartPage.ts`, `pages/CheckoutInfoPage.ts`, `pages/CheckoutOverviewPage.ts`, `pages/Header.ts`, `pages/InventoryPage.ts`, `pages/ItemDetailPage.ts`, `pages/LoginPage.ts`
- `test-data/products.ts`
- `tests/login.spec.ts`, `tests/inventory.spec.ts`, `tests/item-detail.spec.ts`, `tests/cart.spec.ts`, `tests/checkout-info.spec.ts`, `tests/checkout-overview.spec.ts`, `tests/menu.spec.ts`, `tests/visual.spec.ts`

추가한 파일:
- `test-data/performance.ts`
- `bug-reports/TC-08.md`
- `bug-reports/TC-16.md`, `bug-reports/TC-16/expected.png`, `bug-reports/TC-16/actual.png`
- `bug-reports/TC-20.md`, `bug-reports/TC-20/1-backpack-clicked.png`, `bug-reports/TC-20/2-fleece-jacket-clicked.png`
- `bug-reports/TC-27.md`, `bug-reports/TC-27/1-empty-cart.png`, `bug-reports/TC-27/2-after-checkout.png`
- `bug-reports/TC-32.md`, `bug-reports/TC-32/1-after-input.png`, `bug-reports/TC-32/2-after-continue.png`
- `bug-reports/TC-40.md`, `bug-reports/TC-40/1-before-reset.png`, `bug-reports/TC-40/2-after-reset.png`
- `bug-reports/TC-42.md`, `bug-reports/TC-42/problem_user-about.png`
- `manual-check/run.mjs`, `manual-check/results/results.md`, `manual-check/results/*.png` (6개)
- `results/remaining-tc-2026-12-18.md` (이 파일)
