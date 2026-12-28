import { auth } from "@clerk/nextjs/server";
import { io } from "next/cache";
import { redirect } from "next/navigation";
import { Suspense } from "react";

import { EditorShell } from "@/components/editor/editor-shell";
import { getCurrentUserEmail } from "@/lib/current-user";
import { listProjects, listSharedProjects } from "@/lib/projects";
import type { ProjectSummary } from "@/types/project";

function toSummaries(projects: { id: string; name: string }[]): ProjectSummary[] {
  return projects.map(({ id, name }) => ({ id, name }));
}

async function EditorHomeData() {
  // This subtree reads per-user data at request time. With `partialPrefetching`,
  // `auth()` (headers) can resolve during runtime prerendering, and the following
  // Prisma query calls `crypto.randomUUID()` internally — Next.js flags that as an
  // unstable value during prerender ("blocking-prerender-crypto"). `io()` suspends
  // prerendering so everything below runs only on a real request.
  await io();

  const { userId } = await auth();
  if (!userId) {
    redirect("/sign-in");
  }

  const email = await getCurrentUserEmail();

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
