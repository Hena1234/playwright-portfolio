# Sauce Demo E2E 테스트 자동화 (Playwright)

**한국어** | [English](#sauce-demo-e2e-test-automation-playwright)

데모 쇼핑몰 [Sauce Demo](https://www.saucedemo.com)를 대상으로 TC 설계, 자동화, 결함 리포트까지 QA 과정 전체를 진행한 포트폴리오입니다.

- TC **46개**를 설계하고, 그중 핵심 **18개**를 Playwright와 TypeScript로 자동화했습니다.
- Chromium, Firefox, WebKit에서 같은 테스트를 실행합니다.
- 화면 비교 테스트로 화면 결함을 찾아 [버그 리포트](bug-reports/TC-44.md)로 정리했습니다.

## 대상 사이트

[Sauce Demo (Swag Labs)](https://www.saucedemo.com)는 Sauce Labs가 테스트 연습용으로 공개한 쇼핑몰입니다. 테스트 계정과 비밀번호가 로그인 화면에 공개되어 있어, 이 저장소의 비밀번호도 비공개 정보가 아닙니다.

## 자동화 대상 선정 기준

- 로그인, 장바구니, 결제처럼 실패하면 구매가 막히는 흐름을 먼저 선정
- 매 빌드 반복해서 확인해야 하는 회귀 성격의 TC
- 기대 결과가 문구, 숫자, 화면처럼 명확해서 코드로 판정할 수 있는 TC
- 1회성 확인이나 사람의 판단이 필요한 TC(특수문자 입력, 모바일 레이아웃 등)는 수동으로 유지

| 영역 | 설계 | 자동화 | 자동화한 TC |
|---|---:|---:|---|
| 로그인 | 8 | 5 | TC-01, 02, 03, 05, 07 |
| 상품 목록 | 8 | 3 | TC-12, 14, 15 |
| 상품 상세 | 4 | 1 | TC-17 |
| 장바구니 | 7 | 2 | TC-21, 23 |
| 결제 정보 | 6 | 1 | TC-28 |
| 결제 확인·완료 | 5 | 3 | TC-35, 36, 37 |
| 메뉴 | 4 | 1 | TC-39 |
| 화면 비교·모바일 | 4 | 2 | TC-43, 44 |
| **합계** | **46** | **18** | |

## 폴더 구조

```text
├── tests/                  # 영역별 테스트 (제목에 TC ID 포함)
│   └── visual.spec.ts-snapshots/   # 화면 비교 기준 이미지
├── pages/                  # Page Object (화면별 요소와 동작)
├── test-data/              # 계정 비밀번호, 상품, 주문자 정보
├── bug-reports/            # 결함 리포트와 비교 이미지
├── .github/workflows/      # GitHub Actions 설정
└── playwright.config.ts
```

## 실행 방법

Node.js가 필요합니다.

```bash
npm ci                        # 패키지 설치
npx playwright install        # 테스트용 브라우저 설치

npx playwright test           # 전체 실행 (브라우저 3종)
npm run test:slow             # 브라우저 창을 띄워 천천히 실행 (Chromium)
npx playwright show-report    # 결과 리포트 보기
```

`npm run test:slow`는 macOS와 Linux에서 동작하며, 화면 비교 TC(TC-43, 44)는 건너뜁니다. 창을 띄우면 화면이 미세하게 다르게 그려져 기준 이미지와 맞지 않기 때문입니다.

화면 비교 기준 이미지는 macOS용과 Linux용(GitHub Actions)이 있습니다. Windows에서는 TC-43이 첫 실행 때 기준 이미지를 새로 만들면서 실패로 표시됩니다.

## 최근 실행 결과

2026-12-17, macOS, Playwright 1.66.0

| 브라우저 | 실행 | 통과 | 예상된 실패 (TC-44) | 예상 밖 실패 |
|---|---:|---:|---:|---:|
| Chromium | 20 | 19 | 1 | 0 |
| Firefox | 20 | 19 | 1 | 0 |
| WebKit | 20 | 19 | 1 | 0 |

TC는 18개지만, TC-28을 필수 입력칸 3종으로 확장해 브라우저마다 20건을 실행합니다. Playwright는 예상된 실패를 통과로 세므로 실행 화면에는 `60 passed`로 표시됩니다.

## 발견한 결함: TC-44

화면 결함이 일부러 심어진 `visual_user` 계정의 상품 목록을 정상 계정의 기준 이미지와 비교했고, 다음 차이를 찾았습니다.

- Backpack 상품에 강아지 사진이 표시됨
- 상품 6개의 가격이 정상과 다르고, 로그인할 때마다 바뀜
- 상품명 2개의 정렬이 다르고, Add to cart 버튼 1개가 카드 밖으로 나감
- 장바구니 아이콘의 위치가 어긋나고, 메뉴 아이콘이 기울어짐

![기준 화면과의 차이 (빨간색이 다른 부분)](bug-reports/TC-44/chromium-diff.png)

자세한 내용은 [버그 리포트](bug-reports/TC-44.md)에 있습니다. 이미 알고 있는 결함이므로 `test.fail()`로 표시했고, 결함이 고쳐지면 테스트가 실패로 바뀌어 알려 줍니다.

## 배운 점

<!-- TODO: 직접 작성 -->
_작성 예정_

---

# Sauce Demo E2E Test Automation (Playwright)

[한국어](#sauce-demo-e2e-테스트-자동화-playwright) | **English**

A QA portfolio project covering the full process on the [Sauce Demo](https://www.saucedemo.com) practice store: test case design, automation, and defect reporting.

- Designed **46** test cases and automated the **18** core ones with Playwright and TypeScript.
- Runs the same tests on Chromium, Firefox, and WebKit.
- Found visual defects through screenshot comparison and documented them in a [bug report](bug-reports/TC-44.md) (in Korean).

## Target Site

[Sauce Demo (Swag Labs)](https://www.saucedemo.com) is a store published by Sauce Labs for testing practice. Its test accounts and password are shown on the login page, so the password in this repository is not confidential.

## How Automation Targets Were Chosen

- Flows such as login, cart, and checkout come first, since a failure there blocks purchases
- Regression test cases that must be checked on every build
- Test cases with clear expected results (text, numbers, screens) that code can judge
- One-off checks and cases that need human judgment (special character input, mobile layout, etc.) stay manual

| Area | Designed | Automated | Automated test cases |
|---|---:|---:|---|
| Login | 8 | 5 | TC-01, 02, 03, 05, 07 |
| Product list | 8 | 3 | TC-12, 14, 15 |
| Product details | 4 | 1 | TC-17 |
| Cart | 7 | 2 | TC-21, 23 |
| Checkout information | 6 | 1 | TC-28 |
| Checkout overview & completion | 5 | 3 | TC-35, 36, 37 |
| Menu | 4 | 1 | TC-39 |
| Visual comparison & mobile | 4 | 2 | TC-43, 44 |
| **Total** | **46** | **18** | |

## Project Structure

```text
├── tests/                  # Tests by area (titles include the TC ID)
│   └── visual.spec.ts-snapshots/   # Baseline screenshots
├── pages/                  # Page Objects (elements and actions per screen)
├── test-data/              # Account password, products, customer info
├── bug-reports/            # Defect report and comparison images
├── .github/workflows/      # GitHub Actions configuration
└── playwright.config.ts
```

## How to Run

Node.js is required.

```bash
npm ci                        # Install packages
npx playwright install        # Install test browsers

npx playwright test           # Run everything (3 browsers)
npm run test:slow             # Watch it run slowly in a visible window (Chromium)
npx playwright show-report    # Open the results report
```

`npm run test:slow` works on macOS and Linux and skips the visual comparison cases (TC-43, 44), because a visible window renders slightly differently from the baseline.

Baseline screenshots are included for macOS and Linux (GitHub Actions). On Windows, the first run of TC-43 creates a new baseline and is reported as a failure.

## Latest Results

2026-12-17, macOS, Playwright 1.66.0

| Browser | Run | Passed | Expected failure (TC-44) | Unexpected failure |
|---|---:|---:|---:|---:|
| Chromium | 20 | 19 | 1 | 0 |
| Firefox | 20 | 19 | 1 | 0 |
| WebKit | 20 | 19 | 1 | 0 |

There are 18 test cases, but TC-28 is extended to three required fields, giving 20 tests per browser. Playwright counts expected failures as passed, so the console shows `60 passed`.

## Defect Found: TC-44

The product list for `visual_user`, an account seeded with visual defects, was compared with the baseline from a normal account. The comparison showed:

- The Backpack product shows a photo of a dog
- All six prices are wrong and change on every login
- Two product names are misaligned, and one Add to cart button sits outside its card
- The cart icon is out of place, and the menu icon is tilted

![Differences from the baseline, shown in red](bug-reports/TC-44/chromium-diff.png)

See the [bug report](bug-reports/TC-44.md) (in Korean) for details. Because the defect is known, the test is marked with `test.fail()`. If the defect is fixed, the test will start failing to signal it.

## What I Learned

<!-- TODO: write in my own words -->
_Coming soon_

## Related

- [api-testing-postman](https://github.com/Hena1234/api-testing-postman): API testing with Postman and Newman, designed from practice specs, with bug reports
