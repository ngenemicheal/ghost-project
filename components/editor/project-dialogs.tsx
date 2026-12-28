"use client";

import type { FormEvent } from "react";

import { EditorDialog } from "@/components/editor/editor-dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { useProjectActions } from "@/hooks/use-project-actions";

type ProjectDialogsState = ReturnType<typeof useProjectActions>;

interface ProjectDialogsProps {
  state: ProjectDialogsState;
}

const FORM_ID = "project-name-form";

export function ProjectDialogs({ state }: ProjectDialogsProps) {
  const { dialog, name, setName, roomIdPreview, isLoading, canSubmit, close, submit } =
    state;

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void submit();
  }

  const cancelButton = (
    <Button
      type="button"
      variant="ghost"
      onClick={close}
      disabled={isLoading}
      className="text-copy-muted hover:bg-subtle hover:text-copy-primary"
    >
      Cancel
    </Button>
  );

  const nameForm = (
    <form id={FORM_ID} onSubmit={handleSubmit} className="space-y-2">
      <Input
        autoFocus
        value={name}
        onChange={(event) => setName(event.target.value)}
        placeholder="Project name"
        aria-label="Project name"
        disabled={isLoading}
        className="rounded-xl border-surface-border bg-base text-copy-primary"
      />
      {dialog.type === "create" ? (
        <p className="text-xs text-copy-muted">
          Room ID:{" "}
          <span className="font-mono text-copy-secondary">
            {roomIdPreview || "your-project-room"}
          </span>
        </p>
      ) : null}
    </form>
  );

  return (
    <>
      <EditorDialog
        open={dialog.type === "create"}
        onOpenChange={(open) => !open && close()}
        title="Create Project"
        description="Give your new architecture workspace a name."
        footer={
          <>
            {cancelButton}
            <Button
              type="submit"
              form={FORM_ID}
              disabled={!canSubmit || isLoading}
            >
              {isLoading ? "Creating..." : "Create"}
            </Button>
          </>
        }
      >
        {nameForm}
      </EditorDialog>

      <EditorDialog
        open={dialog.type === "rename"}
        onOpenChange={(open) => !open && close()}
        title="Rename Project"
        description={
          dialog.type === "rename"
            ? `Rename "${dialog.project.name}" to something new.`
            : undefined
        }
        footer={
          <>
            {cancelButton}
            <Button
              type="submit"
              form={FORM_ID}
              disabled={!canSubmit || isLoading}
            >
              {isLoading ? "Renaming..." : "Rename"}
            </Button>
          </>
        }
      >
        {nameForm}
      </EditorDialog>

      <EditorDialog
        open={dialog.type === "delete"}
        onOpenChange={(open) => !open && close()}
        title="Delete Project"
        description={
          dialog.type === "delete"
            ? `Are you sure you want to delete "${dialog.project.name}"? This action cannot be undone.`
            : undefined
        }
        footer={
          <>
            {cancelButton}
            <Button
              type="button"
              variant="destructive"
              onClick={() => void submit()}
              disabled={isLoading}
            >
              {isLoading ? "Deleting..." : "Delete"}
            </Button>
          </>
        }
      />
    </>
  );
}
