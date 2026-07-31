"use client";

import * as React from "react";
import { MoreHorizontal, Pencil, Pin, PinOff, Trash2 } from "lucide-react";
import type { Note } from "@/lib/types";
import { fmtRelative } from "@/lib/format";
import { useCrm } from "@/lib/store";
import { useUi } from "@/lib/ui-store";
import { Button } from "@/components/ui/button";
import { Menu, MenuContent, MenuItem, MenuTrigger } from "@/components/ui/menu";
import { cn } from "@/lib/utils";

export function NoteCard({
  note,
  showCompany = true,
  className,
}: {
  note: Note;
  showCompany?: boolean;
  className?: string;
}) {
  const company = useCrm((s) => s.companies.find((c) => c.id === note.companyId));
  const saveNote = useCrm((s) => s.saveNote);
  const deleteNote = useCrm((s) => s.deleteNote);
  const ui = useUi();

  return (
    <article
      className={cn(
        "group relative flex flex-col rounded-card border border-border bg-bg-elevated p-3.5 transition-colors hover:border-border-strong",
        note.pinned && "border-accent-border bg-accent-subtle/30",
        className,
      )}
    >
      <div className="flex items-start gap-2">
        <button
          type="button"
          onClick={() => ui.openNote({ noteId: note.id })}
          className="min-w-0 flex-1 text-left"
        >
          <h3 className="truncate text-[13px] font-semibold tracking-tight">{note.title}</h3>
        </button>

        {note.pinned && <Pin className="size-3.5 shrink-0 fill-current text-accent" />}

        <Menu>
          <MenuTrigger asChild>
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label="Not işlemleri"
              className="-mt-1 -mr-1 opacity-0 transition-opacity group-hover:opacity-100 focus-visible:opacity-100"
            >
              <MoreHorizontal />
            </Button>
          </MenuTrigger>
          <MenuContent align="end">
            <MenuItem onSelect={() => ui.openNote({ noteId: note.id })}>
              <Pencil /> Düzenle
            </MenuItem>
            <MenuItem onSelect={() => void saveNote({ id: note.id, pinned: !note.pinned })}>
              {note.pinned ? <PinOff /> : <Pin />}
              {note.pinned ? "Sabitlemeyi kaldır" : "Sabitle"}
            </MenuItem>
            <MenuItem danger onSelect={() => void deleteNote(note.id)}>
              <Trash2 /> Sil
            </MenuItem>
          </MenuContent>
        </Menu>
      </div>

      <button
        type="button"
        onClick={() => ui.openNote({ noteId: note.id })}
        className="mt-1.5 text-left"
      >
        <p className="line-clamp-5 text-[12px] leading-relaxed whitespace-pre-line text-fg-muted">
          {note.content || "Boş not"}
        </p>
      </button>

      <div className="mt-3 flex items-center gap-2 text-[11px] text-fg-subtle">
        {showCompany && company && (
          <>
            <button
              type="button"
              onClick={() => ui.openDetail(company.id)}
              className="truncate font-medium text-accent hover:underline"
            >
              {company.name}
            </button>
            <span>·</span>
          </>
        )}
        <span>{fmtRelative(note.updatedAt)}</span>
      </div>
    </article>
  );
}
