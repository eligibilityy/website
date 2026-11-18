import { TransitionLink } from "@/components/PageTransition";
import { EscapeToClose } from "./EscapeToClose";

export function BackLink() {
  return (
    <>
      <EscapeToClose href="/" />
      <TransitionLink
        href="/"
        className="self-start transition-colors duration-150 ease-out hover:text-gray-12"
      >
        ‹ Back
      </TransitionLink>
    </>
  );
}
