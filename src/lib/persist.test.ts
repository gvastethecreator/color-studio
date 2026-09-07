import { readLocalJson, writeLocalJson } from '@/lib/persist';

describe('persist adapter', () => {
  beforeEach(() => window.localStorage.clear());

  it('round-trips JSON and reports discarded malformed data', () => {
    writeLocalJson('color-studio.test', { ok: true });
    expect(readLocalJson('color-studio.test')).toEqual({ value: { ok: true }, discarded: false });

    window.localStorage.setItem('color-studio.test', '{nope');
    expect(readLocalJson('color-studio.test')).toEqual({ value: null, discarded: true });
  });
});

it('handles blocked storage access and quota errors without throwing', () => {
  const descriptor = Object.getOwnPropertyDescriptor(window, 'localStorage')!;
  try {
    Object.defineProperty(window, 'localStorage', {
      configurable: true,
      get: () => {
        throw new DOMException('Blocked', 'SecurityError');
      },
    });
    expect(readLocalJson('test')).toEqual({ value: null, discarded: false });
    expect(writeLocalJson('test', { ok: true })).toBe(false);
  } finally {
    Object.defineProperty(window, 'localStorage', descriptor);
  }
  const write = vi.spyOn(window.localStorage, 'setItem').mockImplementation(() => {
    throw new DOMException('Full', 'QuotaExceededError');
  });
  expect(writeLocalJson('test', {})).toBe(false);
  write.mockRestore();
});
