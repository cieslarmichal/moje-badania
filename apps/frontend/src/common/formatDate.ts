export function formatDate(date: Date, separator?: '/' | '-'): string {
  const formattedDate = date.toLocaleDateString('pl-PL', {
    year: 'numeric',
    month: 'numeric',
    day: 'numeric',
  });

  return separator ? formattedDate.replace(/\./g, separator) : formattedDate;
}

export function formatDatetime(date: Date) {
  return date.toLocaleDateString('pl-PL', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: 'numeric',
    minute: 'numeric',
  });
}
