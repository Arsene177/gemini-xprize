"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type ServiceRow = { name: string; price: string; description: string };

export default function NewBusinessForm() {
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [services, setServices] = useState<ServiceRow[]>([
    { name: "", price: "", description: "" },
  ]);

  function updateService(i: number, field: keyof ServiceRow, value: string) {
    setServices((prev) => prev.map((s, idx) => (idx === i ? { ...s, [field]: value } : s)));
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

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

    try {
      const res = await fetch("/api/businesses", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || "Failed to create business");
      }
      const business = await res.json();
      router.push(`/admin/${business.slug}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-6 max-w-xl">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Field label="Business name" name="name" required />
        <Field label="Category" name="category" placeholder="e.g. House Cleaning" required />
        <Field label="Owner name" name="ownerName" required />
        <Field label="Owner email" name="ownerEmail" type="email" required />
        <Field label="Owner phone" name="ownerPhone" />
        <Field label="Service area" name="serviceArea" placeholder="e.g. Austin, TX" />
      </div>

      <label className="flex flex-col gap-1">
        <span className="text-sm font-medium">Policies (hours, deposits, cancellations...)</span>
        <textarea
          name="policies"
          rows={3}
          className="border rounded-md px-3 py-2 text-sm"
          placeholder="Optional"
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
              placeholder="Price (e.g. $80 or $50-120)"
              value={s.price}
              onChange={(e) => updateService(i, "price", e.target.value)}
            />
            <input
              className="border rounded-md px-3 py-2 text-sm"
              placeholder="Short description"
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

      {error && <p className="text-sm text-red-600">{error}</p>}

      <button
        type="submit"
        disabled={submitting}
        className="bg-black text-white rounded-md px-4 py-2 text-sm font-medium disabled:opacity-50 self-start"
      >
        {submitting ? "Creating..." : "Create business & get link"}
      </button>
    </form>
  );
}

function Field({
  label,
  name,
  type = "text",
  required,
  placeholder,
}: {
  label: string;
  name: string;
  type?: string;
  required?: boolean;
  placeholder?: string;
}) {
  return (
    <label className="flex flex-col gap-1">
      <span className="text-sm font-medium">{label}</span>
      <input
        name={name}
        type={type}
        required={required}
        placeholder={placeholder}
        className="border rounded-md px-3 py-2 text-sm"
      />
    </label>
  );
}
