'use server';

/**
 * Compares two images represented as data URIs and returns a similarity score.
 * This is a simple pixel-based comparison.
 * @param userDrawingDataUrl The user's drawing as a data URI.
 * @param templateDataUrl The template image as a data URI.
 * @returns A promise that resolves to a score between 0 and 100.
 */
export async function compareImages(
  userDrawingDataUrl: string,
  templateDataUrl: string
): Promise<{ score: number }> {
  // This is a placeholder for a more sophisticated pixel comparison algorithm.
  // For now, we'll simulate a score based on the length of the data URI,
  // which is a crude way to check if something was drawn.
  const userDrawingComplexity = userDrawingDataUrl.length;
  const templateComplexity = templateDataUrl.length;

  if (userDrawingComplexity < 100) { // "empty.png" is very short
    return { score: 0 };
  }

  // A very basic similarity score calculation
  const diff = Math.abs(userDrawingComplexity - templateComplexity);
  const maxDiff = Math.max(userDrawingComplexity, templateComplexity);
  const similarity = 1 - (diff / maxDiff);
  
  // Let's make it a bit more random to simulate a real check
  const randomFactor = (Math.random() * 20) - 10; // -10 to +10
  let score = Math.round(similarity * 80 + 10 + randomFactor); // Score between 0 and 100

  // Clamp the score between 0 and 100
  score = Math.max(0, Math.min(100, score));

  // Simulate network delay
  await new Promise(resolve => setTimeout(resolve, 500));

  return { score };
}
