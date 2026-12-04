import { HeartHandshake, Phone } from "lucide-react";

import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";

import { KidButton } from "./KidButton";

export function HelplineBanner() {
  return (
    <section aria-labelledby="helpline-title" className="mt-6 rounded-[2rem] border-4 border-leaf/30 bg-mint p-5 shadow-soft sm:p-6">
      <div className="flex flex-col gap-5 md:flex-row md:items-center">
        <HeartHandshake className="size-12 shrink-0 text-leaf-shade" aria-hidden="true" />
        <div className="flex-1">
          <h2 id="helpline-title" className="text-2xl font-bold text-ink">Know a child facing abuse, stress, or depression?</h2>
          <p className="mt-2 text-lg text-ink">Call <strong>116</strong> — Kenya’s free, confidential, 24/7 national child helpline. Speak directly with trained child-protection professionals who can help you step in safely.</p>
          <div className="mt-4 flex flex-wrap items-center gap-4">
            <KidButton asChild variant="leaf" size="sm"><a href="tel:116"><Phone /> Call 116 — Toll-Free</a></KidButton>
            <Dialog>
              <DialogTrigger asChild><button type="button" className="font-bold text-leaf-shade underline underline-offset-4">Learn how 116 works →</button></DialogTrigger>
              <DialogContent className="rounded-[2rem] border-4 border-border bg-card">
                <DialogHeader><DialogTitle className="text-2xl text-ink">How Childline 116 helps</DialogTitle><DialogDescription className="text-base">Free, confidential support is available at any time.</DialogDescription></DialogHeader>
                <ul className="list-disc space-y-3 pl-5 text-lg text-ink">
                  <li>Call 116 toll-free from anywhere in Kenya, at any hour.</li>
                  <li>A trained child-protection professional listens and helps you decide on a safe next step.</li>
                  <li>You can call about your own child or any child whose safety or wellbeing worries you.</li>
                </ul>
                <KidButton asChild variant="leaf"><a href="tel:116"><Phone /> Call 116 now</a></KidButton>
              </DialogContent>
            </Dialog>
          </div>
        </div>
      </div>
    </section>
  );
}
