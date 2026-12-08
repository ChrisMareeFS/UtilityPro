import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";

const title = "Subscriber Sign In — Utility Audit Pro";
const description = "Sign in to save municipal accounts and ask the Utility Audit Pro assistant questions.";

export const Route = createFileRoute("/auth")({
  head: () => ({ meta: [{ title }, { name: "description", content: description }, { property: "og:title", content: title }, { property: "og:description", content: description }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" }] }),
  component: AuthPage,
});

function AuthPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const authenticate = async (mode: "signin" | "signup") => {
    setBusy(true);
    const result = mode === "signin"
      ? await supabase.auth.signInWithPassword({ email, password })
      : await supabase.auth.signUp({ email, password, options: { emailRedirectTo: window.location.origin } });
    setBusy(false);
    if (result.error) {
      toast.error(result.error.message);
      return;
    }
    if (!result.data.session) {
      toast.success("Check your email to confirm your account, then sign in.");
      return;
    }
    await navigate({ to: "/" });
  };
  return (
    <main className="flex min-h-screen w-full min-w-0 max-w-full items-center justify-center overflow-x-clip bg-audit-surface-soft px-4 py-10">
      <Card className="w-full min-w-0 max-w-md overflow-hidden border-audit-navy/15 shadow-audit">
        <CardHeader><CardTitle>Subscriber sign in</CardTitle><CardDescription>Save statements and keep separate conversations about every account.</CardDescription></CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2"><Label htmlFor="email">Email</Label><Input id="email" type="email" value={email} onChange={(event) => setEmail(event.target.value)} /></div>
          <div className="space-y-2"><Label htmlFor="password">Password</Label><Input id="password" type="password" value={password} onChange={(event) => setPassword(event.target.value)} /></div>
          <div className="grid gap-2 min-[360px]:grid-cols-2"><Button disabled={busy} onClick={() => void authenticate("signin")}>Sign in</Button><Button disabled={busy} variant="outline" onClick={() => void authenticate("signup")}>Create account</Button></div>
          <Button asChild variant="ghost" className="w-full"><Link to="/">Back to overview</Link></Button>
        </CardContent>
      </Card>
    </main>
  );
}