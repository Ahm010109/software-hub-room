const DATA_URL="data/software.json";
const RELEASES_API="https://api.github.com/repos/Ahm010109/software-hub-Release/releases?per_page=100";
const $=id=>document.getElementById(id);
let items=[],releases=[];
$("year").textContent=new Date().getFullYear();
async function getJson(url){const r=await fetch(url,{headers:{Accept:"application/vnd.github+json"}});if(!r.ok)throw new Error("Request failed ("+r.status+")");return r.json();}
function normal(v){return String(v||"").toLowerCase().replace(/[^a-z0-9]+/g," ").trim();}
function platformOfAsset(a){const n=a.name.toLowerCase();if(n.endsWith(".apk"))return"Android";if(/\.(zip|exe|msi)$/.test(n))return"Windows";return"";}
function matchingReleases(rule){if(!rule)return[];return releases.filter(r=>!r.draft&&(rule.keywords||[]).some(k=>normal([r.name,r.tag_name,r.body].join(" ")).includes(normal(k)))).sort((a,b)=>new Date(b.published_at||b.created_at)-new Date(a.published_at||a.created_at));}
function platformReleases(rule,platform){return matchingReleases(rule).filter(r=>(r.assets||[]).some(a=>platformOfAsset(a)===platform));}
function assetFor(r,p){return(r.assets||[]).find(a=>platformOfAsset(a)===p);}
function sizeLabel(bytes){if(!bytes)return"Size unavailable";const mb=bytes/1048576;return mb>=1024?(mb/1024).toFixed(2)+" GB":mb.toFixed(1)+" MB";}
function pricingBadge(item){const badge=document.createElement("span");badge.className="pricing-tag "+(item.pricing==="paid"?"paid":"free");badge.textContent=item.pricing==="paid"?"Paid":"Free";badge.title=item.pricing==="paid"?"Paid software":"Free software";return badge;}
function card(item){const el=document.createElement("article");el.className="software-card";const icon=document.createElement("div");icon.className="app-icon";icon.textContent=item.shortName||item.name.slice(0,2);const cat=document.createElement("span");cat.className="category-tag";cat.textContent=item.category;const top=document.createElement("div");top.className="card-top";const tags=document.createElement("div");tags.className="card-tags";tags.append(cat,pricingBadge(item));top.append(icon,tags);const h=document.createElement("h3");h.textContent=item.name;const p=document.createElement("p");p.textContent=item.description;const foot=document.createElement("div");foot.className="card-bottom";const plat=document.createElement("span");plat.className="platforms";plat.textContent=item.platforms.join(" · ");const a=document.createElement("a");a.className="details-link";a.href="software.html?id="+encodeURIComponent(item.id);a.textContent="View application details →";foot.append(plat,a);el.append(top,h,p,foot);return el;}
function renderGroup(id,group){const root=$(id);root.replaceChildren();const list=items.filter(x=>x.group===group);if(!list.length){root.textContent="No applications available.";return;}list.forEach(x=>root.append(card(x)));}
async function init(){try{const [catalog,rs]=await Promise.all([getJson(DATA_URL),getJson(RELEASES_API)]);items=(catalog.software||[]).filter(x=>x.enabled!==false&&x.showOnHome!==false);releases=rs;renderGroup("power-grid","power");renderGroup("other-grid","other");}catch(e){["power-grid","other-grid"].forEach(id=>$(id).innerHTML='<div class="empty-card">The collection could not be loaded. Please refresh the page.</div>');console.error(e);}}
init();
