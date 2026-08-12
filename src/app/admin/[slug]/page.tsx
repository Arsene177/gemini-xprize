import Link from "next/link";
import { notFound } from "next/navigation";
import { getBusiness, listLeads } from "@/lib/store";
import EditBusinessForm from "./edit-business-form";
import CopyLinkButton from "./copy-link-button";

export default async function ManageBusinessPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const business = await getBusiness(slug);
  if (!business) notFound();

  const leads = await listLeads(slug);

  return (
    <div className="max-w-3xl mx-auto px-6 py-12 flex flex-col gap-10">
      <div>
        <Link href="/admin" className="text-sm text-gray-500 hover:underline">
          ← All businesses
        </Link>
        <div className="flex items-center justify-between mt-2">
          <h1 className="text-2xl font-semibold">{business.name}</h1>
          <CopyLinkButton path={`/b/${business.slug}`} />
        </div>
      </div>

      <section>
        <h2 className="text-lg font-semibold mb-4">
          Leads & bookings <span className="text-sm font-normal text-gray-500">({leads.length})</span>
        </h2>
        {leads.length === 0 ? (
          <p className="text-sm text-gray-500">
            No conversations yet. Share the customer link above to start getting leads.
          </p>
        ) : (
          <div className="flex flex-col gap-3">
            {leads.map((lead) => (
              <div key={lead.id} className="border rounded-md px-4 py-3">
                <div className="flex items-center justify-between">
                  <span className="font-medium">{lead.customerName || "Unnamed visitor"}</span>
                  <StatusBadge status={lead.status} />
                </div>
                <div className="text-sm text-gray-600 mt-1 flex flex-col gap-0.5">
                  {lead.customerContact && <span>Contact: {lead.customerContact}</span>}
                  {lead.service && <span>Service: {lead.service}</span>}
                  {lead.quotedPrice && <span>Quoted: {lead.quotedPrice}</span>}
                  {lead.preferredTime && <span>Preferred time: {lead.preferredTime}</span>}
                  {lead.notes && <span>Notes: {lead.notes}</span>}
                </div>
                <p className="text-xs text-gray-400 mt-2">
                  Updated {new Date(lead.updatedAt).toLocaleString()}
                </p>
              </div>
            ))}
          </div>
        )}
      </section>

      <section>
        <h2 className="text-lg font-semibold mb-4">Business settings</h2>
        <EditBusinessForm business={business} />
      </section>
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    chatting: "bg-gray-100 text-gray-700",
    quoted: "bg-amber-100 text-amber-800",
    booked: "bg-green-100 text-green-800",
  };
  return (
    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${styles[status] || ""}`}>
      {status}
    </span>
  );
}
