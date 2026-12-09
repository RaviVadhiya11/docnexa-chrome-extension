// Account verification only. Live checkout intentionally unavailable until PayPal readiness.
Deno.serve(async(req:Request)=>{
 const headers={"Cache-Control":"no-store","Access-Control-Allow-Origin":"*","Access-Control-Allow-Headers":"authorization, apikey, content-type, x-client-info","Access-Control-Allow-Methods":"POST, OPTIONS"};
 const json=(data:unknown,status=200)=>Response.json(data,{status,headers});
 if(req.method==="OPTIONS")return new Response(null,{status:204,headers});
 if(req.method!=="POST")return json({error:"Method not allowed."},405);
 const auth=req.headers.get("Authorization")||"";
 if(!/^Bearer [^ ]+$/.test(auth))return json({error:"Sign in required."},401);
 try{
 const url=Deno.env.get("SUPABASE_URL");
 const key=Deno.env.get("SUPABASE_ANON_KEY")||"sb_publishable_GYXmh25W433C0ll6i8ldEw_tf37VR2K";
 if(!url)return json({error:"Account service unavailable."},503);
 const userResponse=await fetch(url+"/auth/v1/user",{headers:{apikey:key,Authorization:auth},signal:AbortSignal.timeout(10000)});
 if(!userResponse.ok)return json({error:"Sign in again."},401);
 const user=await userResponse.json();
 if(!user.id||!user.email_confirmed_at)return json({error:"Confirm your email and sign in again."},403);
 const body=await req.json();
 if(body.action==="status")return json({userId:user.id,active:false,validUntil:null,checkoutEnabled:false});
 return json({error:"Live payments are not enabled."},503);
 }catch{return json({error:"Account verification unavailable."},503);}
});