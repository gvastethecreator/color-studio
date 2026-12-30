export function memo<A extends (number | string | boolean | undefined)[], T>(
  fn: (...args: A) => T,
) {
  const cache = new Map<string, T>();
  return (...args: A) => {
    const key = args.join();
    let value = cache.get(key);
    if (value === undefined) {
      if (cache.size > 40000) cache.clear();
      value = fn(...args);
      cache.set(key, value);
    }
    return value;
  };
}
