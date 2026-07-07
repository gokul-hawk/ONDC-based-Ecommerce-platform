"use client"

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function AuthForm(){
    const router = useRouter();
    const [isLogin,setIsLogin]=useState(true);
    const [role,setRole]=useState<"BUYER"|"SELLER"|"LOGISTICS">("BUYER");
    const [loading,setLoading]=useState(false);
    const [locating,setLocating]=useState(false); // New state for location loading feedback
    const [message,setMessage]=useState({type:"",text:""});

    const [name,setName]=useState("");
    const [email,setEmail]=useState("");
    const [password,setPassword]=useState("");

    const [storeName,setStoreName]=useState("");
    const [gstin,setGstin]=useState("");
    const [storeAddress,setStoreAddress]=useState("");
    const [lat,setLat]=useState("");
    const [lng,setLng]=useState("");

    const [companyName,setCompanyName]=useState("");
    const [licenseNo,setLicenseNo]=useState("");
    const [baseCharge,setBaseCharge]=useState("");
    const [perKmCharge,setPerKmCharge]=useState("");

    // Function to handle fetching location from the browser
    const handleGetLocation = () => {
        if (!navigator.geolocation) {
            setMessage({ type: "error", text: "Geolocation is not supported by your browser." });
            return;
        }

        setLocating(true);
        setMessage({ type: "", text: "" });

        navigator.geolocation.getCurrentPosition(
            (position) => {
                setLat(position.coords.latitude.toString());
                setLng(position.coords.longitude.toString());
                setLocating(false);
                setMessage({ type: "success", text: "Coordinates fetched successfully!" });
            },
            (error) => {
                setLocating(false);
                let errorMsg = "Failed to get location.";
                if (error.code === error.PERMISSION_DENIED) {
                    errorMsg = "Please enable location permissions in your browser settings.";
                }
                setMessage({ type: "error", text: errorMsg });
            },
            { enableHighAccuracy: true, timeout: 10000 }
        );
    };

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        setLoading(true);
        setMessage({ type: "", text: "" });
        const endpoint = isLogin ? "/api/auth/login" : "/api/auth/register";
        const payload= isLogin ? { email, password}:{name, email,password,role,...( role==="SELLER" ? {storeName,gstin,storeAddress,lat,lng} : role==="LOGISTICS" ? {companyName,licenseNo,baseCharge,perKmCharge} : {}) } ;
    
        try
        {
            const res=await fetch(endpoint,
                {
                    method:"POST",
                    headers:{"Content-Type":"application/json"},
                    body:JSON.stringify(payload),
                }
            );
            const data=await res.json();
            if(!res.ok) throw new Error(data.error || "Something went wrong");
            setMessage({type:"success",text:isLogin? `Welcome back, ${data.user?.name || 'User'}!` :"Registration completely successful!"});
        setTimeout(() => {
        const userRole = isLogin ? data.user.role : role;
        
        if (userRole === "SELLER") {
          router.push("/seller/dashboard");
        } else if (userRole === "LOGISTICS") {
          router.push("/logistics/dashboard"); // We can build this route later
        } else {
          router.push("/buyer/search"); // We can build this route later
        }
        router.refresh(); // Refresh the active server component routers
      }, 1200);
        }
        catch(error:any)    
        {
            setMessage({type:"error",text:error.message});
        }
        finally
        {
            setLoading(false);
        }
    };

    return(
        <div className="max-w-xl p-8 bg-white rounded-xl shadow-xl border border-gray-100">
            {/* Tab Switcher */}
            <div className="flex border-b border-gray-100 mb-6">
                <button onClick={()=>{setIsLogin(true); setMessage({type:"",text:""});}}
                className={`w-1/2 pb-3 font-semibold text-sm transition-all ${isLogin?"border-b-2 border-indigo-600 text-indigo-600":"text-gray-500"}`}>
                    Sign In
                </button>
                <button onClick={()=>{setIsLogin(false); setMessage({type:"",text:""});}}
                className={`w-1/2 pb-3 font-semibold text-sm transition-all ${!isLogin?"border-b-2 border-indigo-600 text-indigo-600":"text-gray-500"}`}>
                    Create Enterprise Account
                </button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-6">
                {!isLogin && (
                    <div>
                        <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Select Account Domain</label>
                        <div className="grid grid-cols-3 gap-2">
                            {(["BUYER","SELLER","LOGISTICS"] as const).map((r)=>(
                                <button
                                key={r}
                                type="button"
                                onClick={()=>setRole(r)}
                                className={`py-2 px-4 rounded-md border ${role===r?"border-indigo-600 bg-indigo-50 text-indigo-600":"border-gray-300 text-gray-700 hover:bg-gray-100"}`}>
                                    {r}
                                </button>
                            ))}
                        </div>    
                    </div>
                )}
                {
                    !isLogin && (
                        <div>
                            <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Full Name</label>
                            <input type="text" value={name} onChange={(e)=>setName(e.target.value)} required className="w-full px-4 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-600"/>
                        </div>
                    )
                }
                <div>
                    <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Email</label>
                    <input type="email" value={email} onChange={(e)=>setEmail(e.target.value)} required className="w-full px-4 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-600"/>
                </div>
                <div>
                    <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Password</label>
                    <input type="password" value={password} onChange={(e)=>setPassword(e.target.value)} required className="w-full px-4 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-600"/>
                </div>
               {
                !isLogin && role=="LOGISTICS" && (
                    <div className="p-4 bg-gray-50 rounded-lg space-y-3 border border-gray-100">
                        <h4 className="text-xs font-bold text-indigo-700 tracking-wide uppercase"> Merchant Information </h4>
                        <div>
                            <label className="block text-xs font-medium text-gray-600">Company Name</label>
                            <input type="text" required value={companyName} onChange={(e)=>setCompanyName(e.target.value)} className="mt-1 w-full p-2 border rounded bg-white text-black" placeholder="Express Delivery logistics"></input>
                        </div>
                        <div>
                            <label className="block text-xs font-medium text-gray-600">Commercial Carriage License Number</label>
                            <input type="text" required value={licenseNo} onChange={(e)=>setLicenseNo(e.target.value)} className="mt-1 w-full p-2 border rounded bg-white text-black" placeholder="LC-XYZ-98765"></input>
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-xs font-medium text-gray-600">Base Fare ($)</label>
                    <input type="number" required value={baseCharge} onChange={(e) => setBaseCharge(e.target.value)} className="mt-1 w-full p-2 border rounded bg-white text-black" placeholder="30" />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-600">Rate per Kilometer ($)</label>
                    <input type="number" required value={perKmCharge} onChange={(e) => setPerKmCharge(e.target.value)} className="mt-1 w-full p-2 border rounded bg-white text-black" placeholder="12" />
                  </div>
                </div>
              </div>
                )
               }
               {!isLogin && role === "SELLER" && (
              <div className="p-4 bg-gray-50 rounded-lg space-y-3 border border-gray-100">
                <h4 className="text-xs font-bold text-indigo-700 tracking-wide uppercase">Merchant Information</h4>
                <div>
                  <label className="block text-xs font-medium text-gray-600">Store / Merchant Business Name</label>
                  <input type="text" required value={storeName} onChange={(e) => setStoreName(e.target.value)} className="mt-1 w-full p-2 border rounded bg-white text-black" placeholder="Mega Retail Corp" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-600">GSTIN Id (Tax Identifier)</label>
                  <input type="text" required value={gstin} onChange={(e) => setGstin(e.target.value)} className="mt-1 w-full p-2 border rounded bg-white text-black" placeholder="22AAAAA0000A1Z5" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-600">Physical Store Address</label>
                  <textarea required value={storeAddress} onChange={(e) => setStoreAddress(e.target.value)} className="mt-1 w-full p-2 border rounded bg-white text-black h-16 resize-none" placeholder="123 Market St, Bangalore" />
                </div>

                {/* Geolocation Fields section */}
                <div className="pt-2">
                    <button
                        type="button"
                        onClick={handleGetLocation}
                        disabled={locating}
                        className="w-full text-xs py-2 px-3 bg-gray-200 hover:bg-gray-300 active:bg-gray-400 text-gray-800 font-medium rounded transition-all disabled:opacity-50"
                    >
                        {locating ? "Detecting Position..." : "📍 Use My Current Location Coordinates"}
                    </button>
                    
                    <div className="grid grid-cols-2 gap-2 mt-3">
                        <div>
                            <label className="block text-xs font-medium text-gray-600">Latitude</label>
                            <input type="text" required  value={lat} onChange={(e) => setLat(e.target.value)} className="mt-1 w-full p-2 border rounded bg-gray-100 text-gray-700 cursor-not-allowed text-xs" placeholder="Auto-detected" />
                        </div>
                        <div>
                            <label className="block text-xs font-medium text-gray-600">Longitude</label>
                            <input type="text" required  value={lng} onChange={(e) => setLng(e.target.value)} className="mt-1 w-full p-2 border rounded bg-gray-100 text-gray-700 cursor-not-allowed text-xs" placeholder="Auto-detected" />
                        </div>
                    </div>
                </div>
              </div>
            )}
            {
                message.text &&(
                    <div className={`p-4 rounded-lg text-sm ${message.type === 'success' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                        {message.text}
                    </div>
                )
            }
            <button
              type="submit"
              disabled={loading || locating}
              className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-lg shadow-md transition-all disabled:bg-gray-400 mt-2 cursor-pointer"
            >
              {loading ? "Processing Secure Handshake..." : isLogin ? "Sign Into Platform" : "Complete Registration"}
            </button>
          </form>
        </div>
    )
}