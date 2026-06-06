import { createFileRoute, Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import {
  ArrowRight,
  CheckCircle2,
  FileText,
  Users,
  GitCompare,
  Receipt,
  BarChart3,
  ShieldCheck,
} from "lucide-react";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "VendorBridge — Procurement & Vendor Management ERP" },
      { name: "description", content: "Centralized ERP for vendors, RFQs, quotations, approvals, purchase orders, and invoices." },
      { property: "og:title", content: "VendorBridge — Procurement ERP" },
      { property: "og:description", content: "Run RFQs, compare quotations, approve POs, and ship invoices — all in one place." },
    ],
  }),
  component: Landing,
});

const features = [
  { icon: Users, title: "Vendor Management", desc: "Onboard, categorize, and rate vendors with full GST & contact records." },
  { icon: FileText, title: "RFQ Workflows", desc: "Publish requests, attach specs, and assign vendors in seconds." },
  { icon: GitCompare, title: "Quotation Compare", desc: "Side-by-side pricing, delivery, and rating — lowest bid highlighted." },
  { icon: CheckCircle2, title: "Approval Flow", desc: "Multi-level approvals with remarks and a full audit timeline." },
  { icon: Receipt, title: "PO & Invoices", desc: "Auto-generated POs, tax calculations, printable & emailable invoices." },
  { icon: BarChart3, title: "Reports & Analytics", desc: "Spend trends, vendor performance, and exportable summaries." },
];

function Landing() {
  return (
    <div className="min-h-screen bg-background">
      <header className="border-b">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center">
          <Link to="/" className="flex items-center gap-2">
            <div className="size-9 rounded-lg gradient-hero grid place-items-center font-bold text-primary-foreground">V</div>
            <span className="font-display font-semibold text-lg">VendorBridge</span>
          </Link>
          <nav className="ml-10 hidden md:flex items-center gap-6 text-sm text-muted-foreground">
            <a href="#features" className="hover:text-foreground">Features</a>
            <a href="#workflow" className="hover:text-foreground">Workflow</a>
            <a href="#roles" className="hover:text-foreground">Roles</a>
          </nav>
          <div className="ml-auto flex items-center gap-2">
            <Link to="/login"><Button variant="ghost">Sign in</Button></Link>
            <Link to="/app/dashboard"><Button>Launch app <ArrowRight className="size-4" /></Button></Link>
          </div>
        </div>
      </header>

      <section className="relative overflow-hidden">
        <div className="absolute inset-0 gradient-hero opacity-[0.08] -z-10" />
        <div className="max-w-7xl mx-auto px-6 py-24 grid lg:grid-cols-2 gap-12 items-center">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-accent/15 text-accent-foreground text-xs font-medium border border-accent/20">
              <ShieldCheck className="size-3.5" /> Built for modern procurement teams
            </div>
            <h1 className="mt-6 text-5xl md:text-6xl font-display font-bold tracking-tight leading-[1.05]">
              Procurement, <span className="bg-clip-text text-transparent gradient-hero">simplified</span>.
            </h1>
            <p className="mt-6 text-lg text-muted-foreground max-w-xl">
              VendorBridge centralizes vendors, RFQs, quotations, approvals, purchase orders and invoices —
              giving your team a clean, auditable, real-time view of every rupee spent.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/app/dashboard"><Button size="lg" className="shadow-elegant">Launch dashboard <ArrowRight className="size-4" /></Button></Link>
              <Link to="/login"><Button size="lg" variant="outline">Sign in</Button></Link>
            </div>
            <div className="mt-10 grid grid-cols-3 gap-6 max-w-md">
              <Stat label="Avg. cycle time" value="-62%" />
              <Stat label="Vendor onboarding" value="3 min" />
              <Stat label="Audit ready" value="100%" />
            </div>
          </div>

          <div className="relative">
            <div className="absolute -inset-6 gradient-hero opacity-20 blur-3xl rounded-3xl" />
            <div className="relative rounded-2xl border bg-card shadow-elegant p-6">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-xs text-muted-foreground">Monthly procurement</div>
                  <div className="text-3xl font-display font-bold mt-1">₹ 48.2L</div>
                </div>
                <div className="text-xs px-2 py-1 rounded-full bg-success/15 text-success-foreground border border-success/20">+12.4%</div>
              </div>
              <div className="mt-6 grid grid-cols-7 gap-2 items-end h-32">
                {[40, 65, 50, 80, 60, 92, 75].map((h, i) => (
                  <div key={i} className="rounded-md gradient-hero" style={{ height: `${h}%` }} />
                ))}
              </div>
              <div className="mt-6 grid grid-cols-3 gap-3">
                {[
                  { label: "Open RFQs", value: 14 },
                  { label: "Pending", value: 3 },
                  { label: "POs / mo", value: 27 },
                ].map((c) => (
                  <div key={c.label} className="rounded-lg border p-3">
                    <div className="text-[11px] text-muted-foreground">{c.label}</div>
                    <div className="text-xl font-semibold mt-1">{c.value}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="features" className="border-t bg-secondary/40">
        <div className="max-w-7xl mx-auto px-6 py-20">
          <div className="max-w-2xl">
            <h2 className="text-4xl font-display font-bold tracking-tight">Everything procurement needs. Nothing it doesn't.</h2>
            <p className="mt-3 text-muted-foreground">Ten production-grade modules wired into a single, role-aware workflow.</p>
          </div>
          <div className="mt-12 grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {features.map((f) => (
              <div key={f.title} className="rounded-xl border bg-card p-6 shadow-soft hover:shadow-elegant transition-shadow">
                <div className="size-10 rounded-lg gradient-hero grid place-items-center text-primary-foreground">
                  <f.icon className="size-5" />
                </div>
                <h3 className="mt-4 font-semibold text-lg">{f.title}</h3>
                <p className="mt-2 text-sm text-muted-foreground">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="workflow" className="border-t">
        <div className="max-w-7xl mx-auto px-6 py-20">
          <h2 className="text-4xl font-display font-bold tracking-tight">The VendorBridge flow</h2>
          <div className="mt-12 grid md:grid-cols-4 gap-5">
            {[
              "Officer creates RFQ",
              "Vendors submit quotations",
              "Team compares & approves",
              "PO → Invoice → Email",
            ].map((step, i) => (
              <div key={step} className="rounded-xl border p-6 bg-card relative">
                <div className="text-xs text-muted-foreground">Step {i + 1}</div>
                <div className="mt-2 font-semibold">{step}</div>
                <div className="absolute -left-3 -top-3 size-7 rounded-full gradient-hero text-primary-foreground grid place-items-center text-xs font-bold">
                  {i + 1}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="roles" className="border-t bg-secondary/40">
        <div className="max-w-7xl mx-auto px-6 py-20">
          <h2 className="text-4xl font-display font-bold tracking-tight">Role-aware. End-to-end.</h2>
          <div className="mt-10 grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {[
              { title: "Procurement Officer", desc: "Create RFQs, compare quotes, generate POs & invoices." },
              { title: "Vendor", desc: "Submit quotations, track RFQs, view POs." },
              { title: "Manager / Approver", desc: "Approve or reject requests with full audit trail." },
              { title: "Admin", desc: "Manage users, vendors, and view analytics." },
            ].map((r) => (
              <div key={r.title} className="rounded-xl border bg-card p-6">
                <div className="font-semibold">{r.title}</div>
                <div className="mt-2 text-sm text-muted-foreground">{r.desc}</div>
              </div>
            ))}
          </div>
          <div className="mt-12 flex justify-center">
            <Link to="/app/dashboard"><Button size="lg" className="shadow-elegant">Open the dashboard <ArrowRight className="size-4" /></Button></Link>
          </div>
        </div>
      </section>

      <footer className="border-t">
        <div className="max-w-7xl mx-auto px-6 py-8 flex flex-wrap items-center justify-between gap-4 text-sm text-muted-foreground">
          <div>© {new Date().getFullYear()} VendorBridge. Built for the Odoo Hackathon.</div>
          <div className="flex gap-5">
            <a href="#features" className="hover:text-foreground">Features</a>
            <a href="#workflow" className="hover:text-foreground">Workflow</a>
            <Link to="/login" className="hover:text-foreground">Sign in</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <div className="text-2xl font-display font-bold">{value}</div>
      <div className="text-xs text-muted-foreground mt-1">{label}</div>
    </div>
  );
}
