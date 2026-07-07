import {NextResponse} from "next/server";
import {db} from "@/lib/db";
import bcrypt from "bcryptjs";

export async function POST(req:Request)
{
    try
    {
        console.log("entered",req);
        const body=await req.json();
        const {email,password}=body;
        if(!email || !password)
        {
            return NextResponse.json({error:"Missing required fields"}, {status:400});
        }
        const user=await db.user.findUnique({where:{email}});
        if(!user)
        {
            return NextResponse.json({error:"User not found"}, {status:404});
        }
        console.log("validation");
        const isPasswordValid=await bcrypt.compare(password,user.passwordHash);
        if(!isPasswordValid)
        {
            return NextResponse.json({error:"Invalid password"}, {status:401});
        }
        console.log("password correct")
        return NextResponse.json(
            {
                success:true,
                user:{
                    id:user.id,
                    email:user.email,
                    name:user.name,
                    role:user.role,
                }
            },{status:200}
        );
    }
    catch(error)
    {
        console.error("Error in login route:", error);
        return NextResponse.json({error:"Internal server error"}, {status:500});
    }
}
