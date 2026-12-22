export default function PresentsLayout({ children }: LayoutProps<"/presents">) {
  return (
    <article className="group relative left-1/2 flex w-full -translate-x-1/2 flex-col gap-8 lg:has-data-wide:w-[896px] xl:has-data-wide:w-[1120px]">
      {children}
    </article>
  );
}
