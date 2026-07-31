"use client";

import * as React from "react";
import { toast } from "sonner";
import { Pin, Trash2 } from "lucide-react";
import {
  Dialog,
  DialogBody,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Field, Input, Textarea } from "@/components/ui/field";
import { CompanyPicker } from "@/components/shared/company-picker";
import type { Note } from "@/lib/types";
import { useCrm } from "@/lib/store";
import { useUi } from "@/lib/ui-store";
import { cn } from "@/lib/utils";

function NoteForm({
  note,
  initialCompanyId,
  onDone,
}: {
  note: Note | null;
  initialCompanyId: string | null;
  onDone: () => void;
}) {
  const saveNote = useCrm((s) => s.saveNote);
  const deleteNote = useCrm((s) => s.deleteNote);

  const [title, setTitle] = React.useState(note?.title ?? "");
  const [content, setContent] = React.useState(note?.content ?? "");
  const [companyId, setCompanyId] = React.useState<string | null>(
    note?.companyId ?? initialCompanyId,
  );
  const [pinned, setPinned] = React.useState(note?.pinned ?? false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    await saveNote({
      id: note?.id,
      title: title.trim() || "Başlıksız not",
      content,
      companyId,
      pinned,
    });
    toast.success(note ? "Not güncellendi" : "Not eklendi");
    onDone();
  };

  const remove = async () => {
    if (!note) return;
    await deleteNote(note.id);
    toast.success("Not silindi");
    onDone();
  };

  return (
    <form onSubmit={submit} className="flex min-h-0 flex-col">
      <DialogHeader>
        <DialogTitle>{note ? "Notu düzenle" : "Yeni not"}</DialogTitle>
      </DialogHeader>

      <DialogBody className="grid gap-4">
        <Field label="Başlık">
          <Input
            autoFocus
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Satış konuşmasının açılışı"
          />
        </Field>
        <Field label="İçerik">
          <Textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Aklında tutmak istediğin her şey…"
            className="min-h-56"
          />
        </Field>
        <div className="flex flex-wrap items-end gap-3">
          <Field label="Firma" className="min-w-56 flex-1">
            <CompanyPicker
              value={companyId}
              onChange={setCompanyId}
              allowEmpty
              placeholder="Genel not"
            />
          </Field>
          <Button
            type="button"
            variant={pinned ? "primary" : "secondary"}
            onClick={() => setPinned((p) => !p)}
          >
            <Pin className={cn(pinned && "fill-current")} />
            {pinned ? "Sabitlendi" : "Sabitle"}
          </Button>
        </div>
      </DialogBody>

      <DialogFooter>
        {note && (
          <Button type="button" variant="ghost" onClick={remove} className="mr-auto text-danger">
            <Trash2 /> Sil
          </Button>
        )}
        <Button type="button" variant="ghost" onClick={onDone}>
          Vazgeç
        </Button>
        <Button type="submit" variant="primary">
          Kaydet
        </Button>
      </DialogFooter>
    </form>
  );
}

export function NoteDialog() {
  const dialog = useUi((s) => s.noteDialog);
  const closeAll = useUi((s) => s.closeAll);
  const note = useCrm((s) => s.notes.find((n) => n.id === dialog.noteId) ?? null);

  return (
    <Dialog open={dialog.open} onOpenChange={(v) => !v && closeAll()}>
      <DialogContent size="lg">
        <NoteForm
          key={dialog.noteId ?? `new:${dialog.companyId ?? ""}`}
          note={note}
          initialCompanyId={dialog.companyId ?? null}
          onDone={closeAll}
        />
      </DialogContent>
    </Dialog>
  );
}
