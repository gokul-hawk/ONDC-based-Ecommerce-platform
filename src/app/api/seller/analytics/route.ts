import {NextResponse} from "next/server";
import {db} from "@/lib/db";

export async function GET(req:Request)
{
    try{
    const {searchParams} = new URL(req.url);
    const storeId =searchParams.get("storeId");

    if(!storeId)
    {
        return NextResponse.json({error:"Missing storeId target."},{status:400});
    }

    let analytics= await db.storeAnalytics.findFirst(
        {
            where:{storeId},
            orderBy:{date:"desc"}
        }
    );
    //dummy for time 
    if (!analytics) {
      analytics = await db.storeAnalytics.create({
        data: {
          storeId,
          visitorCount: 1420,
          topSearches: JSON.stringify([
            { term: "Organic Milk", count: 420 },
            { term: "Fresh Sourdough Bread", count: 310 },
            { term: "Salted Butter", count: 185 },
            { term: "Gluten-Free Flour", count: 95 }
          ]),
        },
      });
    }
    return NextResponse.json(

        {
            success:true,
            visitorCount:analytics.visitorCount,
            topSearches:JSON.parse(analytics.topSearches),
        },{status:200}
    );
    }
    catch(error:any)
    {
        return NextResponse.json({error:"Analytics stream query error."},{status:500});
    }
}