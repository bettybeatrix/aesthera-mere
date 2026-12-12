export const publicationLabels = {
  "privacy-policy": "Privacy Policy",
  terms: "Terms of Use",
  "pre-treatment-care": "Pre-treatment care",
  "post-treatment-care": "Post-treatment care",
} as const;

export type PublicationId = keyof typeof publicationLabels;
export type PublicationCopy = Record<string, string>;
export type Publication = {
  draft: PublicationCopy | null;
  published: PublicationCopy | null;
  visibility: "original" | "published" | "unpublished";
  revision: number;
};

export const emptyPublication: Publication = { draft: null, published: null, visibility: "original", revision: 0 };

export function isPublicationId(value: string): value is PublicationId {
  return Object.hasOwn(publicationLabels, value);
}
