/** "$29.99", "Item total: $39.98" 같은 문구에서 금액을 센트 단위 정수로 읽는다. (소수 계산 오차 방지) */
export function toCents(text: string): number {
  const match = text.match(/\$(\d+)\.(\d{2})$/);
  if (!match) throw new Error(`금액을 읽을 수 없습니다: "${text}"`);
  return Number(match[1]) * 100 + Number(match[2]);
}
