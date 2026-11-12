import { get, type Types } from "@prequist/lanyard";
import { StatusLine } from "./StatusLine";

export async function PresenceLoader({
  discordID,
}: {
  discordID: Types.Snowflake;
}) {
  // Don't hold the line hostage to a slow API; the client socket catches up.
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 2000);
  const initialData = await get(discordID, { controller })
    .catch(() => undefined)
    .finally(() => clearTimeout(timeout));
  return <StatusLine discordID={discordID} initialData={initialData} />;
}
