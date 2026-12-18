# B 그룹 일회성 확인 결과

실행: 2026-12-18T02:04:19.784Z · 판정은 하지 않고 관찰 결과만 기록한다.

## TC-31 특수문자·긴 값 입력

입력: First Name `!@#$`, Last Name `User`, Zip/Postal Code 100자 (`1234567890` 10회)

| 항목 | chromium | webkit |
|---|---|---|
| First Name 실제 값 | `!@#$` | `!@#$` |
| Zip/Postal Code 실제 길이 | 100자 (전체 입력됨) | 100자 (전체 입력됨) |
| 입력칸 maxlength 속성 | firstName: 없음, lastName: 없음, postalCode: 없음 | firstName: 없음, lastName: 없음, postalCode: 없음 |
| 다음 화면 이동 | 이동함 | 이동함 |
| 이동 후 주소 | https://www.saucedemo.com/checkout-step-two.html | https://www.saucedemo.com/checkout-step-two.html |
| 에러 문구 | 없음 | 없음 |
| 결제 확인 화면에 입력값 표시 | firstName 표시 안 됨, lastName 표시 안 됨, postalCode 표시 안 됨 | firstName 표시 안 됨, lastName 표시 안 됨, postalCode 표시 안 됨 |
| 가로 스크롤 | 없음 | 없음 |

스크린샷: `TC-31-<브라우저>-1-input.png`, `TC-31-<브라우저>-2-after-continue.png`

## TC-45 모바일 화면 크기 상품 목록 (375x667)

| 항목 | chromium | webkit |
|---|---|---|
| 화면 너비 | 375px | 375px |
| 문서 너비 (documentElement.scrollWidth) | 375px | 375px |
| body 너비 (body.scrollWidth) | 375px | 375px |
| 가로 스크롤 | 없음 | 없음 |

스크린샷: `TC-45-<브라우저>-inventory-full.png` (전체 페이지)

## 브라우저 버전

- chromium: 160.0.8195.19
- webkit: 27.2
