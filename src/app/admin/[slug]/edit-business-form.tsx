"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { Business, Service } from "@/lib/types";

export default function EditBusinessForm({ business }: { business: Business }) {
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);
  const [saved, setSaved] = useState(false);
  const [services, setServices] = useState<Service[]>(
    business.services.length ? business.services : [{ name: "", price: "", description: "" }]
  );

  function updateService(i: number, field: keyof Service, value: string) {
    setServices((prev) => prev.map((s, idx) => (idx === i ? { ...s, [field]: value } : s)));
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSubmitting(true);
    setSaved(false);

    const form = new FormData(e.currentTarget);
    const payload = {
      name: form.get("name"),
      category: form.get("category"),
      ownerName: form.get("ownerName"),
      ownerEmail: form.get("ownerEmail"),
      ownerPhone: form.get("ownerPhone"),
      serviceArea: form.get("serviceArea"),
      policies: form.get("policies"),
      services: services.filter((s) => s.name.trim()),
    };

    await fetch(`/api/businesses/${business.slug}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    setSubmitting(false);
    setSaved(true);
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-6 max-w-xl">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Field label="Business name" name="name" defaultValue={business.name} required />
        <Field label="Category" name="category" defaultValue={business.category} required />
        <Field label="Owner name" name="ownerName" defaultValue={business.ownerName} required />
        <Field label="Owner email" name="ownerEmail" type="email" defaultValue={business.ownerEmail} required />
        <Field label="Owner phone" name="ownerPhone" defaultValue={business.ownerPhone} />
        <Field label="Service area" name="serviceArea" defaultValue={business.serviceArea} />
      </div>

      <label className="flex flex-col gap-1">
        <span className="text-sm font-medium">Policies</span>
        <textarea
          name="policies"
          rows={3}
          defaultValue={business.policies}
          className="border rounded-md px-3 py-2 text-sm"
        />
      </label>

      <div className="flex flex-col gap-3">
        <span className="text-sm font-medium">Services & pricing</span>
        {services.map((s, i) => (
          <div key={i} className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            <input
              className="border rounded-md px-3 py-2 text-sm"
              placeholder="Service name"
              value={s.name}
              onChange={(e) => updateService(i, "name", e.target.value)}
            />
            <input
              className="border rounded-md px-3 py-2 text-sm"
              placeholder="Price"
              value={s.price}
              onChange={(e) => updateService(i, "price", e.target.value)}
            />
            <input
              className="border rounded-md px-3 py-2 text-sm"
              placeholder="Description"
              value={s.description}
              onChange={(e) => updateService(i, "description", e.target.value)}
            />
          </div>
        ))}
        <button
          type="button"
          onClick={() => setServices((prev) => [...prev, { name: "", price: "", description: "" }])}
          className="text-sm text-blue-600 self-start hover:underline"
        >
          + Add another service
        </button>
      </div>

      <div className="flex items-center gap-3">
        <button
          type="submit"
          disabled={submitting}
          className="bg-black text-white rounded-md px-4 py-2 text-sm font-medium disabled:opacity-50 self-start"
        >
          {submitting ? "Saving..." : "Save changes"}
        </button>
        {saved && <span className="text-sm text-green-600">Saved</span>}
      </div>
    </form>
  );
}

function Field({
  label,
  name,
  type = "text",
  required,
  defaultValue,
}: {
  label: string;
  name: string;
  type?: string;
  required?: boolean;
  defaultValue?: string;
}) {
  return (
    <label className="flex flex-col gap-1">
      <span className="text-sm font-medium">{label}</span>
      <input
        name={name}
        type={type}
        required={required}
        defaultValue={defaultValue}
        className="border rounded-md px-3 py-2 text-sm"
      />
    </label>
  );
}
