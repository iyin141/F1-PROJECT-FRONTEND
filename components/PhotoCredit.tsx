import type { Portrait } from "@/Lib/data/portraits";

/** "Photo: <author>, <licence>, via Wikimedia Commons" with the links CC BY / BY-SA and OGL attribution expects. */
export function PhotoCredit({ p, className = "" }: { p: Portrait; className?: string }) {
  const link = "underline decoration-dotted underline-offset-2 hover:text-text";
  return (
    <span className={`font-mono text-[10px] leading-4 text-text-dim ${className}`}>
      Photo:{" "}
      {p.fileUrl ? <a href={p.fileUrl} target="_blank" rel="noopener noreferrer" className={link}>{p.artist}</a> : p.artist},{" "}
      {p.licenseUrl ? <a href={p.licenseUrl} target="_blank" rel="noopener noreferrer license" className={link}>{p.license}</a> : p.license},
      {" "}via Wikimedia Commons
    </span>
  );
}
