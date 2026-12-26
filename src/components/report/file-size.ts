const KILOBYTE = 1024;
const MEGABYTE = KILOBYTE * 1024;

/** A file size for people: "212 KB", "1.4 MB". Whole numbers of bytes in, text out; no money or time maths. */
export function formatFileSize(bytes: number): string {
  if (bytes < KILOBYTE) return `${bytes} B`;
  if (bytes < MEGABYTE) return `${Math.round(bytes / KILOBYTE)} KB`;
  return `${(bytes / MEGABYTE).toFixed(1)} MB`;
}
