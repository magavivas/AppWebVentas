import { publishProblems } from './publish-rules.js';

describe('publishProblems', () => {
  it('is empty for a complete product', () => {
    expect(
      publishProblems({ price: 1, categoryActive: true, sizeCount: 1 }),
    ).toEqual([]);
  });

  it('reports everything that is missing at once', () => {
    expect(
      publishProblems({ price: 0, categoryActive: false, sizeCount: 0 }),
    ).toHaveLength(3);
  });
});
