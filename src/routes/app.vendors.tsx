import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useStore, type Vendor } from "@/lib/store";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Plus, Search, Star, Mail, Phone, MapPin } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/app/vendors")({
  head: () => ({ meta: [{ title: "Vendors — VendorBridge" }] }),
  component: Vendors,
});

function Vendors() {
  const { store, set, log } = useStore();
  const [q, setQ] = useState("");
  const [cat, setCat] = useState<string>("all");

  const cats = Array.from(new Set(store.vendors.map((v) => v.category)));
  const filtered = store.vendors.filter(
    (v) =>
      (cat === "all" || v.category === cat) &&
      (v.name.toLowerCase().includes(q.toLowerCase()) || v.email.toLowerCase().includes(q.toLowerCase()) || v.gst.toLowerCase().includes(q.toLowerCase()))
  );

  return (
    <div className="p-6 space-y-6 max-w-[1400px]">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-display font-bold tracking-tight">Vendors</h1>
          <p className="text-muted-foreground mt-1">{store.vendors.length} vendors · {store.vendors.filter(v=>v.status==="active").length} active</p>
        </div>
        <VendorDialog onSave={(v) => { set((s)=>({ ...s, vendors: [v, ...s.vendors] })); log({ type: "vendor", message: `Vendor ${v.name} registered`, actor: store.user.name }); toast.success("Vendor added"); }} />
      </div>

      <Card>
        <CardContent className="p-4 flex flex-wrap gap-3">
          <div className="relative flex-1 min-w-[260px]">
            <Search className="size-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <Input placeholder="Search by name, email, GST…" value={q} onChange={(e)=>setQ(e.target.value)} className="pl-9" />
          </div>
          <Select value={cat} onValueChange={setCat}>
            <SelectTrigger className="w-[200px]"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All categories</SelectItem>
              {cats.map((c)=> <SelectItem value={c} key={c}>{c}</SelectItem>)}
            </SelectContent>
          </Select>
        </CardContent>
      </Card>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map((v) => (
          <Card key={v.id} className="hover:shadow-elegant transition-shadow">
            <CardContent className="p-5">
              <div className="flex items-start justify-between">
                <div>
                  <div className="text-xs text-muted-foreground">{v.id}</div>
                  <div className="font-semibold text-lg mt-0.5">{v.name}</div>
                  <Badge variant="secondary" className="mt-2">{v.category}</Badge>
                </div>
                <Badge className={v.status === "active" ? "bg-success/20 text-success-foreground border-success/30" : "bg-muted text-muted-foreground"}>{v.status}</Badge>
              </div>
              <div className="mt-4 space-y-1.5 text-sm text-muted-foreground">
                <div className="flex items-center gap-2"><Mail className="size-3.5" /> {v.email}</div>
                <div className="flex items-center gap-2"><Phone className="size-3.5" /> {v.phone}</div>
                <div className="flex items-center gap-2"><MapPin className="size-3.5" /> {v.address}</div>
                <div className="text-xs">GST: <span className="font-mono">{v.gst}</span></div>
              </div>
              <div className="mt-4 flex items-center justify-between">
                <div className="flex items-center gap-1 text-sm">
                  <Star className="size-4 fill-warning text-warning" /> <span className="font-medium">{v.rating}</span>
                </div>
                <Button
                  size="sm" variant="ghost"
                  onClick={() => {
                    set((s) => ({ ...s, vendors: s.vendors.map((x) => x.id === v.id ? { ...x, status: x.status === "active" ? "inactive" : "active" } : x) }));
                    toast.success("Status updated");
                  }}
                >Toggle status</Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

function VendorDialog({ onSave }: { onSave: (v: Vendor) => void }) {
  const [open, setOpen] = useState(false);
  const [f, setF] = useState({ name: "", category: "Hardware", email: "", phone: "", gst: "", address: "" });
  const save = () => {
    if (!f.name || !f.email) return toast.error("Name and email required");
    onSave({
      id: `V-${Math.floor(Math.random() * 900 + 100)}`,
      name: f.name, category: f.category, email: f.email, phone: f.phone, gst: f.gst, address: f.address,
      status: "active", rating: 4.0,
    });
    setOpen(false);
    setF({ name: "", category: "Hardware", email: "", phone: "", gst: "", address: "" });
  };
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild><Button><Plus className="size-4" /> Add vendor</Button></DialogTrigger>
      <DialogContent>
        <DialogHeader><DialogTitle>Register new vendor</DialogTitle></DialogHeader>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Company name"><Input value={f.name} onChange={(e)=>setF({...f, name: e.target.value})} /></Field>
          <Field label="Category">
            <Select value={f.category} onValueChange={(v)=>setF({...f, category: v})}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>{["Hardware","Electronics","Packaging","Stationery","Logistics","Services"].map(c=><SelectItem value={c} key={c}>{c}</SelectItem>)}</SelectContent>
            </Select>
          </Field>
          <Field label="Email"><Input type="email" value={f.email} onChange={(e)=>setF({...f, email: e.target.value})} /></Field>
          <Field label="Phone"><Input value={f.phone} onChange={(e)=>setF({...f, phone: e.target.value})} /></Field>
          <Field label="GST number"><Input value={f.gst} onChange={(e)=>setF({...f, gst: e.target.value})} /></Field>
          <Field label="Address"><Input value={f.address} onChange={(e)=>setF({...f, address: e.target.value})} /></Field>
        </div>
        <DialogFooter><Button onClick={save}>Register vendor</Button></DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return <div className="space-y-1.5"><Label className="text-xs">{label}</Label>{children}</div>;
}
