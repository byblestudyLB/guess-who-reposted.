const APP_ORIGIN = "https://byblestudylb.github.io";
const APP_URL = "https://byblestudylb.github.io/guess-who-reposted./";

function corsHeaders() {
  return {
    "Access-Control-Allow-Origin": APP_ORIGIN,
    "Access-Control-Allow-Methods": "GET, OPTIONS",
    "Access-Control-Allow-Headers": "Authorization, Content-Type",
    "Vary": "Origin"
  };
}
function json(data, status=200) {
  return new Response(JSON.stringify(data), {status, headers:{...corsHeaders(),"Content-Type":"application/json","Cache-Control":"no-store"}});
}
function b64url(bytes) {
  let s=""; for (const b of bytes) s+=String.fromCharCode(b);
  return btoa(s).replace(/=/g,"").replace(/\+/g,"-").replace(/\//g,"_");
}
function decode64url(s) {
  s=s.replace(/-/g,"+").replace(/_/g,"/");
  return Uint8Array.from(atob(s),c=>c.charCodeAt(0));
}
async function sign(value, secret) {
  const key=await crypto.subtle.importKey("raw",new TextEncoder().encode(secret),{name:"HMAC",hash:"SHA-256"},false,["sign"]);
  return b64url(new Uint8Array(await crypto.subtle.sign("HMAC",key,new TextEncoder().encode(value))));
}
async function makeSession(profile, secret) {
  const payload=b64url(new TextEncoder().encode(JSON.stringify({...profile,exp:Math.floor(Date.now()/1000)+3600})));
  return payload+"."+await sign(payload,secret);
}
async function readSession(token, secret) {
  if(!token)return null;
  const [payload,signature]=token.split(".");
  if(!payload||!signature||!await constantTimeEqual(signature,await sign(payload,secret)))return null;
  try { const data=JSON.parse(new TextDecoder().decode(decode64url(payload))); return data.exp>Date.now()/1000?data:null; } catch { return null; }
}
async function constantTimeEqual(a,b) {
  if(a.length!==b.length)return false;
  let n=0; for(let i=0;i<a.length;i++)n|=a.charCodeAt(i)^b.charCodeAt(i);
  return n===0;
}
function redirectCookie(value) {
  return `gwr_tiktok_state=${value}; HttpOnly; Secure; SameSite=Lax; Path=/auth/tiktok/callback; Max-Age=600`;
}
function clearStateCookie() {
  return "gwr_tiktok_state=; HttpOnly; Secure; SameSite=Lax; Path=/auth/tiktok/callback; Max-Age=0";
}
function redirect(url, headers={}) {
  return new Response(null,{status:302,headers:{Location:url,...headers}});
}
export default {
 async fetch(request, env) {
  const url=new URL(request.url);
  if(request.method==="OPTIONS")return new Response(null,{headers:corsHeaders()});
  if(url.pathname==="/health")return json({ok:true,service:"Who Reposted TikTok OAuth"});
  if(url.pathname==="/auth/tiktok") {
   if(!env.TIKTOK_CLIENT_KEY||!env.TIKTOK_CLIENT_SECRET||!env.TIKTOK_REDIRECT_URI||!env.SESSION_SECRET)return json({error:"Backend secrets and redirect URI are not fully configured."},503);
   const state=b64url(crypto.getRandomValues(new Uint8Array(32)));
   const auth=new URL("https://www.tiktok.com/v2/auth/authorize/");
   auth.searchParams.set("client_key",env.TIKTOK_CLIENT_KEY);
   auth.searchParams.set("response_type","code");
   auth.searchParams.set("scope","user.info.basic");
   auth.searchParams.set("redirect_uri",env.TIKTOK_REDIRECT_URI);
   auth.searchParams.set("state",state);
   return redirect(auth.toString(),{"Set-Cookie":redirectCookie(state),"Cache-Control":"no-store"});
  }
  if(url.pathname==="/auth/tiktok/callback") {
   const cookies=request.headers.get("Cookie")||"";
   const saved=(cookies.match(/(?:^|; )gwr_tiktok_state=([^;]+)/)||[])[1]||"";
   const state=url.searchParams.get("state")||"";
   const code=url.searchParams.get("code");
   const clear=clearStateCookie();
   if(!env.TIKTOK_CLIENT_KEY||!env.TIKTOK_CLIENT_SECRET||!env.TIKTOK_REDIRECT_URI||!env.SESSION_SECRET)return redirect(APP_URL+"?tiktok_error=backend_not_configured",{"Set-Cookie":clear});
   if(!saved||!state||saved!==state||!code)return redirect(APP_URL+"?tiktok_error=authorization_failed",{"Set-Cookie":clear});
   try {
    const tokenResponse=await fetch("https://open.tiktokapis.com/v2/oauth/token/",{
     method:"POST",headers:{"Content-Type":"application/x-www-form-urlencoded"},
     body:new URLSearchParams({client_key:env.TIKTOK_CLIENT_KEY,client_secret:env.TIKTOK_CLIENT_SECRET,code,grant_type:"authorization_code",redirect_uri:env.TIKTOK_REDIRECT_URI})
    });
    const tokenData=await tokenResponse.json();
    if(!tokenResponse.ok||!tokenData.access_token)throw new Error("TikTok token exchange failed");
    const profileResponse=await fetch("https://open.tiktokapis.com/v2/user/info/?fields=open_id,display_name,avatar_url",{
     headers:{Authorization:"Bearer "+tokenData.access_token}
    });
    const profileData=await profileResponse.json();
    const user=profileData.data?.user;
    if(!profileResponse.ok||!user?.open_id)throw new Error("TikTok profile request failed");
    const session=await makeSession({open_id:user.open_id,display_name:user.display_name||"TikTok user",avatar_url:user.avatar_url||""},env.SESSION_SECRET);
    return redirect(APP_URL+"#tiktok_session="+encodeURIComponent(session),{"Set-Cookie":clear,"Cache-Control":"no-store"});
   } catch(e) {
    return redirect(APP_URL+"?tiktok_error=login_failed",{"Set-Cookie":clear});
   }
  }
  if(url.pathname==="/auth/me") {
   const auth=request.headers.get("Authorization")||"";
   const token=auth.startsWith("Bearer ")?auth.slice(7):"";
   const session=await readSession(token,env.SESSION_SECRET||"");
   if(!session)return json({error:"Not signed in"},401);
   return json({open_id:session.open_id,display_name:session.display_name,avatar_url:session.avatar_url});
  }
  return json({error:"Not found"},404);
 }
};
