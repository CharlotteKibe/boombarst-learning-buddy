import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, Baby, Check, Copy, Heart, MessageCircle, Play, Video } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { ParentOnly } from "@/lib/parent-access";
import { NEW_BABY, NEW_BABY_VIDEO } from "@/lib/conversations";

export const Route = createFileRoute("/conversation-guides_/new-baby")({
  head: () => ({ meta: [
    { title: "Welcoming a New Baby — Boombarst Parent Guides" },
    { name: "description", content: "Reassuring parent insights and word-for-word conversation starters to help your older child welcome a new sibling." },
    { property: "og:title", content: "Welcoming a New Baby — Boombarst Parent Guides" },
    { property: "og:description", content: "Help your older child feel secure, included and heard when a new sibling arrives." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: NewBabyPage,
});

function Starter({ text }: { text: string }) {
  const [status, setStatus] = useState("");
  const copy = async () => {
    try { await navigator.clipboard.writeText(text); setStatus("Copied"); }
    catch { setStatus("Couldn't copy. You can select the words above instead."); }
  };
  return <div className="border-l-4 border-sky bg-muted/50 p-5">
    <blockquote className="text-lg leading-relaxed text-ink">“{text}”</blockquote>
    <div className="mt-3 flex flex-wrap items-center gap-3"><Button variant="ghost" onClick={copy}>{status === "Copied" ? <Check /> : <Copy />} {status === "Copied" ? "Copied" : "Copy starter"}</Button><span role="status" className="text-sm text-muted-foreground">{status !== "Copied" && status}</span></div>
  </div>;
}

function NewBabyPage() {
  const [watching, setWatching] = useState(false);
  const [explored, setExplored] = useState(false);
  return <ParentOnly><main className="mx-auto max-w-4xl px-4 pb-16 pt-6 sm:px-6">
    <Button asChild variant="ghost" className="mb-6"><Link to="/conversation-guides"><ArrowLeft /> Back to topics</Link></Button>
    <header className="border-b-2 border-border pb-7">
      <p className="flex items-center gap-2 text-sm font-bold text-coral-shade"><Baby className="size-5" /> {NEW_BABY.category}</p>
      <h1 className="mt-2 text-3xl font-bold sm:text-4xl">{NEW_BABY.title}</h1><p className="mt-3 max-w-2xl text-lg text-muted-foreground">{NEW_BABY.description}</p>
    </header>
    <section className="border-b-2 border-border py-8" aria-labelledby="prep-heading">
      <p className="text-sm font-bold text-leaf-shade">01 · Just for you</p>
      <h2 id="prep-heading" className="mt-2 flex items-center gap-2 text-2xl font-semibold"><Heart className="size-6 text-leaf-shade" /> Nuggets for Parents</h2>
      <ul className="mt-5 space-y-5">{NEW_BABY.nuggets.map((nugget) => <li key={nugget.title} className="flex gap-3"><span className="mt-1 grid size-6 shrink-0 place-items-center rounded-full bg-mint text-leaf-shade"><Check className="size-4" /></span><div><h3 className="text-lg font-semibold">{nugget.title}</h3><p className="mt-1 leading-relaxed text-muted-foreground">{nugget.text}</p></div></li>)}</ul>
      <h3 className="mb-4 mt-8 text-xl font-semibold">Word-for-Word Starters</h3>
      <div className="space-y-4">{NEW_BABY.starters.map((text) => <Starter key={text} text={text} />)}</div>
    </section>
    <section className="border-b-2 border-border py-8" aria-labelledby="watch-heading">
      <p className="text-sm font-bold text-coral-shade">02 · Share when you're ready</p>
      <h2 id="watch-heading" className="mt-2 flex items-center gap-2 text-2xl font-semibold"><Video className="size-6 text-coral-shade" /> Watch Together</h2>
      <p className="mt-3 text-lg text-muted-foreground">Ready to talk? Invite your child to watch together.</p>
      <Button size="lg" className="mt-5 min-h-12" onClick={() => setWatching(true)}><Play /> Watch Together</Button>
    </section>
    <section className="py-8" aria-labelledby="talk-heading">
      <p className="text-sm font-bold text-primary">03 · Keep the conversation going</p>
      <h2 id="talk-heading" className="mt-2 flex items-center gap-2 text-2xl font-semibold"><MessageCircle className="size-6 text-primary" /> Talk Together</h2>
      <ol className="mt-5 space-y-4">{NEW_BABY.prompts.map((prompt, index) => <li key={prompt} className="flex gap-3 text-lg"><span className="grid size-8 shrink-0 place-items-center rounded-full bg-peach font-bold text-coral-shade">{index + 1}</span><span>{prompt}</span></li>)}</ol>
      <div className="mt-8 flex flex-wrap items-center gap-4"><Button variant="outline" onClick={() => setExplored(true)} disabled={explored}><Check /> {explored ? "Explored together" : "Mark as explored"}</Button><span role="status" className="text-sm text-leaf-shade">{explored && "A lovely start. You can return whenever you need."}</span></div>
    </section>
    <Dialog open={watching} onOpenChange={setWatching}>
      <DialogContent className="max-h-[90vh] w-[calc(100%-2rem)] max-w-3xl overflow-y-auto rounded-2xl bg-card" overlayClassName="bg-ink/60">
        <DialogHeader><DialogTitle className="text-2xl">Watch Together — Welcoming a New Baby</DialogTitle><DialogDescription>A moment to share with your child.</DialogDescription></DialogHeader>
        {NEW_BABY_VIDEO.url ? <video key={NEW_BABY_VIDEO.url} src={NEW_BABY_VIDEO.url} controls playsInline preload="metadata" aria-label="Welcoming a New Baby animated video" className="aspect-video w-full rounded-lg bg-ink">Your browser doesn't support this video.</video> : <div className="flex aspect-video flex-col items-center justify-center gap-3 rounded-lg bg-muted px-5 text-center"><Video className="size-12 text-primary" /><p className="text-lg font-semibold">Your animated clip will appear here</p><p className="max-w-sm text-muted-foreground">The video hasn't been added yet.</p></div>}
        <Button variant="outline" className="w-fit" onClick={() => setWatching(false)}><ArrowLeft /> Back to the guide</Button>
      </DialogContent>
    </Dialog>
  </main></ParentOnly>;
}
