import type { JobPattern } from "@/types";

const patterns: Array<[JobPattern, RegExp]> = [
  ["leadership-tech", /\b(cto|founder|director|head of|manager)\b/i],
  ["product-office", /\b(product designer|ux|ui|pm|product manager|designer)\b/i],
  ["hospitality-local", /\b(waitress|waiter|barista|restaurant|café|cafe|hotel|cleaner)\b/i],
  ["craft-local", /\b(baker|bakery|pâtisserie|patisserie|cook|chef)\b/i],
];

export function detectJobPattern(input: string | string[]): JobPattern {
  const text = Array.isArray(input) ? input.join(" ") : input;
  return patterns.find(([, matcher]) => matcher.test(text))?.[0] ?? "general";
}
