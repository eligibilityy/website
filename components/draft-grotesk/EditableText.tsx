import type { ComponentProps } from "react";

type EditableTextProps = Omit<ComponentProps<"p">, "children"> & {
  label: string;
  children: string;
};

/** Sample text that visitors can replace with their own. */
export function EditableText({
  label,
  className,
  ...props
}: EditableTextProps) {
  return (
    <p
      contentEditable="plaintext-only"
      suppressContentEditableWarning
      spellCheck={false}
      role="textbox"
      aria-label={label}
      className={`cursor-text focus-visible:shadow-[0_1px_0_var(--ink)] focus-visible:outline-0 ${className}`}
      {...props}
    />
  );
}
