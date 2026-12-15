"use client";

import { PreviewCard } from "@base-ui/react/preview-card";
import Image, { type StaticImageData } from "next/image";
import type { ReactElement } from "react";

export type LinkPreviewContent = {
  image: StaticImageData | string;
  title?: string;
  description?: string;
};

const linkPreview = PreviewCard.createHandle<LinkPreviewContent>();

export function LinkPreview({
  preview,
  children,
}: {
  preview: LinkPreviewContent;
  children: ReactElement;
}) {
  return (
    <PreviewCard.Trigger
      handle={linkPreview}
      payload={preview}
      render={children}
      delay={200}
      closeDelay={150}
    />
  );
}

export function LinkPreviewCard() {
  return (
    <PreviewCard.Root handle={linkPreview}>
      {({ payload }) => (
        <PreviewCard.Portal>
          <PreviewCard.Positioner
            side="top"
            sideOffset={8}
            collisionPadding={12}
            className="z-50 h-(--positioner-height) w-(--positioner-width) transition-[top,left,right,bottom,transform] duration-350 ease-out motion-reduce:transition-none"
          >
            <PreviewCard.Popup className="h-(--popup-height,auto) w-(--popup-width,auto) origin-(--transform-origin) rounded-xl border border-gray-4 bg-gray-2 text-sm text-gray-11 shadow-lg shadow-black/40 transition-[width,height,scale,opacity] duration-[350ms,350ms,150ms,150ms] ease-out data-ending-style:scale-95 data-ending-style:opacity-0 data-ending-style:duration-100 data-starting-style:scale-95 data-starting-style:opacity-0 motion-reduce:transition-opacity motion-reduce:duration-150">
              <PreviewCard.Viewport
                className={[
                  "relative size-full overflow-clip rounded-[11px]",
                  "*:transition-[translate,opacity,filter] *:duration-[350ms,175ms,350ms] *:ease-out",
                  "*:data-current:data-starting-style:opacity-0 *:data-previous:data-ending-style:opacity-0",
                  "motion-safe:*:data-current:data-starting-style:blur-[4px] motion-safe:*:data-previous:data-ending-style:blur-[4px]",
                  "motion-safe:data-[activation-direction~=left]:*:data-current:data-starting-style:-translate-x-[30%]",
                  "motion-safe:data-[activation-direction~=left]:*:data-previous:data-ending-style:translate-x-[30%]",
                  "motion-safe:data-[activation-direction~=right]:*:data-current:data-starting-style:translate-x-[30%]",
                  "motion-safe:data-[activation-direction~=right]:*:data-previous:data-ending-style:-translate-x-[30%]",
                ].join(" ")}
              >
                {payload !== undefined && <PreviewContent {...payload} />}
              </PreviewCard.Viewport>
            </PreviewCard.Popup>
          </PreviewCard.Positioner>
        </PreviewCard.Portal>
      )}
    </PreviewCard.Root>
  );
}

function PreviewContent({ image, title, description }: LinkPreviewContent) {
  return (
    <div className="w-64 p-1">
      <div className="relative aspect-4/3 overflow-hidden rounded-lg bg-gray-3">
        <Image src={image} alt="" fill sizes="256px" className="object-cover" />
      </div>
      {(title !== undefined || description !== undefined) && (
        <div className="flex flex-col px-2 py-1.5">
          {title !== undefined && (
            <span className="font-medium text-gray-12">{title}</span>
          )}
          {description !== undefined && <span>{description}</span>}
        </div>
      )}
    </div>
  );
}
