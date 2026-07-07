import {NextResponse} from "next/server";
import {db} from "@/lib/db";

export async function GET(request:Request)
{
    try{

        
        const {searchParams}=new URL(request.url);
        const storeId=searchParams.get("storeId");
        console.log(searchParams);
        if(!storeId)
        {
            return NextResponse.json({error:"Missing storeID target context."},{status:400});

        }
        console.log("trying...")
        const products=await db.product.findMany(
            {
                where:{storeId},
                orderBy:{createdAt:"desc"},
            }
        );
        return NextResponse.json({success:true,products},{status:200});
        
    }
    catch(error)
    {
        console.error("Error fetching products:", error);
        return NextResponse.json({error:"Failed to fetch products."},{status:500});
    }
}

export async function POST(req:Request)
{
    try
    {
        const body=await req.json();
        const {storeId,name,description,keywords,price,sku,inventory,weightInGms}=body;
        if(!storeId || !name || !description || !price || !sku || !inventory === undefined)
        {
            return NextResponse.json({error:"Missing required catalog data parameters."},{status:400});
        }
        const newProduct=await db.product.create({
            data:{
                storeId,
                name,
                description:description,
                keywords:keywords?keywords.toLowerCase().trim() : "" ,
                price:parseFloat(price),
                
                sku,
                inventory:parseInt(inventory),
                weightInGms:parseFloat(weightInGms),
                isAvailable:parseInt(inventory,10) > 0,
            },
        }
        );
        return NextResponse.json({success:true,product:newProduct},{status:201});
    }
    catch(error:any)
    {
        console.error("API Inventory Creation Error:",error);
        if(error.code==="P2002")
        {
            return NextResponse.json({error:"SKU identifier code must be strictly unique across the nertwork."},{status:409});

        }
        return NextResponse.json({error:"Failed to create product."},{status:500});
    }
}

export async function PATCH(req:Request)
{
    try
    {
        const body=await req.json();
        console.log(body);
        const {id,inventory,isAvailable,price}=body;
        if(!id)
        {
            return NextResponse.json({error:"Missing specific product target entity id."},{status:400});
        }
        const updateData:any={};
        if(inventory!==undefined) updateData.inventory=parseInt(inventory,10);
        if(isAvailable!==undefined) updateData.isAvailable=Boolean(isAvailable);
        if(price!==undefined) updateData.price=parseFloat(price);

        if(updateData.inventory===0){
            updateData.isAvailable= false;
        }
        const updatedProduct=await db.product.update(
            {
                where:{id},
                data:updateData,
            }
        );
        return NextResponse.json({success:true,product:updatedProduct},{status:200})

    }
    catch(error:any)
    {
        console.error("API Inventory Modification Failure:",error);
        return NextResponse.json({error:"Failed to apply state alterations."},{status:500});
    }
}