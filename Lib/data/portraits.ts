import portraits from "./driverPortraits.json";

/** One Wikimedia Commons photo and the credit its licence requires. Built by scripts/fetch_portraits.py. */
export type Portrait = {
  src: string;
  article: string;
  file: string;
  fileUrl: string | null;
  artist: string;
  license: string;
  licenseUrl: string | null;
};

const BY_CODE = portraits as Record<string, Portrait>;

export const portraitOf = (code: string): Portrait | undefined => BY_CODE[code.toUpperCase()];
export const allPortraits = (): [string, Portrait][] => Object.entries(BY_CODE).sort(([a], [b]) => a.localeCompare(b));
