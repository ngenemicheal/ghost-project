import { auth, currentUser } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { Suspense } from "react";

import { EditorShell } from "@/components/editor/editor-shell";
import { listProjects, listSharedProjects } from "@/lib/projects";
import type { ProjectSummary } from "@/types/project";

function toSummaries(projects: { id: string; name: string }[]): ProjectSummary[] {
  return projects.map(({ id, name }) => ({ id, name }));
}

async function EditorHomeData() {
  const { userId } = await auth();
  if (!userId) {
    redirect("/sign-in");
  }

  const user = await currentUser();
  const email = user?.primaryEmailAddress?.emailAddress;

  const [owned, shared] = await Promise.all([
    listProjects(userId),
    email ? listSharedProjects(email) : Promise.resolve([]),
  ]);

  return (
    <EditorShell
      ownedProjects={toSummaries(owned)}
      sharedProjects={toSummaries(shared)}
    />
  );
}

export default function EditorPage() {
  return (
    <Suspense>
      <EditorHomeData />
    </Suspense>
  );
}
