import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, Baby, Heart, LockKeyhole, MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ParentOnly } from "@/lib/parent-access";
import { CONVERSATIONS, NEW_BABY, PREVIEW_TOPICS } from "@/lib/conversations";

export const Route = createFileRoute("/conversation-guides")({
  head: () => ({ meta: [
    { title: "Tough Conversations Made Easy — Boombarst" },
    { name: "description", content: "Private parent preparation, conversation starters and shared stories for life's big conversations." },
    { property: "og:title", content: "Tough Conversations Made Easy — Boombarst" },
    { property: "og:description", content: "Find reassuring words for family transitions and conversations with your child." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: ConversationGuides,
});

function ConversationGuides() {
  return <ParentOnly><main className="mx-auto max-w-5xl px-4 pb-16 pt-6 sm:px-6">
    <Button asChild variant="ghost" className="mb-6"><Link to="/parent"><ArrowLeft /> Back to Parent Hub</Link></Button>
    <header className="border-b-2 border-border pb-7">
      <p className="mb-3 flex items-center gap-2 text-sm font-semibold text-leaf-shade"><LockKeyhole className="size-4" /> For grown-ups</p>
      <h1 className="text-3xl font-bold text-ink sm:text-4xl">{CONVERSATIONS.title}</h1>
      <p className="mt-3 text-xl font-semibold text-primary">{CONVERSATIONS.subtitle}</p>
      <p className="mt-2 max-w-2xl text-lg text-muted-foreground">{CONVERSATIONS.description}</p>
    </header>
    <div className="mt-8 grid gap-5 sm:grid-cols-2">
      <article className="flex flex-col rounded-2xl border-2 border-primary/40 bg-card p-6 shadow-soft">
        <div className="flex items-center justify-between gap-3"><span className="grid size-12 place-items-center rounded-full bg-peach text-coral-shade"><Baby className="size-7" /></span><span className="text-xs font-bold text-leaf-shade">Interactive demo</span></div>
        <p className="mt-5 text-sm font-bold text-coral-shade">{NEW_BABY.category}</p>
        <h2 className="mt-1 text-2xl font-semibold">{NEW_BABY.title}</h2>
        <p className="mt-2 flex-1 text-muted-foreground">{NEW_BABY.description}</p>
        <Button asChild className="mt-6 min-h-11 w-fit"><Link to="/conversation-guides/new-baby">Explore this topic <ArrowRight /></Link></Button>
      </article>
      {PREVIEW_TOPICS.map((topic, index) => <article key={topic.title} className="rounded-2xl border-2 border-border bg-muted/50 p-6">
        <div className="flex items-center justify-between gap-3"><span className="grid size-12 place-items-center rounded-full bg-muted text-muted-foreground">{index % 2 === 0 ? <Heart className="size-6" /> : <MessageCircle className="size-6" />}</span><span className="flex items-center gap-1 text-xs font-semibold text-muted-foreground"><LockKeyhole className="size-3" /> Full release</span></div>
        <p className="mt-5 text-sm font-semibold text-muted-foreground">{topic.category}</p><h2 className="mt-1 text-2xl font-semibold text-muted-foreground">{topic.title}</h2><p className="mt-2 text-muted-foreground">{topic.description}</p>
      </article>)}
    </div>
  </main></ParentOnly>;
}
