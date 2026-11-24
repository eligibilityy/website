// Port of "Vercel (Dark)" (gantoreno.vscode-vercel-theme). Rules keep the
// original order, since TextMate breaks specificity ties by the later rule.
const color = (name: string) => `var(--code-${name})`;

const rule = (scope: string | string[], name: string, fontStyle = "") => ({
  scope,
  settings: { foreground: color(name), fontStyle },
});

export const vercelDark = {
  name: "vercel-dark",
  type: "dark",
  colors: {
    "editor.background": color("background"),
    "editor.foreground": color("plain"),
  },
  tokenColors: [
    { settings: { foreground: color("plain") } },
    rule(["comment", "punctuation.definition.comment", "string.comment"], "comment"),
    rule(["entity.other.attribute-name"], "purple"),
    rule(
      [
        "constant",
        "entity.name.constant",
        "variable.other.constant",
        "variable.language",
        "entity",
      ],
      "blue",
    ),
    rule(["entity.name", "meta.export.default", "meta.definition.variable"], "blue"),
    rule(
      [
        "variable.parameter.function",
        "meta.jsx.children",
        "meta.block",
        "meta.tag.attributes",
        "entity.name.constant",
        "meta.object.member",
        "meta.embedded.expression",
        "meta.template.expression",
        "string.other.begin.yaml",
        "string.other.end.yaml",
      ],
      "plain",
    ),
    rule(["entity.name.function", "support.type.primitive"], "purple"),
    rule(["support.class.component"], "blue"),
    rule("keyword", "pink"),
    rule(
      [
        "keyword.operator",
        "storage.type.function.arrow",
        "punctuation.separator.key-value.css",
        "entity.name.tag.yaml",
        "punctuation.separator.key-value.mapping.yaml",
      ],
      "pink",
    ),
    rule(["storage", "storage.type"], "pink"),
    rule(
      ["storage.modifier.package", "storage.modifier.import", "storage.type.java"],
      "plain",
    ),
    rule(
      [
        "string",
        "punctuation.definition.string",
        "string punctuation.section.embedded source",
        "entity.name.tag",
      ],
      "green",
    ),
    rule("support", "pink"),
    rule(
      [
        "support.type.object.module",
        "variable.other.object",
        "support.type.property-name.css",
      ],
      "blue",
    ),
    rule("meta.property-name", "blue"),
    rule("variable", "plain"),
    rule("variable.other", "plain"),
    rule(
      [
        "invalid.broken",
        "invalid.deprecated",
        "invalid.illegal",
        "invalid.unimplemented",
        "message.error",
      ],
      "pink",
    ),
    rule("string source", "plain"),
    rule("string variable", "blue"),
    rule(["source.regexp", "string.regexp"], "blue"),
    rule(
      [
        "string.regexp.character-class",
        "string.regexp constant.character.escape",
        "string.regexp source.ruby.embedded",
        "string.regexp string.regexp.arbitrary-repitition",
      ],
      "blue",
    ),
    rule("string.regexp constant.character.escape", "blue", "bold"),
    rule("support.constant", "blue"),
    rule("support.variable", "blue"),
    rule("meta.module-reference", "blue"),
    rule("punctuation.definition.list.begin.markdown", "orange"),
    rule(["markup.heading", "markup.heading entity.name"], "blue", "bold"),
    rule("markup.quote", "blue"),
    rule("markup.italic", "plain", "italic"),
    rule("markup.bold", "plain", "bold"),
    rule("markup.raw", "blue"),
    rule(
      ["markup.deleted", "meta.diff.header.from-file", "punctuation.definition.deleted"],
      "pink",
    ),
    rule(
      ["markup.inserted", "meta.diff.header.to-file", "punctuation.definition.inserted"],
      "blue",
    ),
    rule(["markup.changed", "punctuation.definition.changed"], "orange"),
    rule(["markup.ignored", "markup.untracked"], "gray"),
    rule("meta.diff.range", "purple", "bold"),
    rule("meta.diff.header", "blue"),
    rule("meta.separator", "blue", "bold"),
    rule("meta.output", "blue"),
    rule("meta.export.default", "plain"),
    rule(["constant.other.reference.link", "string.other.link"], "blue", "underline"),
  ],
};
