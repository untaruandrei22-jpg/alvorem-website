import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Showroom } from "@/components/showroom/Showroom";
import { cases } from "@/components/showroom/content";
import { projectIds, type ProjectId } from "@/components/showroom/model";
import { showroomEnabled } from "@/lib/showroom-dev";

type Props = { params: Promise<{ project: string }> };

function projectId(value: string) {
  return projectIds.find((project: ProjectId) => project === value);
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const project = projectId((await params).project);
  if (!project || !await showroomEnabled()) return {};
  return {
    title: `${cases[project].title[0]} · ALVOREM`,
    description: cases[project].short[0],
    robots: { index: false, follow: false },
    openGraph: null,
  };
}

export default async function ShowroomProject({ params }: Props) {
  const project = projectId((await params).project);
  if (!project || !await showroomEnabled()) notFound();
  return <Showroom project={project} />;
}
