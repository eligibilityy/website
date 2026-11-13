import Link from "next/link";
import { EscapeToClose } from "./EscapeToClose";

export function BackLink() {
  return (
    <>
      <EscapeToClose href="/" />
      <Link
        href="/"
        className="self-start transition-colors duration-150 ease-out hover:text-gray-12"
      >
        ‹ Back
      </Link>
    </>
  );
}
