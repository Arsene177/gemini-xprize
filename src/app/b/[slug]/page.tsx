import { notFound } from "next/navigation";
import { getBusiness } from "@/lib/store";
import ChatWidget from "./chat-widget";

export default async function BusinessChatPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const business = await getBusiness(slug);
  if (!business) notFound();

  return (
    <div className="max-w-lg mx-auto px-4 py-10 flex flex-col gap-6">
      <div className="text-center">
        <h1 className="text-xl font-semibold">{business.name}</h1>
        <p className="text-sm text-gray-500">{business.category} · {business.serviceArea}</p>
      </div>
      <ChatWidget slug={business.slug} businessName={business.name} />
    </div>
  );
}
