export class Phone {
  private readonly value: string;

  private constructor(value: string) {
    this.value = value;
  }

  static create(input?: string | null): Phone | undefined {
    if (input === undefined || input === null) return undefined;

    const digits = String(input).replace(/\D/g, ''); // keep only digits
    if (!digits) return undefined;

    if (!(digits.length === 10 || digits.length === 11)) {
      throw new Error('Phone must have 10 or 11 digits');
    }

    return new Phone(digits);
  }

  getValue(): string {
    return this.value;
  }

  equals(other: Phone): boolean {
    return this.value === other.value;
  }
}
