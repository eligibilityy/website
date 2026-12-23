/** Sections in page order. The hero links to the ones marked `main`. */
export const sections = [
  { id: "information", title: "Information", main: true },
  { id: "alphabet", title: "Alphabet", main: false },
  { id: "features", title: "Features", main: true },
  { id: "specimens", title: "Specimens", main: true },
  { id: "text", title: "Text", main: true },
  { id: "optical", title: "Optical size", main: true },
  { id: "glyphs", title: "Glyphs", main: true },
  { id: "use", title: "Use", main: false },
  { id: "license", title: "License", main: true },
];

export const REPO = "https://github.com/eligibilityy/draft-grotesk";

/** Always the newest release on GitHub. */
export const DOWNLOAD = `${REPO}/releases/latest/download/DraftGrotesk.zip`;

export const NEW_ISSUE = `${REPO}/issues/new`;
