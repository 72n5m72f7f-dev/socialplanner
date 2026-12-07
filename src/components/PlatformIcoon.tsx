import type { Platform } from "@/lib/types";

export default function PlatformIcoon({ platform, groot }: { platform: Platform; groot?: boolean }) {
  const maat = groot ? "h-5 w-5 text-[11px]" : "h-3.5 w-3.5 text-[8px]";
  if (platform === "facebook") {
    return (
      <span title="Facebook" className={`inline-flex shrink-0 items-center justify-center rounded-full bg-[#1877F2] font-bold text-white ${maat}`}>
        f
      </span>
    );
  }
  return (
    <span title="Instagram"
      className={`inline-flex shrink-0 items-center justify-center rounded-[30%] bg-gradient-to-tr from-[#f9ce34] via-[#ee2a7b] to-[#6228d7] font-bold text-white ${maat}`}>
      ig
    </span>
  );
}
