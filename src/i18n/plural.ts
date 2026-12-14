/** Plural helpers for strings with a count. English and French have two forms; Arabic has six. */

export function plural(n: number, one: string, other: string): string {
  return n === 1 ? one : other;
}

/** French: 0 and 1 are singular. */
export function pluralFr(n: number, one: string, other: string): string {
  return n === 0 || n === 1 ? one : other;
}

export interface ArabicForms {
  zero?: string;
  one: string;
  two: string;
  /** 3–10 */
  few: string;
  /** 11–99 */
  many: string;
  /** 100, 0 when no zero form, … */
  other: string;
}

export function pluralAr(n: number, forms: ArabicForms): string {
  const mod100 = n % 100;
  if (n === 0) return forms.zero ?? forms.other;
  if (n === 1) return forms.one;
  if (n === 2) return forms.two;
  if (mod100 >= 3 && mod100 <= 10) return forms.few;
  if (mod100 >= 11 && mod100 <= 99) return forms.many;
  return forms.other;
}
