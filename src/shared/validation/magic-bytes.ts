import { AppError } from "@/shared/errors/app-error";

type SupportedMimeType =
  | "image/png"
  | "image/jpeg"
  | "image/webp"
  | "application/pdf"
  | "audio/wav"
  | "audio/mpeg"
  | "audio/webm";

function startsWithBytes(buf: Buffer, bytes: readonly number[], offset = 0): boolean {
  if (buf.length < offset + bytes.length) return false;
  return bytes.every((byte, idx) => buf[offset + idx] === byte);
}

const SIGNATURE_MATCHERS: Record<SupportedMimeType, (buf: Buffer) => boolean> = {
  "application/pdf": (buf) => startsWithBytes(buf, [0x25, 0x50, 0x44, 0x46, 0x2d]),
  "image/png": (buf) => startsWithBytes(buf, [0x89, 0x50, 0x4e, 0x47]),
  "image/jpeg": (buf) => startsWithBytes(buf, [0xff, 0xd8, 0xff]),
  "image/webp": (buf) =>
    startsWithBytes(buf, [0x52, 0x49, 0x46, 0x46]) && startsWithBytes(buf, [0x57, 0x45, 0x42, 0x50], 8),
  "audio/wav": (buf) =>
    startsWithBytes(buf, [0x52, 0x49, 0x46, 0x46]) && startsWithBytes(buf, [0x57, 0x41, 0x56, 0x45], 8),
  "audio/mpeg": (buf) =>
    startsWithBytes(buf, [0x49, 0x44, 0x33]) ||
    startsWithBytes(buf, [0xff, 0xfb]) ||
    startsWithBytes(buf, [0xff, 0xf3]) ||
    startsWithBytes(buf, [0xff, 0xf2]),
  "audio/webm": (buf) => startsWithBytes(buf, [0x1a, 0x45, 0xdf, 0xa3]),
};

function matchesMimeSignature(buf: Buffer, mimeType: SupportedMimeType): boolean {
  return SIGNATURE_MATCHERS[mimeType](buf);
}

/** Decodes base64 attachment data and verifies its leading binary magic-byte signature against its MIME type. */
export function assertValidMagicBytes(base64Data: string, mimeType: SupportedMimeType): Buffer {
  const cleaned = base64Data.replace(/^data:[^;]+;base64,/, "").trim();
  const buffer = Buffer.from(cleaned, "base64");
  if (buffer.length < 4 || !matchesMimeSignature(buffer, mimeType)) {
    throw new AppError(
      "INVALID_FILE_SIGNATURE",
      415,
      `Uploaded file binary signature does not match declared MIME type ${mimeType}.`,
    );
  }
  return buffer;
}
