import SearchFeed from "@/features/buyer/searchFeed";

export default function BuyerSearchPage() {
  return (
    <main className="min-h-screen w-full bg-gray-50/60 px-4 py-10 flex flex-col items-center">
      <div className="w-full max-w-6xl mb-8">
        <h1 className="text-3xl font-black text-gray-900 tracking-tight">ONDC Discovery Hub</h1>
        <p className="text-xs text-gray-500 mt-1">
          Query nearby merchant node networks across India based on your current geolocational coordinates.
        </p>
      </div>

      <SearchFeed />
    </main>
  );
}