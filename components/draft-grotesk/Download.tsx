"use client";

import { Dialog } from "@base-ui/react/dialog";
import { ChatBubbleLeftIcon, XMarkIcon } from "@heroicons/react/16/solid";
import { useRef, useState, type ReactNode } from "react";
import { DOWNLOAD, NEW_ISSUE } from "./sections";
import { buttonStyles } from "./styles";
import { useScrollLock } from "./useScrollLock";

const dialog = Dialog.createHandle();

/** Starts the download and opens the dialog over the page. */
export function DownloadLink({
  className,
  children,
}: {
  className: string;
  children: ReactNode;
}) {
  return (
    <a
      href={DOWNLOAD}
      onClick={() => dialog.open(null)}
      className={className}
    >
      {children}
    </a>
  );
}

const motionStyles =
  "transition-[opacity,scale,translate] duration-300 ease-out data-ending-style:duration-200 motion-reduce:transition-none";

/** Asks for feedback once the download has started. */
export function DownloadDialog() {
  // Inside the page, so the dialog gets its font.
  const containerRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  useScrollLock(open);

  return (
    <div ref={containerRef}>
      {/* The page has its own scroll lock, because of Lenis */}
      <Dialog.Root handle={dialog} modal="trap-focus" onOpenChange={setOpen}>
        <Dialog.Portal container={containerRef}>
          <Dialog.Backdrop
            className={`fixed inset-0 z-20 touch-none bg-(--paper)/40 backdrop-blur-md ${motionStyles} data-ending-style:opacity-0 data-starting-style:opacity-0`}
          />
          <Dialog.Popup
            className={`fixed top-1/2 left-1/2 z-20 max-h-[calc(100svh-32px)] w-[min(420px,calc(100vw-32px))] -translate-x-1/2 -translate-y-1/2 overflow-y-auto overscroll-contain rounded-[20px] bg-(--ink) p-6 text-(--paper) outline-none ${motionStyles} data-ending-style:scale-97 data-ending-style:opacity-0 data-starting-style:scale-97 data-starting-style:opacity-0 [&_:focus-visible]:outline-(--paper)`}
          >
            <Dialog.Title className="pr-8 text-[22px] leading-[1.25] font-medium">
              Your download has started
            </Dialog.Title>
            <Dialog.Description className="mt-2.5 text-[15px] text-pretty">
              Missing a glyph, or does something look off? Open an issue on
              GitHub. Any feedback helps!
            </Dialog.Description>
            <a
              href={NEW_ISSUE}
              target="_blank"
              rel="noreferrer"
              className={`${buttonStyles} mt-6 bg-(--paper)! text-(--ink)! hover:bg-(--paper)/88!`}
            >
              <ChatBubbleLeftIcon className="size-4" />
              Open an issue
            </a>
            <Dialog.Close
              aria-label="Close"
              className="absolute top-4 right-4 flex size-8 cursor-pointer items-center justify-center rounded-full transition-colors duration-150 hover:bg-(--paper)/14"
            >
              <XMarkIcon className="size-4" />
            </Dialog.Close>
          </Dialog.Popup>
        </Dialog.Portal>
      </Dialog.Root>
    </div>
  );
}
