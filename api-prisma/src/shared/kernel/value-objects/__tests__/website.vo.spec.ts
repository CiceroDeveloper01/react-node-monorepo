import { Website } from '../website.vo';

describe('Website VO', () => {
  it('should accept valid website and normalize with https', () => {
    const website = Website.create('fornecedor.com');
    expect(website?.getValue()).toBe('https://fornecedor.com');
  });

  it('should return undefined when value is empty', () => {
    expect(Website.create(undefined)).toBeUndefined();
    expect(Website.create('   ')).toBeUndefined();
  });

  it('should reject invalid website', () => {
    expect(() => Website.create('invalido')).toThrow('Invalid website');
  });
});
