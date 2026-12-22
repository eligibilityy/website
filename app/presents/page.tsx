import type { Metadata } from "next";
import { BackLink } from "@/components/entry/BackLink";
import {
  ContentTransition,
  GraphTransition,
} from "@/components/presents/Transitions";
import { UsernameForm } from "@/components/presents/UsernameForm";
import { Presents } from "@/content/showcase/lab/demos/presents";

export const metadata: Metadata = {
  title: "Contribution Presents",
  description: "Turn your year on GitHub into presents you can unwrap.",
};

export default function PresentsPage() {
  return (
    <>
      <ContentTransition>
        <BackLink />
      </ContentTransition>
      <ContentTransition>
        <div className="flex flex-col gap-8">
          <header>
            <h1 className="text-lg font-medium text-gray-12">
              Contribution Presents
            </h1>
            <p>Turn your year on GitHub into presents you can unwrap.</p>
          </header>
          <UsernameForm />
        </div>
      </ContentTransition>
      <GraphTransition>
        <div>
          <div className="transition-opacity duration-300 ease-out group-has-aria-busy:opacity-50">
            <Presents />
          </div>
        </div>
      </GraphTransition>
    </>
  );
}
