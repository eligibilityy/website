import { BackLink } from "@/components/entry/BackLink";
import { ContentTransition } from "@/components/presents/Transitions";
import { UsernameForm } from "@/components/presents/UsernameForm";

export default function UserNotFound() {
  return (
    <>
      <ContentTransition>
        <BackLink />
      </ContentTransition>
      <ContentTransition>
        <div className="flex flex-col gap-8">
          <header>
            <h1 className="text-lg font-medium text-gray-12">
              No presents under that name
            </h1>
            <p>
              Check the spelling and try again. Organizations don’t have a
              contribution graph, so use a personal account.
            </p>
          </header>
          <UsernameForm />
        </div>
      </ContentTransition>
    </>
  );
}
