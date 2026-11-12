"use client";

import { useEffect, useState, type ReactNode } from "react";
import { useLanyard, type Types } from "use-lanyard";
import { statusDot, describePresence } from "@/lib/presence";
import { useHydrated } from "@/lib/useHydrated";

// The socket reports no errors, so silence past this point counts as a failure.
const SOCKET_GRACE_MS = 4000;

type StatusLineProps = {
  discordID: Types.Snowflake;
  initialData: Types.Presence | undefined;
};

export function StatusLine({ discordID, initialData }: StatusLineProps) {
  const live = useLanyard(discordID, { initialData });
  const hydrated = useHydrated();
  const presence = hydrated ? live : initialData;

  const [socketGaveUp, setSocketGaveUp] = useState(false);
  useEffect(() => {
    const timeout = setTimeout(() => setSocketGaveUp(true), SOCKET_GRACE_MS);
    return () => clearTimeout(timeout);
  }, []);

  if (presence === undefined) {
    return (
      <StatusText dot={statusDot.offline}>
        {socketGaveUp ? "Offline" : "…"}
      </StatusText>
    );
  }

  return (
    <StatusText dot={statusDot[presence.discord_status]}>
      {describePresence(presence)}
    </StatusText>
  );
}

export function StatusText({
  dot,
  children,
}: {
  dot: string;
  children: ReactNode;
}) {
  return (
    <p>
      <span
        aria-hidden="true"
        className={`mr-2 inline-block size-1.5 rounded-full align-middle ${dot}`}
      />
      {children}
    </p>
  );
}
