import { KeyRound, LockKeyhole } from "lucide-react";
import { useState, type FormEvent } from "react";

import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { GROWN_UP_CHECK, currentParentPin, saveParentPin, validParentPin } from "@/lib/parent-pin";

import { KidButton } from "./KidButton";

const digits = (value: string) => value.replace(/\D/g, "").slice(0, 4);

function PinInput({ id, value, onChange, label }: { id: string; value: string; onChange: (value: string) => void; label: string }) {
  return (
    <input
      id={id}
      type="password"
      inputMode="numeric"
      autoComplete="off"
      maxLength={4}
      value={value}
      onChange={(event) => onChange(digits(event.target.value))}
      placeholder="• • • •"
      aria-label={label}
      className="h-16 w-full rounded-2xl border-4 border-input bg-card text-center font-display text-3xl tracking-[0.5em] text-ink outline-none focus:border-primary focus:ring-4 focus:ring-primary/20"
    />
  );
}

export function ParentGate({ onUnlock }: { onUnlock: () => void }) {
  const [mode, setMode] = useState<"unlock" | "check" | "reset">("unlock");
  const [pin, setPin] = useState("");
  const [answer, setAnswer] = useState("");
  const [newPin, setNewPin] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [error, setError] = useState("");

  const unlock = (event: FormEvent) => {
    event.preventDefault();
    if (pin === currentParentPin()) onUnlock();
    else setError("That PIN doesn't match. Please try again.");
  };
  const check = (event: FormEvent) => {
    event.preventDefault();
    if (answer.trim() === GROWN_UP_CHECK.answer) { setMode("reset"); setError(""); }
    else setError("Ask a grown-up to help with this check.");
  };
  const reset = (event: FormEvent) => {
    event.preventDefault();
    if (!validParentPin(newPin)) { setError("Choose exactly four digits."); return; }
    if (newPin !== confirmation) { setError("The two PINs don't match."); return; }
    try { saveParentPin(newPin); onUnlock(); } catch (cause) { setError(cause instanceof Error ? cause.message : "Please try again."); }
  };

  return (
    <main className="grid min-h-[65vh] place-items-center px-4 py-10">
      <section role="dialog" aria-modal="true" aria-labelledby="parent-gate-title" className="w-full max-w-md rounded-[2.5rem] border-4 border-border bg-card p-6 text-center shadow-soft sm:p-8">
        <span className="mx-auto grid size-16 place-items-center rounded-full bg-mint text-leaf-shade"><LockKeyhole className="size-8" /></span>
        <h1 id="parent-gate-title" className="mt-4 text-3xl font-bold text-ink">Parent Hub — Grown-Ups Only</h1>
        {mode === "unlock" && <>
          <p className="mt-2 text-lg text-muted-foreground">Enter your 4-digit PIN to view learning progress and conversation guides.</p>
          <form className="mt-6" onSubmit={unlock}>
            <label htmlFor="parent-pin" className="sr-only">Four-digit parent PIN</label>
            <PinInput id="parent-pin" value={pin} onChange={(value) => { setPin(value); setError(""); }} label="Four-digit parent PIN" />
            <p className="mt-2 text-sm font-semibold text-muted-foreground">Demo PIN for review: 1234</p>
            {error && <p role="alert" className="mt-3 font-semibold text-coral-shade">{error}</p>}
            <KidButton type="submit" variant="sky" className="mt-5 w-full" disabled={pin.length !== 4}><KeyRound /> Unlock</KidButton>
          </form>
          <button type="button" className="mt-5 font-semibold text-primary underline underline-offset-4" onClick={() => { setMode("check"); setError(""); }}>Forgot PIN?</button>
        </>}
        {mode === "check" && <form className="mt-6" onSubmit={check}>
          <label htmlFor="grown-up-check" className="block text-lg font-semibold text-ink">{GROWN_UP_CHECK.question}</label>
          <input id="grown-up-check" inputMode="numeric" value={answer} onChange={(event) => { setAnswer(event.target.value.replace(/\D/g, "").slice(0, 3)); setError(""); }} className="mt-4 h-16 w-full rounded-2xl border-4 border-input bg-card text-center font-display text-3xl text-ink outline-none focus:border-primary" autoFocus />
          <p className="mt-2 text-sm text-muted-foreground">This little check keeps children out of the reset step.</p>
          {error && <p role="alert" className="mt-3 font-semibold text-coral-shade">{error}</p>}
          <KidButton type="submit" variant="sky" className="mt-5 w-full">Continue</KidButton>
          <button type="button" className="mt-5 font-semibold text-primary underline" onClick={() => { setMode("unlock"); setError(""); }}>Back to PIN</button>
        </form>}
        {mode === "reset" && <form className="mt-6 space-y-4" onSubmit={reset}>
          <p className="text-lg text-muted-foreground">Choose a new PIN, then enter it again.</p>
          <div><label htmlFor="new-parent-pin" className="mb-2 block font-semibold text-ink">New 4-digit PIN</label><PinInput id="new-parent-pin" value={newPin} onChange={(value) => { setNewPin(value); setError(""); }} label="New four-digit PIN" /></div>
          <div><label htmlFor="confirm-parent-pin" className="mb-2 block font-semibold text-ink">Confirm new PIN</label><PinInput id="confirm-parent-pin" value={confirmation} onChange={(value) => { setConfirmation(value); setError(""); }} label="Confirm new four-digit PIN" /></div>
          {error && <p role="alert" className="font-semibold text-coral-shade">{error}</p>}
          <KidButton type="submit" variant="leaf" className="w-full">Save new PIN</KidButton>
        </form>}
      </section>
    </main>
  );
}

export function ChangePinDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  const [pin, setPin] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [error, setError] = useState("");
  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (!validParentPin(pin)) { setError("Choose exactly four digits."); return; }
    if (pin !== confirmation) { setError("The two PINs don't match."); return; }
    try {
      saveParentPin(pin);
      setPin(""); setConfirmation(""); setError(""); onOpenChange(false);
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Please try again."); }
  };
  return <Dialog open={open} onOpenChange={onOpenChange}><DialogContent className="rounded-[2rem] border-4 border-border bg-card">
    <DialogHeader><DialogTitle className="text-2xl text-ink">Change Parent Hub PIN</DialogTitle><DialogDescription>Choose four digits, then confirm them.</DialogDescription></DialogHeader>
    <form onSubmit={submit} className="space-y-4">
      <PinInput id="change-parent-pin" value={pin} onChange={setPin} label="New four-digit PIN" />
      <PinInput id="change-parent-confirmation" value={confirmation} onChange={setConfirmation} label="Confirm new four-digit PIN" />
      {error && <p role="alert" className="font-semibold text-coral-shade">{error}</p>}
      <KidButton type="submit" variant="sky" className="w-full">Save PIN</KidButton>
    </form>
  </DialogContent></Dialog>;
}
