import Image from "next/image";
import {
  DocumentTextIcon,
  FilmIcon,
  PhotoIcon,
} from "@heroicons/react/24/solid";

import calculator from "./app-icons/Calculator.png";
import calendar from "./app-icons/Calendar.png";
import finder from "./app-icons/Finder.png";
import folder from "./app-icons/Folder.png";
import mail from "./app-icons/Mail.png";
import music from "./app-icons/Music.png";
import notes from "./app-icons/Notes.png";
import photos from "./app-icons/Photos.png";
import preview from "./app-icons/Preview.png";
import safari from "./app-icons/Safari.png";
import terminal from "./app-icons/Terminal.png";

const PNGS = {
  calculator,
  calendar,
  finder,
  folder,
  mail,
  music,
  notes,
  photos,
  preview,
  safari,
  terminal,
};

const FILES = {
  document: { Icon: DocumentTextIcon, tile: "bg-white text-neutral-400" },
  image: { Icon: PhotoIcon, tile: "bg-white text-emerald-500" },
  movie: {
    Icon: FilmIcon,
    tile: "bg-neutral-900 text-white ring-1 ring-white/20",
  },
};

export type AppId = Exclude<keyof typeof PNGS, "folder">;
export type IconName = keyof typeof PNGS | keyof typeof FILES;

export function isApp(name: IconName): name is AppId {
  return name in PNGS && name !== "folder";
}

export function ItemIcon({
  name,
  badge,
  size = 32,
}: {
  name: IconName;
  badge?: AppId;
  size?: number;
}) {
  return (
    <span
      aria-hidden
      className="relative flex shrink-0 items-center justify-center"
      style={{ width: size, height: size }}
    >
      {name in FILES ? (
        <FileIcon kind={name as keyof typeof FILES} size={size} />
      ) : (
        <Image
          src={PNGS[name as keyof typeof PNGS]}
          alt=""
          width={size}
          height={size}
          draggable={false}
          className="select-none"
        />
      )}
      {badge && (
        <span className="absolute -right-1 -bottom-1">
          <ItemIcon name={badge} size={Math.round(size * 0.48)} />
        </span>
      )}
    </span>
  );
}

function FileIcon({ kind, size }: { kind: keyof typeof FILES; size: number }) {
  const { Icon, tile } = FILES[kind];
  return (
    <span
      className={`flex size-full items-center justify-center rounded-[calc(22%*var(--corner-k))] ${tile}`}
    >
      <Icon style={{ width: size * 0.6, height: size * 0.6 }} />
    </span>
  );
}
