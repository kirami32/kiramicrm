"use client";

import * as React from "react";
import { toast } from "sonner";
import { Trash2 } from "lucide-react";
import {
  Dialog,
  DialogBody,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Field, Input, NativeSelect, Textarea } from "@/components/ui/field";
import { StatusSelect } from "@/components/shared/status";
import { SECTORS, STATUS_META } from "@/lib/constants";
import { COMPANY_STATUSES, type Company, type CompanyStatus } from "@/lib/types";
import { useCrm } from "@/lib/store";
import { useUi } from "@/lib/ui-store";

type Form = {
  name: string;
  sector: string;
  employees: string;
  contactPerson: string;
  phone: string;
  email: string;
  address: string;
  mapsUrl: string;
  website: string;
  currentProvider: string;
  status: CompanyStatus;
  nextVisitAt: string;
  dealValue: string;
  notes: string;
};

const formFor = (company: Company | null): Form => ({
  name: company?.name ?? "",
  sector: company?.sector ?? "Üretim",
  employees: company?.employees?.toString() ?? "",
  contactPerson: company?.contactPerson ?? "",
  phone: company?.phone ?? "",
  email: company?.email ?? "",
  address: company?.address ?? "",
  mapsUrl: company?.mapsUrl ?? "",
  website: company?.website ?? "",
  currentProvider: company?.currentProvider ?? "",
  status: company?.status ?? "lead",
  nextVisitAt: company?.nextVisitAt ?? "",
  dealValue: company?.dealValue?.toString() ?? "",
  notes: company?.notes ?? "",
});

const mapsFor = (query: string) =>
  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;

/**
 * The form is a separate component so its state is initialised from the
 * company on mount. Radix unmounts dialog content when closed, so reopening
 * always yields a fresh, correctly seeded form — no resetting effect needed.
 */
function CompanyForm({ company, onDone }: { company: Company | null; onDone: () => void }) {
  const saveCompany = useCrm((s) => s.saveCompany);
  const deleteCompany = useCrm((s) => s.deleteCompany);
  const openDetail = useUi((s) => s.openDetail);

  const [form, setForm] = React.useState<Form>(() => formFor(company));
  const set = <K extends keyof Form>(key: K, value: Form[K]) =>
    setForm((f) => ({ ...f, [key]: value }));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const name = form.name.trim();
    if (!name) return;

    const saved = await saveCompany({
      id: company?.id,
      name,
      sector: form.sector,
      employees: form.employees ? Number(form.employees) : null,
      contactPerson: form.contactPerson.trim(),
      phone: form.phone.trim(),
      email: form.email.trim(),
      address: form.address.trim(),
      // A blank Maps link is useless in the field, so derive one from the address.
      mapsUrl:
        form.mapsUrl.trim() || (form.address.trim() ? mapsFor(`${name} ${form.address}`) : ""),
      website: form.website.trim(),
      currentProvider: form.currentProvider.trim(),
      status: form.status,
      nextVisitAt: form.nextVisitAt || null,
      dealValue: form.dealValue ? Number(form.dealValue) : null,
      notes: form.notes,
    });

    toast.success(company ? "Firma güncellendi" : "Firma eklendi", { description: saved.name });
    onDone();
    if (!company) openDetail(saved.id);
  };

  const remove = async () => {
    if (!company) return;
    await deleteCompany(company.id);
    toast.success("Firma silindi", { description: company.name });
    onDone();
  };

  return (
    <form onSubmit={submit} className="flex min-h-0 flex-col">
      <DialogHeader>
        <DialogTitle>{company ? "Firmayı düzenle" : "Yeni firma"}</DialogTitle>
        <DialogDescription>
          {company
            ? company.name
            : "Sahada tanıştığın her firmayı buraya ekle — takip ondan sonra kendiliğinden gelir."}
        </DialogDescription>
      </DialogHeader>

      <DialogBody className="grid gap-4 sm:grid-cols-2">
        <Field label="Firma adı" className="sm:col-span-2">
          <Input
            autoFocus
            required
            value={form.name}
            onChange={(e) => set("name", e.target.value)}
            placeholder="Anadolu Metal Sanayi"
          />
        </Field>

        <Field label="Sektör">
          <NativeSelect value={form.sector} onChange={(e) => set("sector", e.target.value)}>
            {SECTORS.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </NativeSelect>
        </Field>

        <Field label="Çalışan sayısı">
          <Input
            type="number"
            min={1}
            value={form.employees}
            onChange={(e) => set("employees", e.target.value)}
            placeholder="45"
          />
        </Field>

        <Field label="Yetkili kişi">
          <Input
            value={form.contactPerson}
            onChange={(e) => set("contactPerson", e.target.value)}
            placeholder="Kemal Aydın"
          />
        </Field>

        <Field label="Telefon">
          <Input
            type="tel"
            value={form.phone}
            onChange={(e) => set("phone", e.target.value)}
            placeholder="+90 532 000 00 00"
          />
        </Field>

        <Field label="E-posta">
          <Input
            type="email"
            value={form.email}
            onChange={(e) => set("email", e.target.value)}
            placeholder="info@firma.com.tr"
          />
        </Field>

        <Field label="Web sitesi">
          <Input
            value={form.website}
            onChange={(e) => set("website", e.target.value)}
            placeholder="https://firma.com.tr"
          />
        </Field>

        <Field label="Adres" className="sm:col-span-2">
          <Input
            value={form.address}
            onChange={(e) => set("address", e.target.value)}
            placeholder="Ostim, Ankara"
          />
        </Field>

        <Field
          label="Google Maps bağlantısı"
          hint="Boş bırakırsan adresten otomatik oluşturulur."
          className="sm:col-span-2"
        >
          <Input
            value={form.mapsUrl}
            onChange={(e) => set("mapsUrl", e.target.value)}
            placeholder="https://maps.google.com/…"
          />
        </Field>

        <Field label="Mevcut BT sağlayıcısı">
          <Input
            value={form.currentProvider}
            onChange={(e) => set("currentProvider", e.target.value)}
            placeholder="Yok / Kendi personeli / Rakip MSP"
          />
        </Field>

        <Field label="Aylık potansiyel (₺)" hint="Beklenen aylık sözleşme tutarı.">
          <Input
            type="number"
            min={0}
            step={500}
            value={form.dealValue}
            onChange={(e) => set("dealValue", e.target.value)}
            placeholder="12000"
          />
        </Field>

        <Field label="Durum">
          <NativeSelect
            value={form.status}
            onChange={(e) => set("status", e.target.value as CompanyStatus)}
          >
            {COMPANY_STATUSES.map((s) => (
              <option key={s} value={s}>
                {STATUS_META[s].label}
              </option>
            ))}
          </NativeSelect>
        </Field>

        <Field label="Sonraki ziyaret">
          <Input
            type="date"
            value={form.nextVisitAt}
            onChange={(e) => set("nextVisitAt", e.target.value)}
          />
        </Field>

        <Field label="Notlar" className="sm:col-span-2">
          <Textarea
            value={form.notes}
            onChange={(e) => set("notes", e.target.value)}
            placeholder="Karar verici kim, ne zaman uğranmalı, dikkat edilecekler…"
          />
        </Field>
      </DialogBody>

      <DialogFooter>
        {company && (
          <Button type="button" variant="ghost" onClick={remove} className="mr-auto text-danger">
            <Trash2 /> Sil
          </Button>
        )}
        <Button type="button" variant="ghost" onClick={onDone}>
          Vazgeç
        </Button>
        <Button type="submit" variant="primary">
          {company ? "Kaydet" : "Firmayı ekle"}
        </Button>
      </DialogFooter>
    </form>
  );
}

export function CompanyDialog() {
  const { open, companyId } = useUi((s) => s.companyDialog);
  const closeAll = useUi((s) => s.closeAll);
  const company = useCrm((s) => s.companies.find((c) => c.id === companyId) ?? null);

  return (
    <Dialog open={open} onOpenChange={(v) => !v && closeAll()}>
      <DialogContent size="lg">
        <CompanyForm key={companyId ?? "new"} company={company} onDone={closeAll} />
      </DialogContent>
    </Dialog>
  );
}

/** Inline status control used in lists — kept here so the meta stays in one place. */
export function CompanyStatusControl({ company }: { company: Company }) {
  const setCompanyStatus = useCrm((s) => s.setCompanyStatus);
  return (
    <StatusSelect
      value={company.status}
      onChange={(status) => {
        void setCompanyStatus(company.id, status);
        toast.success(`${company.name} → ${STATUS_META[status].label}`);
      }}
    />
  );
}
