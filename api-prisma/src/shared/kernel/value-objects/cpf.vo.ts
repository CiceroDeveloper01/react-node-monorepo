export class Cpf {
  private readonly value: string;

  private constructor(value: string) {
    this.value = value;
  }

  static create(input: string): Cpf {
    const digits = input?.replace(/\D/g, '');
    if (!digits || digits.length !== 11) {
      throw new Error('Invalid CPF');
    }

    if (/^(\d)\1{10}$/.test(digits)) {
      throw new Error('Invalid CPF');
    }

    const calcCheckDigit = (base: string, factor: number): number => {
      let total = 0;
      for (const char of base) {
        total += Number(char) * factor;
        factor -= 1;
      }

      const mod = (total * 10) % 11;
      return mod === 10 ? 0 : mod;
    };

    const base9 = digits.slice(0, 9);
    const d1 = calcCheckDigit(base9, 10);
    const d2 = calcCheckDigit(base9 + String(d1), 11);

    if (digits !== `${base9}${d1}${d2}`) {
      throw new Error('Invalid CPF');
    }

    return new Cpf(digits);
  }

  getValue(): string {
    return this.value;
  }

  equals(other: Cpf): boolean {
    return this.value === other.value;
  }
}
