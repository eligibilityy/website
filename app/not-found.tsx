import type { Metadata } from "next";
import { TextLink } from "@/components/TextLink";

export const metadata: Metadata = {
  title: "Page not found",
};

export default function NotFound() {
  return (
    <p>
      Either I moved this page or it never existed.{" "}
      <TextLink href="/">Go home</TextLink>
    </p>
  );
}
