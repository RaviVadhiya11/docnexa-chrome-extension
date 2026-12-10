// Owner-authorized public live billing. Real provider checks are mandatory before checkout; paid entitlement requires actual transaction and signed sale.
import { createClient } from "npm:@supabase/supabase-js@2.49.1";
import { evaluateMembership } from "./entitlement.mjs";
const API="https://api-m.paypal.com";
const planEnv={monthly:"DOCNEXA_PAYPAL_MONTHLY_PLAN",yearly:"DOCNEXA_PAYPAL_YEARLY_PLAN"} as const;
// Owner-created live plans, transcribed from PayPal dashboard; API verification pending.
const configuredPlanIds={"monthly":"P-9MU79973YN9348224NMMNSEI","yearly":"P-1UA66436CJ270793DNMMNS6Q"} as const;
const expected={monthly:{value:"2.99",unit:"MONTH"},yearly:{value:"19.99",unit:"YEAR"}} as const;
type Plan=keyof typeof planEnv;
const response=(data:unknown,status=200)=>Response.json(data,{status,headers:{"Cache-Control":"no-store","Access-Control-Allow-Origin":"*","Access-Control-Allow-Headers":"authorization,apikey,content-type,x-client-info","Access-Control-Allow-Methods":"POST,OPTIONS"}});
async function paypal(path:string,method="GET",body?:unknown,requestId?:string){
 const id=Deno.env.get("PAYPAL_CLIENT_ID"),secret=Deno.env.get("PAYPAL_CLIENT_SECRET");if(!id||!secret)throw Error("PayPal is not configured.");
 const tokenResponse=await fetch(API+"/v1/oauth2/token",{method:"POST",headers:{Authorization:"Basic "+btoa(id+":"+secret),"Content-Type":"application/x-www-form-urlencoded"},body:"grant_type=client_credentials",signal:AbortSignal.timeout(15000)});
 if(!tokenResponse.ok)throw Error("PayPal authorization unavailable.");const {access_token}=await tokenResponse.json();
 const r=await fetch(API+path,{method,headers:{Authorization:"Bearer "+access_token,"Content-Type":"application/json",...(requestId?{"PayPal-Request-Id":requestId}:{})},...(body?{body:JSON.stringify(body)}:{}),signal:AbortSignal.timeout(15000)});
 if(!r.ok)throw Error("PayPal verification unavailable.");return r.status===204?{}:r.json();
}
async function checkPlan(plan:Plan,planId:string){
 const info=await paypal("/v1/billing/plans/"+encodeURIComponent(planId));const cycles=info.billing_cycles||[],c=cycles[0],price=c?.pricing_scheme?.fixed_price;
 if(info.status!=="ACTIVE"||cycles.length!==1||c.tenure_type!=="REGULAR"||c.total_cycles!==0||c.frequency?.interval_unit!==expected[plan].unit||c.frequency?.interval_count!==1||price?.currency_code!=="USD"||Number(price?.value)!==Number(expected[plan].value)||Number(info.payment_preferences?.setup_fee?.value||0)!==0)throw Error("Live plan pricing or renewal terms do not match the published offer.");
}
const ownership=(s:any,userId:string,planId:string)=>s.custom_id===userId&&s.plan_id===planId;
const paid=(s:any)=>["ACTIVE","CANCELLED"].includes(s.status)&&!!s.billing_info?.last_payment?.time&&Number(s.billing_info?.last_payment?.amount?.value)>0&&Number(s.billing_info?.outstanding_balance?.value)===0&&Number(s.billing_info?.failed_payments_count)===0;
function approval(s:any){const link=s.links?.find((l:any)=>l.rel==="approve")?.href;if(!link)throw Error("No approval link returned. Contact support if payment is pending.");const u=new URL(link);if(u.protocol!=="https:"||!["www.paypal.com","paypal.com"].includes(u.hostname)||u.port||u.username||u.password)throw Error("Invalid checkout URL.");return link;}
const handler=async(req:Request)=>{
 try{
  if(req.method!=="POST")return response({error:"Method not allowed."},405);
  
  const authHeader=req.headers.get("Authorization")||"";if(!/^Bearer [^ ]+$/.test(authHeader))return response({error:"Sign in required."},401);
  const url=Deno.env.get("SUPABASE_URL"),service=Deno.env.get("SUPABASE_SERVICE_ROLE_KEY"),anon=Deno.env.get("SUPABASE_ANON_KEY");if(!url||!service||!anon)throw Error("Account service unavailable.");
  const userClient=createClient(url,anon,{auth:{persistSession:false,autoRefreshToken:false}});
  const {data:auth,error:authError}=await userClient.auth.getUser(authHeader.slice(7));
  const userId=auth.user?.id;if(authError||!userId||!auth.user?.email_confirmed_at)return response({error:"Confirm your email and sign in again."},401);
  const admin=createClient(url,service,{auth:{persistSession:false,autoRefreshToken:false}});
  if(Number(req.headers.get("content-length")||0)>4096)return response({error:"Request too large."},413);const raw=await req.text();if(raw.length>4096)return response({error:"Request too large."},413);let body;try{body=JSON.parse(raw);}catch{return response({error:"Invalid request."},400);}const {action,plan}=body||{};
  if(!["status","checkout"].includes(action))return response({error:"Unsupported request."},400);
  // User-authorized launch; emergency off switch remains available. No prior buyer is required to launch.
  const enabled=Deno.env.get("DOCNEXA_CHROME_PUBLIC_BILLING_ENABLED")!=="false"&&!!Deno.env.get("PAYPAL_CLIENT_ID")&&!!Deno.env.get("PAYPAL_CLIENT_SECRET")&&!!Deno.env.get("DOCNEXA_PAYPAL_WEBHOOK_ID");
  if(action==="checkout"&&!enabled)return response({error:"Public checkout is temporarily unavailable. No payment has been initiated."},503);
  const db=admin.from("docnexa_chrome_subscriptions");
  let {data:record,error}=await db.select("*").eq("user_id",userId).maybeSingle();if(error)throw Error("Membership storage unavailable.");
  const planIds={monthly:Deno.env.get(planEnv.monthly)||configuredPlanIds.monthly,yearly:Deno.env.get(planEnv.yearly)||configuredPlanIds.yearly};
  if(action==="status"){
   if(!record?.paypal_id)return response({active:false,userId,checkoutEnabled:enabled,validUntil:null});
   const id=planIds[record.plan as Plan];if(!id)throw Error("Membership plan unavailable.");
   const s=await paypal("/v1/billing/subscriptions/"+encodeURIComponent(record.paypal_id));
   const paidAt=Date.parse(s.billing_info?.last_payment?.time);
   if(!ownership(s,userId,id)||!paid(s)||!Number.isFinite(paidAt)||paidAt>Date.now()+60000)return response({active:false,userId,checkoutEnabled:enabled,validUntil:null});
   // Read the actual transaction history for the reported payment and require the matching signed sale.
   const params=new URLSearchParams({start_time:new Date(paidAt-600000).toISOString(),end_time:new Date(Math.min(Date.now(),paidAt+600000)).toISOString()});
   const tx=await paypal("/v1/billing/subscriptions/"+encodeURIComponent(record.paypal_id)+"/transactions?"+params);
   const ids=(tx.transactions||[]).map((t:any)=>t.id).filter((v:any)=>typeof v==="string"&&/^[A-Za-z0-9-]{1,128}$/.test(v));
   if(!ids.length||ids.length>50)return response({active:false,userId,checkoutEnabled:enabled,validUntil:null});
   const events=await admin.from("docnexa_chrome_paypal_events").select("event_type,sale_id,subscription_id").in("sale_id",ids).limit(1000);
   if(events.error||events.data?.length===1000)throw Error("Payment event history unavailable.");
   const decision=evaluateMembership({subscription:s,userId,planId:id,expectedPrice:expected[record.plan as Plan].value,period:expected[record.plan as Plan].unit,transactions:tx.transactions,events:events.data});
   return response({active:decision.active,userId,checkoutEnabled:enabled,validUntil:decision.validUntil});
  }
  if(action!=="checkout"||!["monthly","yearly"].includes(plan))return response({error:"Unsupported request."},400);
  const planId=planIds[plan as Plan];if(!planId)throw Error("Live plan not configured.");await checkPlan(plan,planId);
  const webhook=await paypal("/v1/notifications/webhooks/"+encodeURIComponent(Deno.env.get("DOCNEXA_PAYPAL_WEBHOOK_ID")!));
  const required=["PAYMENT.SALE.COMPLETED","PAYMENT.SALE.REFUNDED","PAYMENT.SALE.REVERSED","BILLING.SUBSCRIPTION.CANCELLED","BILLING.SUBSCRIPTION.SUSPENDED","BILLING.SUBSCRIPTION.PAYMENT.FAILED"];
  const registered=(webhook.event_types||[]).map((x:any)=>x.name);
  if(webhook.url!==Deno.env.get("SUPABASE_URL")+"/functions/v1/docnexa-chrome-paypal-webhook"||(!registered.includes("*")&&!required.every(x=>registered.includes(x))))throw Error("Payment webhook configuration unavailable.");
  // Never issue a second checkout for an existing pending/active subscription.

  if(!record){
   const created=await db.insert({user_id:userId,plan}).select("*").single();
   if(created.error)return response({error:"Checkout already started or unavailable. Retry status."},409);record=created.data;
  }
  if(record.plan!==plan)return response({error:"A different plan is already registered. Contact support to change it."},409);
  if(record.paypal_id){
   const s=await paypal("/v1/billing/subscriptions/"+encodeURIComponent(record.paypal_id));
   if(!ownership(s,userId,planId))throw Error("Subscription ownership mismatch.");
   if(s.status==="APPROVAL_PENDING")return response({approvalUrl:approval(s)});
   return response({error:"A subscription already exists. Verify it or contact support to change or renew."},409);
  }
  // Same persisted request ID on retries; do not create another payment after idempotency retention.
  if(Date.now()-Date.parse(record.created_at)>3600000)return response({error:"Checkout needs support review before retrying."},409);
  const returnUrl=Deno.env.get("DOCNEXA_BILLING_RETURN_URL")||"https://xayptkukxsmogxsnpnpa.supabase.co/functions/v1/docnexa-chrome-checkout-return";if(!returnUrl||new URL(returnUrl).origin!==new URL(url).origin||new URL(returnUrl).pathname!=="/functions/v1/docnexa-chrome-checkout-return")throw Error("Checkout return URL not configured.");
  const s=await paypal("/v1/billing/subscriptions","POST",{plan_id:planId,custom_id:userId,application_context:{brand_name:"DocNexa",user_action:"SUBSCRIBE_NOW",return_url:returnUrl,cancel_url:returnUrl}},record.request_id);
  if(!/^I-[A-Z0-9]+$/.test(s.id))throw Error("Invalid subscription ID.");
  const updated=await db.update({paypal_id:s.id}).eq("user_id",userId).eq("request_id",record.request_id).is("paypal_id",null);
  if(updated.error)throw Error("Checkout storage unavailable. Contact support.");const stored=await db.select("paypal_id").eq("user_id",userId).eq("request_id",record.request_id).single();if(stored.error||stored.data?.paypal_id!==s.id)throw Error("Checkout could not be linked safely. Contact support.");
  return response({approvalUrl:approval(s)});
 }catch(e){console.error("DocNexa billing request failed",e instanceof Error?e.message:"Unknown");return response({error:"Membership service unavailable. No access was granted. Contact support if you paid."},503);}
};
export default {fetch:(req:Request)=>req.method==="OPTIONS"?new Response(null,{status:204,headers:{"Access-Control-Allow-Origin":"*","Access-Control-Allow-Headers":"authorization,apikey,content-type,x-client-info","Access-Control-Allow-Methods":"POST,OPTIONS"}}):handler(req)};
