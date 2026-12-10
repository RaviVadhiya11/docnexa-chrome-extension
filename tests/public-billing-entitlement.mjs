import assert from 'node:assert/strict';
import {evaluateMembership} from '../supabase/functions/docnexa-chrome-billing-public-candidate/entitlement.mjs';
const now=Date.parse('2026-12-09T12:00:00Z'),paid='2026-12-09T11:00:00Z';
const make=()=>({now,userId:'user-a',planId:'plan-a',expectedPrice:'2.99',period:'MONTH',subscription:{id:'I-TEST',custom_id:'user-a',plan_id:'plan-a',status:'ACTIVE',billing_info:{last_payment:{time:paid,amount:{currency_code:'USD',value:'2.99'}},next_billing_time:'2027-01-09T11:00:00Z',outstanding_balance:{value:'0.00'},failed_payments_count:0}},transactions:[{id:'SALE-A',status:'COMPLETED',time:paid,amount_with_breakdown:{gross_amount:{currency_code:'USD',value:'2.99'}}}],events:[{event_type:'PAYMENT.SALE.COMPLETED',sale_id:'SALE-A',subscription_id:'I-TEST'}]});
assert.equal(evaluateMembership(make()).active,true);
assert.equal(evaluateMembership(make()).validUntil,new Date(now+120000).toISOString());
const cases=[
 ['wrong owner',x=>x.subscription.custom_id='user-b'],
 ['wrong plan',x=>x.subscription.plan_id='plan-b'],
 ['pending',x=>x.subscription.status='APPROVAL_PENDING'],
 ['cancelled without valid payment',x=>{x.subscription.status='CANCELLED';x.events=[];}],
 ['suspended',x=>x.subscription.status='SUSPENDED'],
 ['expired',x=>x.subscription.billing_info.next_billing_time=paid],
 ['unpaid balance',x=>x.subscription.billing_info.outstanding_balance.value='2.99'],
 ['failed payment',x=>x.subscription.billing_info.failed_payments_count=1],
 ['wrong price',x=>x.transactions[0].amount_with_breakdown.gross_amount.value='0.01'],
 ['wrong currency',x=>x.transactions[0].amount_with_breakdown.gross_amount.currency_code='EUR'],
 ['missing transaction',x=>x.transactions=[]],
 ['ambiguous transaction',x=>x.transactions.push({...x.transactions[0],id:'SALE-B'})],
 ['partially refunded',x=>x.transactions[0].status='PARTIALLY_REFUNDED'],
 ['missing webhook',x=>x.events=[]],
 ['unrelated webhook',x=>x.events[0].subscription_id='I-OTHER'],
 ['refund',x=>x.events.push({event_type:'PAYMENT.SALE.REFUNDED',sale_id:'SALE-A'})],
 ['reversal',x=>x.events.push({event_type:'PAYMENT.SALE.REVERSED',sale_id:'SALE-A'})],
 ['malformed period',x=>x.subscription.billing_info.last_payment.time='invalid'],
 ['future payment',x=>x.subscription.billing_info.last_payment.time='2027-01-01T00:00:00Z']
];
for(const [label,mutate] of cases){const x=make();mutate(x);assert.equal(evaluateMembership(x).active,false,label);}
console.log('Entitlement fixture tests passed: valid payment and '+cases.length+' rejection cases. No live payments.');

const cancelled=make();cancelled.subscription.status='CANCELLED';delete cancelled.subscription.billing_info.next_billing_time;assert.equal(evaluateMembership(cancelled).active,true);cancelled.now=Date.parse('2027-01-10T00:00:00Z');assert.equal(evaluateMembership(cancelled).active,false);console.log('Cancelled subscription paid-through access checked.');
