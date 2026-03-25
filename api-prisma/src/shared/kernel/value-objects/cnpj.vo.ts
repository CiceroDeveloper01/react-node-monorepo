export class Cnpj {
  private readonly value: string;

  private constructor(value: string) {
    this.value = value;
  }

  static create(input: string): Cnpj {
    const digits = input?.replace(/\D/g, '');
    if (!digits || digits.length !== 14) {
      throw new Error('Invalid CNPJ');
    }

    if (/^(\d)\1{13}$/.test(digits)) {
      throw new Error('Invalid CNPJ');
    }

    const calcCheckDigit = (base: string, weights: number[]) => {
      const sum = base
        .split('')
        .map((n, idx) => Number(n) * weights[idx])
        .reduce((acc, cur) => acc + cur, 0);
      const mod = sum % 11;
      return mod < 2 ? 0 : 11 - mod;
    };

    const base12 = digits.slice(0, 12);
    const d1 = calcCheckDigit(base12, [5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2]);
    const d2 = calcCheckDigit(base12 + String(d1), [6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2]);

    if (digits !== `${base12}${d1}${d2}`) {
      throw new Error('Invalid CNPJ');
    }

    return new Cnpj(digits);
  }

  getValue(): string {
    return this.value;
  }

  equals(other: Cnpj): boolean {
    return this.value === other.value;
  }
}
