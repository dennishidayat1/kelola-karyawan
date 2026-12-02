export const salaryError = 'Enter a non-negative amount using a decimal point.';

export function parseSalary(value: string): number | null {
  const text = value.trim();
  if (!/^(?:\d+(?:\.\d*)?|\.\d+)$/.test(text)) return null;

  const amount = Number(text);
  return Number.isFinite(amount) ? amount : null;
}
