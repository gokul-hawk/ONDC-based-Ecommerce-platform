"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { addToCart, clearCart, getCart, CartState } from "@/lib/cartStore";

interface DiscoveryProduct {
  id: string;
  name: string;
  description: string;
  price: number;
  inventory: number;
  isAvailable: boolean;
  storeId: string;
  storeName: string;
  distanceKm: number;
}

export default function SearchFeed() {
  const [query, setQuery] = useState("");
  const [products, setProducts] = useState<DiscoveryProduct[]>([]);
  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(null);
  
  // Pagination & Stream Trackers
  const [cursor, setCursor] = useState<string | null>(null);
  const [hasMore, setHasMore] = useState(true);
  const [loading, setLoading] = useState(false);
  const [geoError, setGeoError] = useState("");

  // UI Cart Overlays
  const [currentCart, setCurrentCart] = useState<CartState>({ activeStoreId: null, activeStoreName: null, items: [] });
  const [conflictModal, setConflictModal] = useState<{ isOpen: boolean; pendingItem: any | null }>({ isOpen: false, pendingItem: null });

  const observer = useRef<IntersectionObserver | null>(null);

  // 1. Get browser geolocation on component mount
  useEffect(() => {
    setCurrentCart(getCart());
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setCoords({ lat: position.coords.latitude, lng: position.coords.longitude });
        },
        () => {
          setGeoError("Location access denied. Using default marketplace hub center (India).");
          setCoords({ lat: 12.9716, lng: 77.5946 }); // Default Bangalore Center
        }
      );
    } else {
      setCoords({ lat: 12.9716, lng: 77.5946 });
    }
  }, []);

  // 2. Fetch data payload stream from the backend search route
  const fetchBatch = useCallback(async (searchQuery: string, initialLoad = false) => {
    if (!coords || loading || (!hasMore && !initialLoad)) return;

    setLoading(true);
    const currentCursor = initialLoad ? "" : cursor || "";
    
    try {
      const res = await fetch(
        `/api/buyer/search?query=${encodeURIComponent(searchQuery)}&lat=${coords.lat}&lng=${coords.lng}&cursorId=${currentCursor}&limit=6`
      );
      console.log("Fetching batch with cursor:", currentCursor, "Query:", searchQuery);
      const data = await res.json();

      if (data.success) {
        setProducts((prev) => (initialLoad ? data.products : [...prev, ...data.products]));
        setCursor(data.nextCursor);
        setHasMore(data.nextCursor !== null);
      }
    } catch (err) {
      console.error("Discovery engine stream drop:", err);
    } finally {
      setLoading(false);
    }
  }, [coords, cursor, hasMore, loading]);

  // Trigger search when user types or coordinates unlock
  useEffect(() => {
    if (coords) fetchBatch(query, true);
  }, [coords, query]);

  // 3. Infinite Scroll: Detect when the user reaches the end of the current product grid
  const lastElementRef = useCallback((node: HTMLDivElement) => {
    if (loading) return;
    if (observer.current) observer.current.disconnect();

    observer.current = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting && hasMore) {
        fetchBatch(query, false);
      }
    });

    if (node) observer.current.observe(node);
  }, [loading, hasMore, query, fetchBatch]);

  // 4. Handle Add to Cart with Isolated Multi-Store Validation
  const handleAddToCartAction = (product: DiscoveryProduct) => {
    const res = addToCart(
      { id: product.id, name: product.name, price: product.price, storeId: product.storeId, storeName: product.storeName },
      1
    );

    if (res.conflict) {
      setConflictModal({ isOpen: true, pendingItem: product });
    } else {
      setCurrentCart(getCart());
    }
  };

  const resolveCartConflict = (confirmReset: boolean) => {
    if (confirmReset && conflictModal.pendingItem) {
      clearCart();
      addToCart(
        {
          id: conflictModal.pendingItem.id,
          name: conflictModal.pendingItem.name,
          price: conflictModal.pendingItem.price,
          storeId: conflictModal.pendingItem.storeId,
          storeName: conflictModal.pendingItem.storeName,
        },
        1
      );
    }
    setConflictModal({ isOpen: false, pendingItem: null });
    setCurrentCart(getCart());
  };

  return (
    <div className="w-full max-w-6xl grid grid-cols-1 lg:grid-cols-4 gap-6 text-black">
      
      {/* LEFT COMPONENT COLUMN: Search Parameters & Active Cart Status Preview */}
      <div className="lg:col-span-1 space-y-4">
        <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm">
          <label className="block text-xs font-bold uppercase tracking-wider text-gray-400 mb-1">Search Products</label>
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Type 'dahi', 'milk', 'bread'..."
            className="w-full p-2.5 border rounded-lg bg-gray-50 text-black font-medium focus:ring-2 focus:ring-indigo-500 outline-none text-sm"
          />
          {geoError && <p className="text-[10px] text-amber-600 font-bold mt-2">⚠️ {geoError}</p>}
        </div>

        <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm text-sm">
          <h4 className="font-bold text-gray-800 border-b pb-2 mb-2">Isolated Basket Context</h4>
          {currentCart.activeStoreId ? (
            <div className="space-y-2">
              <p className="text-xs text-indigo-600 font-bold">Store: {currentCart.activeStoreName}</p>
              <div className="space-y-1 text-xs text-gray-600 font-medium">
                {currentCart.items.map((item) => (
                  <div key={item.id} className="flex justify-between">
                    <span>{item.name} (x{item.quantity})</span>
                    <span className="font-bold">${(item.price * item.quantity).toFixed(2)}</span>
                  </div>
                ))}
              </div>
              <button onClick={() => { clearCart(); setCurrentCart(getCart()); }} className="w-full mt-3 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold text-xs rounded transition-all cursor-pointer">
                Empty Current Basket
              </button>
            </div>
          ) : (
            <p className="text-xs text-gray-400 font-medium italic py-2">Basket is currently empty.</p>
          )}
        </div>
      </div>

      {/* RIGHT COMPONENT COLUMN: Unified Infinite Scroll Product Grid */}
      <div className="lg:col-span-3 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {products.map((p, index) => {
            const isLast = products.length === index + 1;
            return (
              <div
                key={p.id}
                ref={isLast ? lastElementRef : null}
                className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm flex flex-col justify-between transition-all hover:border-gray-300"
              >
                <div>
                  <div className="flex justify-between items-start mb-1">
                    <h3 className="font-black text-gray-900 text-base">{p.name}</h3>
                    <span className="text-[10px] bg-indigo-50 text-indigo-700 px-2 py-0.5 rounded-full font-bold">
                      📍 {p.distanceKm} km away
                    </span>
                  </div>
                  <p className="text-xs text-gray-400 font-medium mb-3">Merchant Node: {p.storeName}</p>
                </div>

                <div className="flex items-center justify-between mt-4 pt-3 border-t border-gray-50">
                  <span className="font-black text-lg text-indigo-600">${Number(p.price).toFixed(2)}</span>
                  
                  {/* REQUIREMENT CHECK: Render conditional unclickable Out-Of-Stock Tags */}
                  {p.inventory === 0 || !p.isAvailable ? (
                    <span className="px-3 py-1.5 bg-gray-100 text-gray-400 font-bold text-xs rounded-lg border border-gray-200 cursor-not-allowed">
                      Sold Out / Unavailable
                    </span>
                  ) : (
                    <button
                      onClick={() => handleAddToCartAction(p)}
                      className="px-4 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-lg shadow-sm transition-all cursor-pointer"
                    >
                      Add to Cart
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {loading && <div className="text-center font-bold text-xs text-gray-400 animate-pulse py-4">Streaming next nearest store items inside India border...</div>}
      </div>

      {/* CART OVERLAP INTERACTION MODAL CONFLICT INTERCEPTOR */}
      {conflictModal.isOpen && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-xs flex justify-center items-center z-50 p-4">
          <div className="bg-white p-6 rounded-xl max-w-sm w-full shadow-2xl border border-gray-100 text-center">
            <h3 className="font-black text-gray-900 text-lg mb-2">Basket Store Conflict</h3>
            <p className="text-xs text-gray-500 mb-6 leading-relaxed">
              Your cart currently contains active items from <span className="font-bold text-indigo-600">{currentCart.activeStoreName}</span>. 
              ONDC single-store constraints require clearing your current basket to place an order from <span className="font-bold text-indigo-600">{conflictModal.pendingItem?.storeName}</span>.
            </p>
            <div className="flex space-x-2">
              <button onClick={() => resolveCartConflict(false)} className="w-1/2 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg text-xs font-bold cursor-pointer transition-all">
                Cancel Request
              </button>
              <button onClick={() => resolveCartConflict(true)} className="w-1/2 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-lg text-xs font-bold cursor-pointer transition-all">
                Clear & Switch Store
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}