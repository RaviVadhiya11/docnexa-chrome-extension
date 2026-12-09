// PayPal webhook receiver. It records verified notifications only; it does not grant entitlements.
const events=new Set(["PAYMENT.SALE.COMPLETED","PAYMENT.SALE.REFUNDED","PAYMENT.SALE.REVERSED","BILLING.SUBSCRIPTION.CREATED","BILLING.SUBSCRIPTION.ACTIVATED","BILLING.SUBSCRIPTION.UPDATED","BILLING.SUBSCRIPTION.CANCELLED","BILLING.SUBSCRIPTION.SUSPENDED","BILLING.SUBSCRIPTION.EXPIRED","BILLING.SUBSCRIPTION.PAYMENT.FAILED"]);
const response=(body:unknown,status=200)=>Response.json(body,{status,headers:{"Cache-Control":"no-store"}});
const safe=(s:unknown)=>typeof s==="string"&&s.length>0&&s.length<=128?s:null;
Deno.serve(async(req:Request)=>{
 if(req.method!=="POST")return response({error:"Method not allowed"},405);
 const id=Deno.env.get("PAYPAL_CLIENT_ID"),secret=Deno.env.get("PAYPAL_CLIENT_SECRET"),webhookId=Deno.env.get("DOCNEXA_PAYPAL_WEBHOOK_ID");
 const url=Deno.env.get("SUPABASE_URL"),service=Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
 if(!id||!secret||!webhookId||!url||!service)return response({error:"Webhook configuration pending"},503);
 const names=["paypal-auth-algo","paypal-cert-url","paypal-transmission-id","paypal-transmission-sig","paypal-transmission-time"];
 const headers=names.map(n=>req.headers.get(n));if(headers.some(v=>!v||v.length>4096))return response({error:"Missing signature headers"},400);
 if(Number(req.headers.get("content-length"))>262144)return response({error:"Payload too large"},413);
 try{
 const reader=req.body?.getReader();if(!reader)return response({error:"Missing body"},400);
 const chunks:Uint8Array[]=[];let length=0;
 while(true){const {done,value}=await reader.read();if(done)break;length+=value.length;if(length>262144){await reader.cancel();return response({error:"Payload too large"},413);}chunks.push(value);}
 const all=new Uint8Array(length);let pos=0;for(const chunk of chunks){all.set(chunk,pos);pos+=chunk.length;}
 let event;try{event=JSON.parse(new TextDecoder().decode(all));}catch{return response({error:"Invalid JSON"},400);}
 if(!event||typeof event!=="object"||!safe(event.id)||!safe(event.event_type)||!Number.isFinite(Date.parse(event.create_time)))return response({error:"Invalid event"},400);
 const token=await fetch("https://api-m.paypal.com/v1/oauth2/token",{method:"POST",headers:{Authorization:"Basic "+btoa(id+":"+secret),"Content-Type":"application/x-www-form-urlencoded"},body:"grant_type=client_credentials",signal:AbortSignal.timeout(12000)});
 if(!token.ok)return response({error:"Provider unavailable"},503);
 const {access_token}=await token.json();
 const [auth_algo,cert_url,transmission_id,transmission_sig,transmission_time]=headers;
 const verified=await fetch("https://api-m.paypal.com/v1/notifications/verify-webhook-signature",{method:"POST",headers:{Authorization:"Bearer "+access_token,"Content-Type":"application/json"},body:JSON.stringify({auth_algo,cert_url,transmission_id,transmission_sig,transmission_time,webhook_id:webhookId,webhook_event:event}),signal:AbortSignal.timeout(15000)});
 if(!verified.ok)return response({error:"Signature verification unavailable"},503);
 if((await verified.json()).verification_status!=="SUCCESS")return response({error:"Invalid signature"},401);
 if(!events.has(event.event_type))return response({received:true,ignored:true});
 const resource=event.resource||{};
 const subscriptionId=event.event_type.startsWith("BILLING.SUBSCRIPTION.")?safe(resource.id):safe(resource.billing_agreement_id||resource.subscription_id);
 const saleId=event.event_type==="PAYMENT.SALE.COMPLETED"?safe(resource.id):safe(resource.sale_id);
 const row={event_id:event.id,event_type:event.event_type,event_time:new Date(event.create_time).toISOString(),resource_id:safe(resource.id),subscription_id:subscriptionId,sale_id:saleId};
 const saved=await fetch(url+"/rest/v1/docnexa_chrome_paypal_events?on_conflict=event_id",{method:"POST",headers:{apikey:service,Authorization:"Bearer "+service,"Content-Type":"application/json",Prefer:"resolution=ignore-duplicates,return=minimal"},body:JSON.stringify(row),signal:AbortSignal.timeout(10000)});
 if(!saved.ok)return response({error:"Event storage unavailable"},503);
 return response({received:true});
 }catch{return response({error:"Webhook temporarily unavailable"},503);}
});