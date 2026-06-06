import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { useStore, type RFQ } from "@/lib/store";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Plus, X, Paperclip, ArrowLeft } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/app/rfqs/new")({
  head: () => ({ meta: [{ title: "New RFQ — VendorBridge" }] }),
  component: NewRFQ,
});

function NewRFQ() {
  const { store, set, log } = useStore();
  const nav = useNavigate();
  const [title, setTitle] = useState("");
  const [desc, setDesc] = useState("");
  const [deadline, setDeadline] = useState(new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10));
  const [items, setItems] = useState([{ name: "", qty: 1, unit: "pcs" }]);
  const [vendors, setVendors] = useState<string[]>([]);
  const [attachments, setAttachments] = useState<string[]>([]);

  const submit = () => {
    if (!title || items.some(i => !i.name) || vendors.length === 0) {
      toast.error("Title, items and at least one vendor are required.");
      return;
    }
    const rfq: RFQ = {
      id: `RFQ-${1000 + Math.floor(Math.random() * 9000)}`,
      title, description: desc, items,
      deadline: new Date(deadline).toISOString(),
      status: "open", vendorIds: vendors,
      createdAt: new Date().toISOString(), createdBy: store.user.name,
    };
    set((s) => ({ ...s, rfqs: [rfq, ...s.rfqs] }));
    log({ type: "rfq", message: `RFQ ${rfq.id} published to ${vendors.length} vendor(s)`, actor: store.user.name });
    toast.success("RFQ published");
    nav({ to: "/app/rfqs" });
  };

  return (
    <div className="p-6 space-y-6 max-w-4xl">
      <Button variant="ghost" size="sm" onClick={() => nav({ to: "/app/rfqs" })}><ArrowLeft className="size-4" /> Back</Button>
      <div>
        <h1 className="text-3xl font-display font-bold tracking-tight">Create RFQ</h1>
        <p className="text-muted-foreground mt-1">Publish a request for quotation to selected vendors.</p>
      </div>

      <Card>
        <CardHeader><CardTitle>Details</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <Field label="RFQ Title"><Input value={title} onChange={(e)=>setTitle(e.target.value)} placeholder="e.g. Industrial Bearings — Q3 Restock" /></Field>
          <Field label="Description"><Textarea value={desc} onChange={(e)=>setDesc(e.target.value)} rows={3} placeholder="Specs, tolerances, notes…" /></Field>
          <Field label="Deadline"><Input type="date" value={deadline} onChange={(e)=>setDeadline(e.target.value)} /></Field>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Items</CardTitle>
          <Button size="sm" variant="outline" onClick={()=>setItems([...items, { name: "", qty: 1, unit: "pcs" }])}><Plus className="size-4" /> Add item</Button>
        </CardHeader>
        <CardContent className="space-y-2">
          {items.map((it, i) => (
            <div key={i} className="grid grid-cols-12 gap-2 items-end">
              <div className="col-span-6"><Label className="text-xs">Item name</Label><Input value={it.name} onChange={(e)=>{ const c=[...items]; c[i]={...it, name:e.target.value}; setItems(c); }} /></div>
              <div className="col-span-3"><Label className="text-xs">Quantity</Label><Input type="number" value={it.qty} onChange={(e)=>{ const c=[...items]; c[i]={...it, qty:Number(e.target.value)}; setItems(c); }} /></div>
              <div className="col-span-2"><Label className="text-xs">Unit</Label><Input value={it.unit} onChange={(e)=>{ const c=[...items]; c[i]={...it, unit:e.target.value}; setItems(c); }} /></div>
              <div className="col-span-1"><Button size="icon" variant="ghost" onClick={()=>setItems(items.filter((_,idx)=>idx!==i))}><X className="size-4" /></Button></div>
            </div>
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>Attachments</CardTitle></CardHeader>
        <CardContent>
          <Button variant="outline" size="sm" onClick={()=>{ const name=`spec-${attachments.length+1}.pdf`; setAttachments([...attachments,name]); toast.success(`${name} attached`); }}>
            <Paperclip className="size-4" /> Attach file
          </Button>
          <div className="mt-2 flex flex-wrap gap-2">
            {attachments.map((a) => <Badge key={a} variant="secondary">{a}</Badge>)}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>Assign vendors</CardTitle></CardHeader>
        <CardContent className="grid sm:grid-cols-2 gap-2">
          {store.vendors.filter(v=>v.status==="active").map((v) => {
            const checked = vendors.includes(v.id);
            return (
              <label key={v.id} className={`flex items-center gap-3 p-3 rounded-lg border cursor-pointer hover:bg-muted/40 ${checked ? "border-primary bg-primary/5" : ""}`}>
                <Checkbox checked={checked} onCheckedChange={(c)=>{ setVendors(c ? [...vendors, v.id] : vendors.filter(x=>x!==v.id)); }} />
                <div>
                  <div className="text-sm font-medium">{v.name}</div>
                  <div className="text-xs text-muted-foreground">{v.category} · ★ {v.rating}</div>
                </div>
              </label>
            );
          })}
        </CardContent>
      </Card>

      <div className="flex justify-end gap-2">
        <Button variant="outline" onClick={()=>nav({to:"/app/rfqs"})}>Cancel</Button>
        <Button onClick={submit}>Publish RFQ</Button>
      </div>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return <div className="space-y-1.5"><Label>{label}</Label>{children}</div>;
}
