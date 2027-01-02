// 130 → "₹130.00"
export function formatRupees(amount: number): string {
  return `₹${amount.toFixed(2)}`;
}
