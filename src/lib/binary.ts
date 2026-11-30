/** Encode text as space-delimited UTF-8 bytes, displayed as eight binary digits. */
export function encodeBinary(text: string) {
  return Array.from(new TextEncoder().encode(text), (byte) => byte.toString(2).padStart(8, '0')).join(' ');
}

/** Split validated binary input into individual eight-bit groups. */
export function readBinaryBytes(input: string): string[] | null {
  const trimmed = input.trim();
  if (!trimmed) return [];
  const groups = trimmed.split(/\s+/);
  if (groups.some((group) => !/^(?:[01]{8})+$/.test(group))) return null;
  return groups.join('').match(/.{8}/g) ?? [];
}

/** Decode padded binary bytes and report malformed groups or invalid UTF-8. */
export function decodeBinary(input: string) {
  const bytes = readBinaryBytes(input);
  if (!bytes?.length) return { error: 'invalidBits' } as const;

  try {
    const output = new TextDecoder('utf-8', { fatal: true, ignoreBOM: true })
      .decode(Uint8Array.from(bytes, (byte) => Number.parseInt(byte, 2)));
    return { output } as const;
  } catch {
    return { error: 'invalidText' } as const;
  }
}
