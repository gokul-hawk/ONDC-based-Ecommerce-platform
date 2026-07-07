"use client";

import { useState, useEffect } from "react";

interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  sku: string;
  inventory: number;
  isAvailable: boolean;
  weightInGms: number;
}

interface WorkspaceProps {
  storeId: string;
  storeName: string;
}

export default function InventoryWorkSpace({ storeId, storeName }: WorkspaceProps) {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  
  // Form Input States
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const[keywords,setKeywords]=useState("");
  const [price, setPrice] = useState("");
  const [sku, setSku] = useState("");
  const [inventory, setInventory] = useState("");
  const [weightInGms, setWeightInGms] = useState("");

  useEffect(() => {
    if (storeId) {
      fetchProducts();
    }
  }, [storeId]);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      setError("");
      const res = await fetch(`/api/seller/products?storeId=${storeId}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to parse catalog entries.");
      setProducts(data.products || []);
    } catch (error: any) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleAddProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    try {
      const res = await fetch("/api/seller/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ storeId, name, description,keywords, price, sku, inventory, weightInGms }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to persist new asset");
      
      // Reset input fields cleanly
      setName("");
      setDescription("");
      setKeywords("");
      setPrice("");
      setSku("");
      setInventory("");
      setWeightInGms("");
      
      fetchProducts(); // Refresh list automatically
    } catch (error: any) {
      setError(error.message);
    }
  };

  const handleUpdateStock = async (id: string, currentStock: number, delta: number) => {
    const nextStock = Math.max(0, currentStock + delta);
    setProducts(prev => prev.map(p => p.id === id ? { ...p, inventory: nextStock, isAvailable: nextStock > 0 } : p));
    try {
      const res = await fetch("/api/seller/products", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, inventory: nextStock }),
      });
      if (!res.ok) throw new Error("Fallback execution needed.");
    } catch (err) {
      fetchProducts();
    }
  };

  const handleToggleAvailability = async (id: string, currentStatus: boolean) => {
    setProducts(prev => prev.map(p => p.id === id ? { ...p, isAvailable: !currentStatus } : p));
    try {
      await fetch("/api/seller/products", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, isAvailable: !currentStatus }),
      });
    } catch (err) {
      fetchProducts();
    }
  };

  if (loading) {
    return <div className="text-sm font-semibold text-gray-500 animate-pulse text-center py-12">Querying Node Inventory Metrics...</div>;
  }

  return (
    <div className="w-full max-w-6xl grid grid-cols-1 lg:grid-cols-3 gap-6 text-black">
      {/* LEFT COLUMN: Add New Product Form */}
      <div className="lg:col-span-1 bg-white p-6 rounded-xl border border-gray-200 shadow-sm h-fit">
        <h3 className="font-bold text-gray-800 text-lg mb-4">Add Network Listing</h3>
        <form onSubmit={handleAddProduct} className="space-y-3">
          <div>
            <label className="block text-xs font-medium text-gray-600">Item Catalog Name</label>
            <input type="text" required value={name} onChange={(e) => setName(e.target.value)} className="w-full p-2 border rounded mt-1 bg-white text-black text-sm" placeholder="Fresh Whole Milk" />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600">Item Description</label>
            <textarea value={description} onChange={e => setDescription(e.target.value)} className="w-full p-2 border rounded mt-1 bg-white text-black text-sm h-16 resize-none" placeholder="Organic pasteurized..." />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-xs font-medium text-gray-600">SKU Code</label>
              <input type="text" required value={sku} onChange={e => setSku(e.target.value)} className="w-full p-2 border rounded mt-1 bg-white text-black text-sm" placeholder="MILK-001" />
            </div>
            <div>
                <label className="block text-xs font-medium text-black">Search Keywords / Tags (Comma separated)</label>
                <input 
                    type="text" 
                    value={keywords} 
                    onChange={e => setKeywords(e.target.value)} 
                    className="w-full p-2 border rounded mt-1 bg-white text-black text-sm" 
                    placeholder="e.g. curd, dahi, yogurt, organic milk" 
                />
                </div>
            <div>
              <label className="block text-xs font-medium text-gray-600">Price ($)</label>
              <input type="number" step="0.01" required value={price} onChange={e => setPrice(e.target.value)} className="w-full p-2 border rounded mt-1 bg-white text-black text-sm" placeholder="3.50" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-xs font-medium text-gray-600">In-Stock Count</label>
              <input type="number" required value={inventory} onChange={e => setInventory(e.target.value)} className="w-full p-2 border rounded mt-1 bg-white text-black text-sm" placeholder="20" />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600">Weight (Grams)</label>
              <input type="number" required value={weightInGms} onChange={e => setWeightInGms(e.target.value)} className="w-full p-2 border rounded mt-1 bg-white text-black text-sm" placeholder="1000" />
            </div>
          </div>
          {error && <div className="text-xs font-bold text-rose-600 bg-rose-50 p-2 rounded">{error}</div>}
          <button type="submit" className="w-full py-2 bg-indigo-600 text-white rounded font-bold text-xs hover:bg-indigo-700 tracking-wide uppercase transition-all cursor-pointer">
            Broadcast Item to ONDC
          </button>
        </form>
      </div>

      {/* RIGHT COLUMN: Store Profile Header & Live Table Tracking */}
      <div className="lg:col-span-2 space-y-4">
        <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm flex justify-between items-center">
          <div>
            <h2 className="text-xl font-extrabold text-gray-900">{storeName}</h2>
            <p className="text-xs text-gray-500">Live Registry Id: <span className="font-mono text-indigo-600 bg-indigo-50 px-1 rounded">{storeId}</span></p>
          </div>
          <div className="text-right">
            <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200">
              ● Network Node Online
            </span>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200 text-xs font-bold text-gray-500 uppercase tracking-wider">
                <th className="p-4">Product Details</th>
                <th className="p-4">SKU / Parameters</th>
                <th className="p-4 text-center">Seamless Stock Level</th>
                <th className="p-4 text-right">Visibility Switch</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 text-sm text-black bg-white">
              {products.length === 0 ? (
                <tr>
                  <td colSpan={4} className="p-12 text-center text-gray-400 font-medium">
                    No active items found in the database. Use the left form panel to add your first product!
                  </td>
                </tr>
              ) : (
                products.map((p) => (
                  <tr key={p.id} className="hover:bg-gray-50/70 transition-all">
                    <td className="p-4">
                      <div className="font-bold text-gray-900">{p.name}</div>
                      <div className="text-xs text-indigo-600 font-semibold">${Number(p.price).toFixed(2)}</div>
                    </td>
                    <td className="p-4 text-xs">
                      <div className="font-mono text-gray-600">{p.sku}</div>
                      <div className="text-gray-400 font-medium">{p.weightInGms}g</div>
                    </td>
                    <td className="p-4">
                      <div className="flex items-center justify-center space-x-2">
                        <button type="button" onClick={() => handleUpdateStock(p.id, p.inventory, -1)} className="w-7 h-7 bg-gray-100 hover:bg-gray-200 rounded font-bold text-center flex items-center justify-center text-lg cursor-pointer transition-all">-</button>
                        <span className={`w-10 text-center font-extrabold text-sm ${p.inventory === 0 ? "text-rose-600" : "text-gray-800"}`}>
                          {p.inventory}
                        </span>
                        <button type="button" onClick={() => handleUpdateStock(p.id, p.inventory, 1)} className="w-7 h-7 bg-gray-100 hover:bg-gray-200 rounded font-bold text-center flex items-center justify-center text-lg cursor-pointer transition-all">+</button>
                      </div>
                    </td>
                    <td className="p-4 text-right">
                      <button
                        type="button"
                        onClick={() => handleToggleAvailability(p.id, p.isAvailable)}
                        className={`px-3 py-1 text-xs font-bold rounded-full transition-all border cursor-pointer ${p.isAvailable ? "bg-emerald-50 text-emerald-700 border-emerald-200" : "bg-rose-50 text-rose-700 border-rose-200"}`}
                      >
                        {p.isAvailable ? "Active" : "Hidden"}
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}