// 1. Force Next.js to skip pre-rendering this page during "npm run build"
export const dynamic = 'force-dynamic';

import InventoryWorkspace from "@/features/seller/InventoryWorkspace";
import { db } from "@/lib/db";

export default async function SellerDashboardPage() {
    
  
  // 2. Wrap your database operation in a try/catch block
  try {
    const activeStore = await db.sellerProfile.findFirst();

    if (!activeStore) {
      return (
        <div className="min-h-screen w-full flex flex-col justify-center items-center bg-gray-50 p-6 text-black">
          <div className="bg-white p-6 rounded-lg shadow border border-gray-200 text-center max-w-sm">
            <p className="font-bold text-lg mb-2">No active merchant node found.</p>
            <p className="text-xs text-gray-500">Please go back to the registration page and create a SELLER profile account first to initialize a database entity.</p>
          </div>
        </div>
      );
    }

    return (
      <main className="min-h-screen w-full bg-gray-50/50 px-4 py-10 flex flex-col items-center">
        <div className="w-full max-w-6xl mb-6">
          <h1 className="text-2xl font-black text-gray-900 tracking-tight">Merchant Operational Hub</h1>
          <p className="text-xs text-gray-500">Update local nodes, manage core distribution metrics, and adjust item assets.</p>
        </div>

        <InventoryWorkspace 
          storeId={activeStore.id} 
          storeName={activeStore.storeName} 
        />
      </main>
    );

  } catch (error) {
    // 3. This block handles the build phase gracefully when the DB isn't linked yet
    console.warn("⚠️ Database connection failed or not configured yet:", error);
    
    return (
      <div className="min-h-screen w-full flex flex-col justify-center items-center bg-gray-50 p-6 text-black">
        <div className="bg-white p-6 rounded-lg shadow border border-gray-200 text-center max-w-sm">
          <p className="font-bold text-lg mb-2">Connecting to Services...</p>
          <p className="text-xs text-gray-500">
            The operational hub is currently initializing. If you just deployed, make sure to add your database environment variables to your provider's dashboard.
          </p>
        </div>
      </div>
    );
  }
}