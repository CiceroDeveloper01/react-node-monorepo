export class Website {
  private readonly value: string;

  private constructor(value: string) {
    this.value = value;
  }

  static create(input?: string | null): Website | undefined {
    if (input === undefined || input === null) return undefined;

    const value = input.trim();
    if (!value) return undefined;

    try {
      const normalized = value.startsWith('http://') || value.startsWith('https://')
        ? value
        : `https://${value}`;
      const url = new URL(normalized);

      if (!url.hostname || !url.hostname.includes('.')) {
        throw new Error('Invalid website');
      }

      return new Website(normalized);
    } catch {
      throw new Error('Invalid website');
    }
  }

  getValue(): string {
    return this.value;
  }

  equals(other: Website): boolean {
    return this.value === other.value;
  }
}
