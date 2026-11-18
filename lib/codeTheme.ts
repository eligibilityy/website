const color = (name: string) => `var(--code-${name})`;

const rule = (scope: string[], name: string, fontStyle = "") => ({
  scope,
  settings: { foreground: color(name), fontStyle },
});

export const xcodeDark = {
  name: "xcode-dark",
  type: "dark",
  colors: {
    "editor.background": color("background"),
    "editor.foreground": color("plain"),
  },
  tokenColors: [
    { settings: { foreground: color("plain") } },
    rule(["comment", "punctuation.definition.comment"], "comment"),
    rule(
      [
        "keyword",
        "keyword.control",
        "keyword.operator.new",
        "keyword.operator.expression",
        "storage.type",
        "storage.modifier",
        "constant.language",
        "variable.language",
      ],
      "keyword",
      "bold",
    ),
    rule(
      [
        "keyword.operator",
        "punctuation",
        "meta.brace",
        "meta.object-literal.key",
        "variable.parameter",
        "variable.other.readwrite",
        "variable.other.constant",
        "punctuation.definition.template-expression",
      ],
      "plain",
    ),
    rule(["string", "punctuation.definition.string"], "string"),
    rule(
      ["constant.numeric", "constant.character", "keyword.other.unit"],
      "number",
    ),
    rule(
      [
        "keyword.control.directive",
        "meta.preprocessor",
        "punctuation.definition.preprocessor",
      ],
      "preprocessor",
    ),
    rule(["markup.underline.link", "string.other.link"], "url"),
    rule(
      [
        "entity.name.type.alias",
        "entity.name.type.interface",
        "entity.name.type.class",
        "entity.name.type.enum",
        "entity.name.type.module",
      ],
      "type-declaration",
    ),
    rule(
      [
        "meta.definition.variable variable.other.constant",
        "meta.definition.variable variable.other.readwrite",
        "meta.definition.function entity.name.function",
        "meta.definition.method entity.name.function",
      ],
      "other-declaration",
    ),
    rule(
      ["entity.name.type", "entity.other.inherited-class", "support.class.component"],
      "project-type",
    ),
    rule(
      [
        "entity.name.function",
        "variable.other.property",
        "variable.other.object.property",
        "support.type.property-name",
        "entity.other.attribute-name",
      ],
      "project-name",
    ),
    rule(["support.type", "support.class", "entity.name.tag"], "library-type"),
    rule(
      ["support.function", "support.variable", "support.constant"],
      "library-name",
    ),
  ],
};
