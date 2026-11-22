import type { Types } from "@prequist/lanyard";

export type PresenceSummary =
  | {
      kind: "spotify";
      song: string;
      artist: string | null;
      trackId: string | null;
    }
  | { kind: "text"; text: string };

export const statusDot: Record<Types.DiscordStatus, string> = {
  online: "bg-green-9",
  idle: "bg-amber-400",
  dnd: "bg-red-500",
  offline: "bg-gray-8",
};

export function describePresence(presence: Types.Presence): PresenceSummary {
  if (presence.spotify !== null) {
    const { song, artist, track_id } = presence.spotify;
    return {
      kind: "spotify",
      song,
      artist: artist?.replaceAll("; ", ", ") ?? null,
      trackId: track_id,
    };
  }

  const playing = presence.activities.find((a) => a.type === 0);
  if (playing !== undefined) {
    return {
      kind: "text",
      text:
        playing.details !== undefined
          ? `${playing.name}: ${playing.details}`
          : `I'm currently on ${playing.name}`,
    };
  }

  // const custom = presence.activities.find((a) => a.type === 4);
  // if (custom !== undefined && custom.state) return custom.state;

  const fallback: Record<Types.DiscordStatus, string> = {
    online: "I'm online doing something",
    idle: "Away for a bit",
    dnd: "Busy",
    offline: "Offline",
  };
  return { kind: "text", text: fallback[presence.discord_status] };
}
