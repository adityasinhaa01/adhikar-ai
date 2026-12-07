import type { AttachmentInput } from "@/shared/validation/compile-schemas";
import { ALLOWED_MIME_TYPES } from "@/shared/validation/compile-schemas";

export const MAX_ATTACHMENTS = 3;
const MAX_FILE_BYTES = 4 * 1024 * 1024;

function isAllowedMimeType(mimeType: string): mimeType is AttachmentInput["mimeType"] {
  return (ALLOWED_MIME_TYPES as readonly string[]).includes(mimeType);
}

function readFileAsBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result !== "string") {
        reject(new Error("Unexpected file reader result"));
        return;
      }
      const commaIndex = reader.result.indexOf(",");
      resolve(commaIndex >= 0 ? reader.result.slice(commaIndex + 1) : reader.result);
    };
    reader.onerror = () => reject(reader.error ?? new Error("Unable to read file"));
    reader.readAsDataURL(file);
  });
}

export async function validateAndEncodeFiles(
  files: readonly File[],
  existingCount: number,
): Promise<{ readonly accepted: readonly AttachmentInput[]; readonly errors: readonly string[] }> {
  const accepted: AttachmentInput[] = [];
  const errors: string[] = [];

  for (const file of files) {
    if (existingCount + accepted.length >= MAX_ATTACHMENTS) {
      errors.push(`Maximum ${MAX_ATTACHMENTS} attachments allowed.`);
      break;
    }
    if (!isAllowedMimeType(file.type)) {
      errors.push(`${file.name}: unsupported file type (${file.type || "unknown"}).`);
      continue;
    }
    if (file.size > MAX_FILE_BYTES) {
      errors.push(`${file.name}: exceeds 4 MB per-file limit.`);
      continue;
    }
    const base64Data = await readFileAsBase64(file);
    accepted.push({ name: file.name, mimeType: file.type, base64Data });
  }

  return { accepted, errors };
}
