"use client";

import { useEffect, useState, type ReactNode } from "react";
import { useLanyard, type Types } from "use-lanyard";
import { statusDot, describePresence } from "@/lib/presence";
import { useHydrated } from "@/lib/useHydrated";
import { TextLink } from "@/components/TextLink";

const SOCKET_GRACE_MS = 4000;

export function StatusLine({ discordID }: { discordID: Types.Snowflake }) {
  const live = useLanyard(discordID);
  const hydrated = useHydrated();
  const presence = hydrated ? live : undefined;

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

  const summary = describePresence(presence);

  return (
    <StatusText dot={statusDot[presence.discord_status]}>
      {summary.kind === "spotify" ? (
        <>
          Listening to{" "}
          {summary.trackId !== null ? (
            <TextLink
              href={`https://open.spotify.com/track/${summary.trackId}`}
            >
              {summary.song}
            </TextLink>
          ) : (
            summary.song
          )}{" "}
          {summary.artist && <>by {summary.artist}</>}
        </>
      ) : (
        summary.text
      )}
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
