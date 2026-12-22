"use client";

import { ContentTransition } from "@/components/presents/Transitions";
import { buttonStyles } from "@/components/presents/styles";

export default function UserPresentsError({ retry }: { retry: () => void }) {
  return (
    <ContentTransition>
      <div className="flex flex-col items-start gap-4">
        <p>Couldn’t load contributions from GitHub. Try again in a minute.</p>
        <button type="button" onClick={() => retry()} className={buttonStyles}>
          Try again
        </button>
      </div>
    </ContentTransition>
  );
}
