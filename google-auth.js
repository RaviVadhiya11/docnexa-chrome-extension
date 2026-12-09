'use strict';
globalThis.DocNexaGoogle=(()=>{
const b64=bytes=>btoa(String.fromCharCode(...bytes)).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
const redirect=()=>globalThis.chrome?.identity?.getRedirectURL('docnexa-auth')||'';
function ready(config){const url=redirect();return !!url&&/^https:\/\/[a-p]{32}\.chromiumapp\.org\/docnexa-auth$/.test(url)&&config.googleRedirectUrl===url&&typeof chrome.identity.launchWebAuthFlow==='function';}
async function challenge(verifier){return b64(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(verifier))));}
function callbackCode(returned,expected){let u;try{u=new URL(returned);}catch{throw Error('Invalid sign-in callback.');}const e=new URL(expected);if(u.origin!==e.origin||u.pathname!==e.pathname||u.username||u.password||u.hash)throw Error('Unexpected sign-in redirect.');if(u.searchParams.has('error')||u.searchParams.has('error_code'))throw Error('Google sign-in was not completed.');const codes=u.searchParams.getAll('code');if(codes.length!==1||!codes[0]||codes[0].length>2048)throw Error('Missing or invalid authorization code.');return codes[0];}
async function signIn(config,exchange){if(!ready(config))throw Error('Google login requires the registered Chrome redirect URL.');const callback=redirect(),verifier=b64(crypto.getRandomValues(new Uint8Array(32)));const url=new URL('/auth/v1/authorize',config.projectUrl);url.search=new URLSearchParams({provider:'google',redirect_to:callback,code_challenge:await challenge(verifier),code_challenge_method:'s256',prompt:'select_account'}).toString();let returned;try{returned=await chrome.identity.launchWebAuthFlow({url:url.href,interactive:true});}catch{throw Error('Google sign-in cancelled or unavailable.');}return exchange('/auth/v1/token?grant_type=pkce',{auth_code:callbackCode(returned,callback),code_verifier:verifier});}
return {redirect,ready,challenge,callbackCode,signIn};
})();
