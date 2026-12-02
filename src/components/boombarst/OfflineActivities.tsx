import { Circle, Grid2X2 } from "lucide-react";

import { OFFLINE_ACTIVITIES } from "@/lib/offline";
import { FractionShape } from "./Fraction";

export function OfflineActivities({ parent = false }: { parent?: boolean }) {
  return (
    <div className="grid gap-6 sm:grid-cols-2">
      {OFFLINE_ACTIVITIES.map((activity) => (
        <article key={activity.id} className="rounded-lg border-2 border-border bg-card p-5">
          <h3 className="flex items-center gap-2 font-display text-xl font-bold text-ink">
            {activity.id === "plate" ? <Circle className="size-6 shrink-0 text-sunny-shade" /> : <Grid2X2 className="size-6 shrink-0 text-sky-shade" />}
            {activity.title}
          </h3>
          {activity.id === "plate" ? (
            <div className="my-4 grid grid-cols-3 gap-3" aria-label="One third, one sixth and one eighth of same-sized circles">
              {activity.divisions.map((parts) => (
                <div key={parts} className="text-center">
                  <FractionShape spec={{ type: "pie", parts, shaded: 1 }} color="sunny" />
                  <p className="mt-1 font-bold text-ink">1/{parts}</p>
                </div>
              ))}
            </div>
          ) : (
            <div className="mx-auto my-4 grid size-32 grid-cols-2 border-2 border-ink" aria-label="A whole square with one of four equal quarters coloured">
              {[0, 1, 2, 3].map((i) => <span key={i} className={`border border-ink ${i === 0 ? "bg-sky" : "bg-muted"}`} />)}
            </div>
          )}
          <p className="mb-4 text-sm font-semibold text-muted-foreground">{activity.materials}</p>
          <ol className="list-decimal space-y-3 pl-5 text-lg text-ink">
            {activity.steps.map((step) => <li key={step} className="pl-1">{step}</li>)}
          </ol>
          {parent && <p className="mt-4 border-t border-border pt-4 text-base text-muted-foreground">{activity.together}</p>}
        </article>
      ))}
    </div>
  );
}