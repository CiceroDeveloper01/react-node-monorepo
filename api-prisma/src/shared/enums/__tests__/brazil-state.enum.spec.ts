import { BrazilStateEnum } from '../brazil-state.enum';

describe('BrazilStateEnum', () => {
  it('should contain only valid brazilian UFs including SP and RS', () => {
    expect(BrazilStateEnum.SP).toBe('SP');
    expect(BrazilStateEnum.RS).toBe('RS');
    expect(Object.values(BrazilStateEnum)).toHaveLength(27);
  });

  it('should not contain invalid UF', () => {
    expect(Object.values(BrazilStateEnum)).not.toContain('XX');
  });
});
