import { StaggerItem } from "@/components/Stagger";
import { TextLink } from "@/components/TextLink";
import type { EntryLink } from "@/content/types";

export function EntryList({ links }: { links: EntryLink[] }) {
  return (
    <ul className="w-full">
      {links.map(({ title, description, href }) => (
        <StaggerItem as="li" key={href} className="border-gray-4">
          <TextLink
            href={href}
            className="-mx-3 block rounded-lg px-3 py-2 text-gray-12 transition-colors duration-260 ease-out hover:bg-gray-3"
          >
            {title}
            {description && (
              <span className="text-gray-11">, {description}</span>
            )}
          </TextLink>
        </StaggerItem>
      ))}
    </ul>
  );
}
