import { Conversation } from "@/components/chat/Conversation";
import type { Message } from "@/data/conversation";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Page not found",
};

const notFoundConversation: Message[] = [
  { kind: "text", from: "visitor", text: "What page is this?" },
  {
    kind: "text",
    from: "elijah",
    text: "Not sure. Either I moved the content or this page never existed.",
  },
  {
    kind: "text",
    from: "elijah",
    text: [{ label: "Go home", href: "/" }],
  },
];

export default function NotFound() {
  return <Conversation messages={notFoundConversation} />;
}
