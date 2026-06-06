import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useStore, type Role, roleLabel } from "@/lib/store";
import { toast, Toaster } from "sonner";
import { ArrowRight } from "lucide-react";

export const Route = createFileRoute("/login")({
  head: () => ({ meta: [{ title: "Sign in — VendorBridge" }] }),
  component: LoginPage,
});

function LoginPage() {
  const { set, store, log } = useStore();
  const navigate = useNavigate();
  const [email, setEmail] = useState(store.user.email);
  const [password, setPassword] = useState("demo1234");
  const [role, setRole] = useState<Role>(store.role);
  const [name, setName] = useState(store.user.name);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.includes("@") || password.length < 6) {
      toast.error("Enter a valid email and 6+ char password.");
      return;
    }
    set((s) => ({ ...s, role, user: { name: name || s.user.name, email } }));
    log({ type: "vendor", message: `${name || store.user.name} signed in as ${roleLabel[role]}`, actor: name || store.user.name });
    toast.success("Signed in");
    navigate({ to: "/app/dashboard" });
  };

  return (
    <div className="min-h-screen grid lg:grid-cols-2">
      <div className="hidden lg:flex flex-col justify-between p-12 gradient-hero text-primary-foreground relative overflow-hidden">
        <Link to="/" className="flex items-center gap-2 relative z-10">
          <div className="size-9 rounded-lg bg-white/20 grid place-items-center font-bold">V</div>
          <span className="font-display font-semibold text-lg">VendorBridge</span>
        </Link>
        <div className="relative z-10">
          <h1 className="text-5xl font-display font-bold tracking-tight">Procurement, simplified.</h1>
          <p className="mt-4 text-primary-foreground/80 max-w-md">
            One ERP for vendors, RFQs, quotations, approvals, POs, and invoices —
            with full audit trails and analytics built in.
          </p>
        </div>
        <div className="text-xs text-primary-foreground/70 relative z-10">© {new Date().getFullYear()} VendorBridge</div>
        <div className="absolute -bottom-32 -right-32 size-96 rounded-full bg-white/10 blur-3xl" />
      </div>

      <div className="flex items-center justify-center p-6 lg:p-12 bg-background">
        <div className="w-full max-w-md">
          <h2 className="font-display text-3xl font-bold">Welcome back</h2>
          <p className="text-muted-foreground mt-2">Sign in to your VendorBridge workspace.</p>

          <Tabs defaultValue="signin" className="mt-8">
            <TabsList className="grid grid-cols-2 w-full">
              <TabsTrigger value="signin">Sign in</TabsTrigger>
              <TabsTrigger value="signup">Sign up</TabsTrigger>
            </TabsList>

            <TabsContent value="signin">
              <form onSubmit={submit} className="space-y-4 mt-6">
                <Field label="Email"><Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required /></Field>
                <Field label="Password"><Input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={6} /></Field>
                <Field label="Continue as">
                  <Select value={role} onValueChange={(v) => setRole(v as Role)}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="officer">Procurement Officer</SelectItem>
                      <SelectItem value="manager">Manager / Approver</SelectItem>
                      <SelectItem value="vendor">Vendor</SelectItem>
                      <SelectItem value="admin">Admin</SelectItem>
                    </SelectContent>
                  </Select>
                </Field>
                <div className="flex items-center justify-between text-sm">
                  <label className="flex items-center gap-2 text-muted-foreground"><input type="checkbox" defaultChecked /> Remember me</label>
                  <button type="button" onClick={() => toast.info("Password reset link sent (demo)")} className="text-primary hover:underline">Forgot password?</button>
                </div>
                <Button type="submit" className="w-full" size="lg">Sign in <ArrowRight className="size-4" /></Button>
              </form>
            </TabsContent>

            <TabsContent value="signup">
              <form onSubmit={submit} className="space-y-4 mt-6">
                <Field label="Full name"><Input value={name} onChange={(e) => setName(e.target.value)} required /></Field>
                <Field label="Work email"><Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required /></Field>
                <Field label="Password"><Input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={6} /></Field>
                <Field label="I am a">
                  <Select value={role} onValueChange={(v) => setRole(v as Role)}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="officer">Procurement Officer</SelectItem>
                      <SelectItem value="manager">Manager / Approver</SelectItem>
                      <SelectItem value="vendor">Vendor</SelectItem>
                      <SelectItem value="admin">Admin</SelectItem>
                    </SelectContent>
                  </Select>
                </Field>
                <Button type="submit" className="w-full" size="lg">Create account</Button>
              </form>
            </TabsContent>
          </Tabs>

          <p className="text-xs text-muted-foreground mt-6 text-center">
            Demo only — credentials are stored locally. Use the role selector to explore every workflow.
          </p>
        </div>
      </div>
      <Toaster richColors position="top-right" />
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="space-y-2">
      <Label>{label}</Label>
      {children}
    </div>
  );
}
