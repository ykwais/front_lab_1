const rubles = new Intl.NumberFormat('ru-RU', {
  style: 'currency',
  currency: 'RUB',
  maximumFractionDigits: 2,
});
export function formatPrice(kopecks: number): string {
  return rubles.format(kopecks / 100);
}
