import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { CopyLink } from "@/components/presents/CopyLink";
import { MorphLink } from "@/components/presents/MorphLink";
import { buttonStyles } from "@/components/presents/styles";
import {
  ContentTransition,
  GraphTransition,
} from "@/components/presents/Transitions";
import { TextLink } from "@/components/TextLink";
import { Presents } from "@/content/showcase/lab/demos/presents";
import { avatarUrl, getContributions } from "@/lib/github";

export async function generateMetadata({
  params,
}: PageProps<"/presents/[username]">): Promise<Metadata> {
  const { username } = await params;
  const title = `${username}’s year in presents`;
  const description = "Unwrap a year of GitHub contributions.";
  const image = {
    url: `/presents/${username}/card.png`,
    width: 1200,
    height: 630,
    alt: title,
  };
  return {
    title,
    description,
    robots: { index: false },
    openGraph: { title, description, images: [image] },
    twitter: { card: "summary_large_image", images: [image] },
  };
}

export default async function UserPresentsPage({
  params,
}: PageProps<"/presents/[username]">) {
  const { username } = await params;
  const calendar = await getContributions(username);
  if (!calendar) notFound();

  return (
    <>
      <ContentTransition>
        <header className="flex items-center gap-3">
          <Image
            src={avatarUrl(username, 120)}
            alt=""
            width={40}
            height={40}
            unoptimized
            preload
            className="size-10 rounded-full bg-gray-3"
          />
          <h1 className="text-lg font-medium text-gray-12">
            {username}&apos;s year in presents
          </h1>
        </header>
      </ContentTransition>
      <GraphTransition>
        <div data-wide className="lg:[zoom:1.4] xl:[zoom:1.75] [&>figure]:mb-0">
          <Presents calendar={calendar} />
        </div>
      </GraphTransition>
      <ContentTransition>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
          <div className="flex gap-2">
            <CopyLink />
            <a
              href={`/presents/${username}/card.png`}
              download={`${username}-presents.png`}
              className={buttonStyles}
            >
              Download image
            </a>
          </div>
          <MorphLink href="/presents">Wrap your own year</MorphLink>
          <TextLink href={`https://github.com/${username}`}>
            GitHub profile
          </TextLink>
        </div>
      </ContentTransition>
    </>
  );
}
