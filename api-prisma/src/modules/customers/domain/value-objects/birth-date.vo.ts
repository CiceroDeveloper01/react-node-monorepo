// src/modules/customers/domain/value-objects/birth-date.vo.ts
export class BirthDate {
  private readonly value: Date;

  private constructor(date: Date) {
    this.value = date;
  }

  static create(input: Date | string): BirthDate {
    const date = input instanceof Date ? input : new Date(input);

    if (isNaN(date.getTime())) {
      throw new Error('Invalid birth date');
    }

    if (!BirthDate.isAdult(date)) {
      throw new Error('Customer must be at least 18 years old');
    }

    return new BirthDate(date);
  }

  getValue(): Date {
    return this.value;
  }

  private static isAdult(date: Date): boolean {
    const today = new Date();
    let age = today.getFullYear() - date.getFullYear();
    const m = today.getMonth() - date.getMonth();

    if (m < 0 || (m === 0 && today.getDate() < date.getDate())) {
      age--;
    }

    return age >= 18;
  }

  equals(other: BirthDate): boolean {
    return this.value.getTime() === other.value.getTime();
  }
}
