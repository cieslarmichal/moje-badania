export function serializeError(
  error: unknown,
  seen = new WeakSet<object>(),
  includeStack = false,
): Record<string, unknown> {
  if (error instanceof Error) {
    if (seen.has(error)) {
      return { message: 'Circular reference' };
    }
    seen.add(error);

    return {
      name: error.name,
      message: error.message,
      ...Object.fromEntries(
        Object.getOwnPropertyNames(error)
          .filter((key) => includeStack || key !== 'stack')
          .map((key) => [key, serializeValue(Reflect.get(error, key), seen, includeStack)]),
      ),
    };
  }

  return { error: serializeValue(error, seen, includeStack) };
}

function serializeValue(value: unknown, seen: WeakSet<object>, includeStack = false): unknown {
  if (value instanceof Error) {
    return serializeError(value, seen, includeStack);
  } else if (typeof value === 'object' && value !== null) {
    if (seen.has(value)) {
      return 'Circular reference';
    }
    seen.add(value);

    return Object.fromEntries(
      Object.entries(value).map(([key, val]) => [key, serializeValue(val, seen, includeStack)]),
    );
  }

  return value;
}
