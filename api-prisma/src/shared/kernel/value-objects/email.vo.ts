export class Email {
  private readonly value: string;

  private constructor(value: string) {
    this.value = value;
  }

  static create(input: string): Email {
    const value = input?.trim().toLowerCase();
    if (!value) throw new Error('Email is required');

    // Simple and safe regex for general use (it does not attempt full RFC validation)
    const isValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
    if (!isValid) throw new Error('Invalid email');

    return new Email(value);
  }

  getValue(): string {
    return this.value;
  }

  equals(other: Email): boolean {
    return this.value === other.value;
  }
}
