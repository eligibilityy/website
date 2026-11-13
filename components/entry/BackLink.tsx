import Link from "next/link";

export function BackLink() {
  return (
    <Link
      href="/"
      className="self-start transition-colors duration-150 ease-out hover:text-gray-12"
    >
      ‹ Back
    </Link>
  );
}
