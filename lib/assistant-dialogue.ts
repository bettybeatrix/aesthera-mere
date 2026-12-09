// @ts-expect-error Node's TypeScript test runner requires the explicit extension.
import { buildTreatmentAliases, normalizeSearchText, type TreatmentKnowledge } from "./assistant-content.ts";

const choiceWords = /^(?:(?:what|how) about|tell me about|i (?:choose|pick|want)|pili ko|yung|ung)\s+/;
const ordinal = [
  /^(?:the )?(?:first|1st|number one|option one|option 1|una)(?: one)?$/,
  /^(?:the )?(?:second|2nd|number two|option two|option 2|pangalawa)(?: one)?$/,
  /^(?:the )?(?:third|3rd|number three|option three|option 3|pangatlo)(?: one)?$/,
];

/** Select only a unique option from the last verified list. A generic shared alias is ambiguous. */
export function resolveTreatmentChoice(question: string, options: Pick<TreatmentKnowledge, "slug" | "name">[]) {
  const normalized = normalizeSearchText(question).replace(choiceWords, "");
  const position = ordinal.findIndex((pattern) => pattern.test(normalized));
  if (position >= 0) return options[position];
  const matches = options.filter((option) => buildTreatmentAliases(option).includes(normalized));
  return matches.length === 1 ? matches[0] : undefined;
}

export function isStandaloneTreatmentName(question: string, treatment: Pick<TreatmentKnowledge, "slug" | "name">) {
  const normalized = normalizeSearchText(question);
  return buildTreatmentAliases(treatment).includes(normalized);
}

export const isRepeatRequest = (question: string) =>
  /^(?:repeat|repeat that|say that again|explain again|again please|pakiulit|ulit|ulit nga|paulit)(?: please| po)?[?!.\s]*$/.test(normalizeSearchText(question));
