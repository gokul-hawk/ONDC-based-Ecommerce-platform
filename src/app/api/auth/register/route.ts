import {NextResponse} from "next/server";
import {db} from "@/lib/db";
import bcrypt from "bcryptjs";

export async function POST(req:Request)
{
    try
    {
        const body= await req.json();
        const {email,password,name,role,storeName,gstin,storeAddress,lat,lng,companyName,licenseNo,baseCharge,perrKMCharge}=body;
        if (!email || !password || !name || !role) {
            return NextResponse.json({error: "Missing required fields"}, {status: 400});
        }
        const existingUser= await db.user.findUnique({where:{email}});
        if(existingUser)
        {
            return NextResponse.json({error:"User already exists"}, {status:400});
        }
        const saltRounds=12;
        const passwordHash= await bcrypt.hash(password,saltRounds);
        const newUser=await db.$transaction(async(tx)=>{
            const user= await tx.user.create({
            data:{
                email,
                name,
                passwordHash,
                role
            },
        });
        if(role==="SELLER")
        {
            if(!storeName || !gstin ||!storeAddress || !lat || !lng) throw new Error("Missing required fields for seller");
            await tx.sellerProfile.create({
                data:{
                    userId:user.id,
                    storeName,
                    gstin,
                    storeAddress,
                    lat:parseFloat(lat),
                    lng:parseFloat(lng)
                }
            });
        
        }
        if(role==="LOGISTICS")
        {
            if(!companyName || !licenseNo || !baseCharge || !perrKMCharge) throw new Error("Missing required fields for logistics");
            await tx.logisticsProfile.create({
                data:{
                    userId:user.id,
                    companyName,
                    licenseNo,
                    baseCharge:parseFloat(baseCharge),
                    perKmCharge:parseFloat(perrKMCharge)
                },
        });
        
        }
        return user;
    });
    return NextResponse.json({
        success:true,
        message:"User registered successfully",
        userId:newUser.id,
    },{status:201});
    }
    catch(error:any)
    {
        console.error(error);
        return NextResponse.json({error:error.message || "Internal Server Error"},{status:500});
    }
}