/** Return a new, unbiased random ordering without changing the saved data. */
export function shuffle<T>(items: readonly T[]): T[] {
  const result = [...items];
  for (let index = result.length - 1; index > 0; index--) {
    const swapIndex = Math.floor(Math.random() * (index + 1));
    [result[index], result[swapIndex]] = [result[swapIndex], result[index]];
  }
  return result;
}

/** Make a playable scramble. A one-character/repeated-character answer cannot be scrambled. */
export function scrambleLetters(answer: string): string[] {
  const letters = Array.from(answer);
  const original = letters.join('').toLocaleLowerCase();

  for (let attempt = 0; attempt < 8; attempt++) {
    const candidate = shuffle(letters);
    if (candidate.join('').toLocaleLowerCase() !== original) return candidate;
  }

  return letters.length > 1 ? [...letters.slice(1), letters[0]] : letters;
}
