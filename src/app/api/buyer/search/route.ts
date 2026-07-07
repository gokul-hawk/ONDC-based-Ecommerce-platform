import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const query = searchParams.get("query");
    const userLat = parseFloat(searchParams.get("lat") || "0");
    const userLng = parseFloat(searchParams.get("lng") || "0");
    const IS_WITHIN_INDIA = 
  userLat >= 6.0 && userLat <= 38.0 && 
  userLng >= 68.0 && userLng <= 98.0;

if (!IS_WITHIN_INDIA) {
  return NextResponse.json({ 
    success: false, 
    products: [], 
    nextCursor: null,
    message: "Geospatial coordinate requests must fall within the sovereign territory limits of India." 
  }, { status: 400 });
}
    // Normalizing cursorId: Check if it's empty string or whitespace before treating it as a valid cursor
    const rawCursor = searchParams.get("cursorId");
    const cursorId = rawCursor && rawCursor.trim() !== "" ? rawCursor : null;
    
    const limit = parseInt(searchParams.get("limit") || "10");

    // Haversine bounding-box calculation setup
    const kmPerDegreeLat = 111.32;
    const kmPerDegreeLng = 111.32 * Math.cos(userLat * (Math.PI / 180));
    const radiusKm = 15;

    const degRadiusLat = radiusKm / kmPerDegreeLat;
    const degRadiusLng = radiusKm / kmPerDegreeLng;
    
    const minLat = userLat - degRadiusLat;
    const maxLat = userLat + degRadiusLat;
    const minLng = userLng - degRadiusLng;
    const maxLng = userLng + degRadiusLng;

    // 1. FIXED: Correctly targeted fields 'lat' and 'lng'
    const nearbyStores = await db.sellerProfile.findMany({
      where: {
        lat: { gte: minLat, lte: maxLat },
        lng: { gte: minLng, lte: maxLng },
      },
      include: {
        products: true,
      },
    });
    
    // 2. Flatten, filter, and calculate precise distance across dataset
    const mappedResults = nearbyStores.flatMap((store) => {
      const R = 6371; // Earth's Radius in Km
      const dLat = (store.lat - userLat) * (Math.PI / 180);
      const dLng = (store.lng - userLng) * (Math.PI / 180);
      const a =
        Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos(userLat * (Math.PI / 180)) *
          Math.cos(store.lat * (Math.PI / 180)) *
          Math.sin(dLng / 2) *
          Math.sin(dLng / 2);
      const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
      const preciseDistance = R * c;

      const filteredProducts = store.products.filter((product) => {
        if (!query || query.trim() === "") return true;
        const searchTerm = query.toLowerCase().trim();
        
        return (
          product.name?.toLowerCase().includes(searchTerm) ||
          product.description?.toLowerCase().includes(searchTerm) ||
          (product.keywords && product.keywords.toLowerCase().includes(searchTerm))
        );
      });

      if (filteredProducts.length === 0) return [];

      return filteredProducts.map((product) => ({
        id: product.id,
        name: product.name,
        description: product.description,
        price: product.price,
        inventory: product.inventory,
        isAvailable: product.isAvailable, 
        weightInGms: product.weightInGms,
        storeId: store.id,
        storeName: store.storeName,
        distanceKm: parseFloat(preciseDistance.toFixed(2)),
      }));
    });

    // 3. Sort closest geographical elements first
    mappedResults.sort((a, b) => a.distanceKm - b.distanceKm);

    // 4. Memory array cursor slice extraction
    let startIndex = 0;
    if (cursorId) {
      const index = mappedResults.findIndex((item) => item.id === cursorId);
      if (index !== -1) startIndex = index + 1;
    }

    const paginatedItems = mappedResults.slice(startIndex, startIndex + limit);
    const nextCursor = paginatedItems.length === limit ? paginatedItems[paginatedItems.length - 1].id : null;

    return NextResponse.json(
      {
        success: true,
        products: paginatedItems,
        nextCursor,
      },
      { status: 200 }
    );

  } catch (error: any) {
    console.error("CRITICAL SEARCH FEED ROUTE EXCEPTION:", error);
    
    // 5. CRITICAL FIX: Ensure an actual response is returned on failure paths
    return NextResponse.json(
      { 
        success: false, 
        message: "Internal evaluation engine exception.", 
        error: error?.message || String(error) 
      },
      { status: 500 }
    );
  }
}