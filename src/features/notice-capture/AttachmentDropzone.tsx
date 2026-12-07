"use client";

import { useState, type ChangeEvent, type JSX } from "react";
import { Paperclip, X } from "lucide-react";
import type { AttachmentInput } from "@/shared/validation/compile-schemas";
import { MAX_ATTACHMENTS, validateAndEncodeFiles } from "@/features/notice-capture/attachment-helpers";

interface AttachmentDropzoneProps {
  readonly attachments: readonly AttachmentInput[];
  readonly onAdd: (items: readonly AttachmentInput[]) => void;
  readonly onRemove: (index: number) => void;
}

function AttachedFilesList(props: {
  readonly attachments: readonly AttachmentInput[];
  readonly onRemove: (index: number) => void;
}) {
  if (props.attachments.length === 0) return null;
  return (
    <ul className="flex flex-wrap gap-2" aria-label="Attached files">
      {props.attachments.map((file, idx) => (
        <li key={`${file.name}-${idx}`} className="inline-flex items-center gap-2 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3.5 py-1.5 text-sm">
          <span className="max-w-[200px] truncate font-medium">{file.name} ({file.mimeType})</span>
          <button
            type="button"
            onClick={() => props.onRemove(idx)}
            aria-label={`Remove ${file.name}`}
            className="inline-flex items-center gap-1 rounded-full border border-[var(--border-subtle)] px-2 py-0.5 text-xs font-semibold hover:border-[var(--accent-terracotta)]"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
            Remove
          </button>
        </li>
      ))}
    </ul>
  );
}

export function AttachmentDropzone({ attachments, onAdd, onRemove }: AttachmentDropzoneProps): JSX.Element {
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  async function handleFileChange(event: ChangeEvent<HTMLInputElement>): Promise<void> {
    const fileList = event.target.files;
    if (!fileList || fileList.length === 0) return;
    const { accepted, errors } = await validateAndEncodeFiles(Array.from(fileList), attachments.length);
    setErrorMessage(errors[0] ?? null);
    if (accepted.length > 0) onAdd(accepted);
    event.target.value = "";
  }

  return (
    <div className="space-y-2.5">
      <label
        htmlFor="notice-attachments"
        className="flex min-h-[48px] cursor-pointer flex-col items-start gap-1 rounded-[14px] border border-dashed border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-[18px] py-[12px] transition hover:border-[var(--accent-terracotta)]"
      >
        <span className="inline-flex items-center gap-2 text-[0.98rem] font-semibold">
          <Paperclip className="h-4 w-4 text-[var(--accent-warm)]" aria-hidden="true" />
          Supporting Documents or Audio ({attachments.length}/{MAX_ATTACHMENTS})
        </span>
        <span className="font-mono-code text-[var(--text-muted)]">
          PDF, PNG, JPG, WEBP, WAV, MP3, WEBM · Max 14 MB
        </span>
      </label>
      <input
        id="notice-attachments"
        type="file"
        multiple
        accept="image/png,image/jpeg,image/webp,application/pdf,audio/wav,audio/mpeg,audio/webm"
        onChange={handleFileChange}
        disabled={attachments.length >= MAX_ATTACHMENTS}
        className="sr-only"
      />
      {errorMessage ? <p role="alert" className="text-sm font-medium text-[var(--error-text)]">{errorMessage}</p> : null}
      <AttachedFilesList attachments={attachments} onRemove={onRemove} />
    </div>
  );
}
