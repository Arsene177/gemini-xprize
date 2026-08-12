import Link from "next/link";
import { listBusinesses } from "@/lib/store";
import NewBusinessForm from "./new-business-form";

export default async function AdminHome() {
  const businesses = await listBusinesses();

  return (
    <div className="max-w-3xl mx-auto px-6 py-12 flex flex-col gap-10">
      <div>
        <h1 className="text-2xl font-semibold">Your businesses</h1>
        <p className="text-sm text-gray-500 mt-1">
          Each business gets its own AI front-desk agent and a shareable link.
        </p>
      </div>

      {businesses.length > 0 && (
        <ul className="flex flex-col gap-2">
          {businesses.map((b) => (
            <li key={b.slug} className="border rounded-md px-4 py-3 flex items-center justify-between">
              <div>
                <p className="font-medium">{b.name}</p>
                <p className="text-sm text-gray-500">{b.category}</p>
              </div>
              <div className="flex gap-4 text-sm">
                <Link href={`/b/${b.slug}`} className="text-blue-600 hover:underline">
                  Customer link
                </Link>
                <Link href={`/admin/${b.slug}`} className="text-blue-600 hover:underline">
                  Manage
                </Link>
              </div>
            </li>
          ))}
        </ul>
      )}

      <div>
        <h2 className="text-lg font-semibold mb-4">Add a new business</h2>
        <NewBusinessForm />
      </div>
    </div>
  );
}
