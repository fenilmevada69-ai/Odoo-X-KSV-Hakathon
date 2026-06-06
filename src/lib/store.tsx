import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

export type Role = "admin" | "officer" | "manager" | "vendor";

export type Vendor = {
  id: string;
  name: string;
  category: string;
  email: string;
  phone: string;
  gst: string;
  status: "active" | "inactive";
  rating: number;
  address: string;
};

export type RFQ = {
  id: string;
  title: string;
  description: string;
  items: { name: string; qty: number; unit: string }[];
  deadline: string;
  status: "open" | "closed" | "awarded";
  vendorIds: string[];
  createdAt: string;
  createdBy: string;
};

export type Quotation = {
  id: string;
  rfqId: string;
  vendorId: string;
  unitPrice: number;
  totalPrice: number;
  deliveryDays: number;
  notes: string;
  submittedAt: string;
  status: "submitted" | "selected" | "rejected";
};

export type Approval = {
  id: string;
  quotationId: string;
  rfqId: string;
  requestedBy: string;
  status: "pending" | "approved" | "rejected";
  remarks: string;
  decidedAt?: string;
  decidedBy?: string;
};

export type PurchaseOrder = {
  id: string;
  quotationId: string;
  rfqId: string;
  vendorId: string;
  amount: number;
  tax: number;
  total: number;
  status: "issued" | "delivered" | "cancelled";
  createdAt: string;
};

export type Invoice = {
  id: string;
  poId: string;
  vendorId: string;
  amount: number;
  tax: number;
  total: number;
  issuedAt: string;
  status: "draft" | "sent" | "paid";
  emailedTo?: string;
};

export type Activity = {
  id: string;
  type: "rfq" | "quotation" | "approval" | "po" | "invoice" | "vendor";
  message: string;
  at: string;
  actor: string;
};

export type Store = {
  role: Role;
  user: { name: string; email: string };
  vendors: Vendor[];
  rfqs: RFQ[];
  quotations: Quotation[];
  approvals: Approval[];
  pos: PurchaseOrder[];
  invoices: Invoice[];
  activities: Activity[];
};

const KEY = "vendorbridge-store-v1";

const seedVendors: Vendor[] = [
  { id: "V-001", name: "Acme Industrial Supplies", category: "Hardware", email: "sales@acme.io", phone: "+91 98765 43210", gst: "27AABCU9603R1ZM", status: "active", rating: 4.7, address: "Mumbai, MH" },
  { id: "V-002", name: "NovaTech Components", category: "Electronics", email: "hello@novatech.co", phone: "+91 91234 56780", gst: "29AAACN1234F1Z2", status: "active", rating: 4.4, address: "Bengaluru, KA" },
  { id: "V-003", name: "GreenPack Solutions", category: "Packaging", email: "ops@greenpack.com", phone: "+91 99887 76655", gst: "07AAFCG7654K1Z9", status: "active", rating: 4.1, address: "New Delhi, DL" },
  { id: "V-004", name: "Pinnacle Office Goods", category: "Stationery", email: "support@pinnacle.in", phone: "+91 90909 80808", gst: "33AAGCP4321B1Z3", status: "inactive", rating: 3.8, address: "Chennai, TN" },
  { id: "V-005", name: "Stellar Logistics", category: "Logistics", email: "team@stellar.com", phone: "+91 98712 34567", gst: "24AABCS5678D1Z1", status: "active", rating: 4.6, address: "Ahmedabad, GJ" },
];

const seedRFQs: RFQ[] = [
  { id: "RFQ-1001", title: "Industrial Bearings — Q3 Restock", description: "High-grade steel bearings for production line A.", items: [{ name: "Bearing 6205-2RS", qty: 500, unit: "pcs" }], deadline: addDays(5), status: "open", vendorIds: ["V-001", "V-002"], createdAt: addDays(-3), createdBy: "Riya Mehta" },
  { id: "RFQ-1002", title: "Corrugated Packaging Boxes", description: "Custom-printed shipping cartons.", items: [{ name: "Box 12x8x6 in", qty: 2000, unit: "pcs" }], deadline: addDays(8), status: "open", vendorIds: ["V-003"], createdAt: addDays(-2), createdBy: "Riya Mehta" },
  { id: "RFQ-1003", title: "Office Stationery Bundle", description: "Quarterly stationery refresh.", items: [{ name: "A4 Reams", qty: 200, unit: "boxes" }], deadline: addDays(-1), status: "awarded", vendorIds: ["V-004", "V-003"], createdAt: addDays(-15), createdBy: "Riya Mehta" },
];

const seedQuotations: Quotation[] = [
  { id: "Q-2001", rfqId: "RFQ-1001", vendorId: "V-001", unitPrice: 142, totalPrice: 71000, deliveryDays: 7, notes: "Includes warranty.", submittedAt: addDays(-2), status: "submitted" },
  { id: "Q-2002", rfqId: "RFQ-1001", vendorId: "V-002", unitPrice: 138, totalPrice: 69000, deliveryDays: 10, notes: "Bulk discount applied.", submittedAt: addDays(-1), status: "submitted" },
  { id: "Q-2003", rfqId: "RFQ-1002", vendorId: "V-003", unitPrice: 18, totalPrice: 36000, deliveryDays: 6, notes: "Eco-friendly stock.", submittedAt: addDays(-1), status: "submitted" },
  { id: "Q-2004", rfqId: "RFQ-1003", vendorId: "V-004", unitPrice: 220, totalPrice: 44000, deliveryDays: 4, notes: "Premium grade.", submittedAt: addDays(-10), status: "selected" },
];

const seedApprovals: Approval[] = [
  { id: "A-3001", quotationId: "Q-2004", rfqId: "RFQ-1003", requestedBy: "Riya Mehta", status: "approved", remarks: "Budget cleared.", decidedAt: addDays(-9), decidedBy: "Arjun Kapoor" },
  { id: "A-3002", quotationId: "Q-2002", rfqId: "RFQ-1001", requestedBy: "Riya Mehta", status: "pending", remarks: "" },
];

const seedPOs: PurchaseOrder[] = [
  { id: "PO-4001", quotationId: "Q-2004", rfqId: "RFQ-1003", vendorId: "V-004", amount: 44000, tax: 7920, total: 51920, status: "delivered", createdAt: addDays(-9) },
];

const seedInvoices: Invoice[] = [
  { id: "INV-5001", poId: "PO-4001", vendorId: "V-004", amount: 44000, tax: 7920, total: 51920, issuedAt: addDays(-8), status: "paid" },
];

const seedActivity: Activity[] = [
  { id: "L-1", type: "invoice", message: "Invoice INV-5001 marked paid", at: addDays(-1), actor: "System" },
  { id: "L-2", type: "po", message: "PO-4001 generated for Pinnacle Office Goods", at: addDays(-9), actor: "Arjun Kapoor" },
  { id: "L-3", type: "approval", message: "Approval requested for Q-2002", at: addDays(-1), actor: "Riya Mehta" },
  { id: "L-4", type: "rfq", message: "RFQ-1002 published to 1 vendor", at: addDays(-2), actor: "Riya Mehta" },
];

function addDays(d: number) {
  const date = new Date();
  date.setDate(date.getDate() + d);
  return date.toISOString();
}

const defaultStore: Store = {
  role: "officer",
  user: { name: "Riya Mehta", email: "riya@vendorbridge.io" },
  vendors: seedVendors,
  rfqs: seedRFQs,
  quotations: seedQuotations,
  approvals: seedApprovals,
  pos: seedPOs,
  invoices: seedInvoices,
  activities: seedActivity,
};

type Ctx = {
  store: Store;
  set: (updater: (s: Store) => Store) => void;
  log: (a: Omit<Activity, "id" | "at">) => void;
  reset: () => void;
};

const StoreContext = createContext<Ctx | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [store, setStore] = useState<Store>(defaultStore);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) setStore(JSON.parse(raw));
    } catch {}
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (hydrated) localStorage.setItem(KEY, JSON.stringify(store));
  }, [store, hydrated]);

  const set: Ctx["set"] = (updater) => setStore((s) => updater(s));
  const log: Ctx["log"] = (a) =>
    setStore((s) => ({
      ...s,
      activities: [{ ...a, id: `L-${Date.now()}`, at: new Date().toISOString() }, ...s.activities].slice(0, 100),
    }));
  const reset = () => {
    localStorage.removeItem(KEY);
    setStore(defaultStore);
  };

  return <StoreContext.Provider value={{ store, set, log, reset }}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used inside StoreProvider");
  return ctx;
}

export const roleLabel: Record<Role, string> = {
  admin: "Admin",
  officer: "Procurement Officer",
  manager: "Manager / Approver",
  vendor: "Vendor",
};

export function fmtINR(n: number) {
  return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(n);
}

export function fmtDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
}
