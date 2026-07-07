import AuthForm from "@/features/auth/AuthForm";

export default function Home() {
  return (
    <main className="min-h-screen w-full flex flex-col justify-center items-center bg-gray-50 px-4 py-12">
      <div className="text-center mb-8">
        <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight sm:text-4xl">
          Unified ONDC Network Engine
        </h1>
        <p className="mt-2 text-sm text-gray-600 max-w-md mx-auto">
          Enterprise multi-role interface linking Buyers, Sellers, and Real-time Logistics nodes together instantly.
        </p>
      </div>

      <AuthForm />
    </main>
  );
}