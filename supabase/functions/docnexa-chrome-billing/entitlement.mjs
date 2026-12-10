// Pure, fail-closed entitlement rules for the limited live pilot. No network or credentials.
export function evaluateMembership({subscription:s, userId, planId, expectedPrice, period, transactions, events, now=Date.now()}) {
 const denied=(reason)=>({active:false,validUntil:null,reason});
 if(!s||s.custom_id!==userId||s.plan_id!==planId)return denied('ownership');
 if(!['ACTIVE','CANCELLED'].includes(s.status))return denied('subscription-status');
 const billing=s.billing_info, paidAt=Date.parse(billing?.last_payment?.time);let next=Date.parse(billing?.next_billing_time);
 if(s.status==='CANCELLED'){
  if(!['MONTH','YEAR'].includes(period)||!Number.isFinite(paidAt))return denied('billing-period');
  const d=new Date(paidAt),day=d.getUTCDate();d.setUTCDate(1);d.setUTCMonth(d.getUTCMonth()+(period==='YEAR'?12:1));const last=new Date(Date.UTC(d.getUTCFullYear(),d.getUTCMonth()+1,0)).getUTCDate();d.setUTCDate(Math.min(day,last));next=Number.isFinite(next)&&next>paidAt?Math.min(next,d.getTime()):d.getTime();
 }
 if(!Number.isFinite(paidAt)||paidAt>now+60000||!Number.isFinite(next)||next<=now||next<=paidAt)return denied('billing-period');
 const amount=billing?.last_payment?.amount;
 if(amount?.currency_code!=='USD'||Number(amount.value)!==Number(expectedPrice)||Number(billing?.outstanding_balance?.value)!==0||Number(billing?.failed_payments_count)!==0)return denied('payment-state');
 if(!Array.isArray(transactions)||!Array.isArray(events))return denied('missing-evidence');
 // Match the provider's actual completed transaction, rather than inferring payment from subscription status alone.
 const matching=transactions.filter(t=>typeof t.id==='string'&&Math.abs(Date.parse(t.time)-paidAt)<=300000);
 if(matching.length!==1)return denied('ambiguous-transaction');
 const tx=matching[0],gross=tx.amount_with_breakdown?.gross_amount;
 if(tx.status!=='COMPLETED'||gross?.currency_code!=='USD'||Number(gross.value)!==Number(expectedPrice))return denied('transaction-state');
 const completed=events.some(e=>e.event_type==='PAYMENT.SALE.COMPLETED'&&e.sale_id===tx.id&&e.subscription_id===s.id);
 if(!completed)return denied('missing-signed-event');
 if(events.some(e=>['PAYMENT.SALE.REFUNDED','PAYMENT.SALE.REVERSED'].includes(e.event_type)&&e.sale_id===tx.id))return denied('reversed');
 return {active:true,validUntil:new Date(Math.min(now+120000,next)).toISOString(),reason:'verified'};
}
