import logo from "@/assets/boombarst_logo.png.asset.json";
import { cn } from "@/lib/utils";

export function Logo({ className }: { className?: string }) {
  return (
    <img
      src={logo.url}
      alt="Boombarst"
      width={720}
      height={416}
      className={cn("h-12 w-auto select-none sm:h-14", className)}
      draggable={false}
    />
  );
}
