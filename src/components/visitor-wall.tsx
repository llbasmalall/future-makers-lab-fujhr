import { usePassport } from "@/lib/passport";
import { cn } from "@/lib/utils";
import { brickNumber, WALL_COLS, wallState } from "@/lib/wall";

const COLORS: Record<string, string> = {
  ".": "bg-maroon-soft",
  g: "bg-gold",
  c: "bg-gold-soft",
  w: "bg-background",
  k: "bg-ink",
  m: "bg-chart-4",
  s: "bg-gold",
};

export function VisitorWall({ visitors, className }: { visitors: number; className?: string }) {
  const passport = usePassport();
  const { wall, laid, mural } = wallState(visitors);
  const mine = passport?.number;

  return (
    <div
      role="img"
      aria-label={`جدار الزوار: ${laid} قطعة في لوحة «${mural.title}»`}
      dir="ltr"
      className={cn("grid gap-px rounded-2xl bg-maroon-deep p-2 sm:gap-0.5 sm:p-4", className)}
      style={{ gridTemplateColumns: `repeat(${WALL_COLS}, minmax(0, 1fr))` }}
    >
      {mural.rows.flatMap((row, r) =>
        Array.from(row, (cell, c) => {
          const n = brickNumber(wall, r, c);
          const isLaid = n <= visitors;
          return (
            <span
              key={n}
              className={cn(
                "flex aspect-square items-center justify-center rounded-[2px] sm:rounded-sm",
                isLaid ? cn(COLORS[cell], "shadow-stud") : "bg-primary-foreground/5",
                isLaid && n > visitors - 12 && "brick-drop",
                isLaid && n === mine && "relative z-10 ring-2 ring-primary-foreground sm:ring-4",
              )}
              style={
                isLaid ? { animationDelay: `${Math.max(0, n - visitors + 11) * 60}ms` } : undefined
              }
            >
              <span
                className={cn(
                  "size-1/2 rounded-full",
                  isLaid ? "bg-primary-foreground/15 shadow-stud" : "bg-primary-foreground/5",
                )}
              />
            </span>
          );
        }),
      )}
    </div>
  );
}
