import Link from "next/link";

export default function Home() {
  return (
    <div className="flex flex-col flex-1 items-center justify-center px-6 text-center gap-6">
      <h1 className="text-3xl font-semibold max-w-lg">
        An AI front desk that quotes and books your customers, 24/7.
      </h1>
      <p className="text-gray-500 max-w-md">
        Set up your business in a few minutes and get a link customers can use to get instant
        quotes and book jobs — even while you're on-site with another customer.
      </p>
      <Link
        href="/admin"
        className="bg-black text-white rounded-md px-5 py-2.5 text-sm font-medium"
      >
        Set up your business
      </Link>
    </div>
  );
}
