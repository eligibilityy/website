const formatter = new Intl.DateTimeFormat("en-US", {
  month: "long",
  day: "numeric",
  year: "numeric",
  timeZone: "Asia/Manila",
});

export function LastUpdated() {
  const iso = process.env.LAST_UPDATED;
  if (!iso) return null;

  return (
    <p className="text-xs text-gray-9">
      Last Updated <time dateTime={iso}>{formatter.format(new Date(iso))}</time>
    </p>
  );
}
