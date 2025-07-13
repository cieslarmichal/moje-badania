export function formatPrice(centPrice: number): string {
  const price = centPrice / 100;

  return price.toLocaleString('pl-PL', {
    style: 'currency',
    currency: 'PLN',
    currencyDisplay: 'code',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  });
}
