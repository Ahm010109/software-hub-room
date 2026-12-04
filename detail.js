const DATA_URL="data/software.json",RELEASES_API="https://api.github.com/repos/Ahm010109/software-hub-Release/releases?per_page=100";
const root=document.getElementById("detail-content");
document.getElementById("year").textContent=new Date().getFullYear();
async function getJson(url){const response=await fetch(url,{headers:{Accept:"application/vnd.github+json"}});if(!response.ok)throw new Error("Request failed ("+response.status+")");return response.json();}
const normal=value=>String(value||"").toLowerCase().replace(/[^a-z0-9]+/g," ").trim();
function platformOfAsset(asset){const name=asset.name.toLowerCase();if(name.endsWith(".apk"))return"Android";const ext=name.slice(name.lastIndexOf("."));return[".zip",".exe",".msi"].includes(ext)?"Windows":"";}
function matches(rule,releases,platform){if(!rule)return[];return releases.filter(release=>!release.draft&&(rule.keywords||[]).some(keyword=>normal([release.name,release.tag_name,release.body].join(" ")).includes(normal(keyword)))&&(release.assets||[]).some(asset=>platformOfAsset(asset)===platform)).sort((a,b)=>new Date(b.published_at||b.created_at)-new Date(a.published_at||a.created_at));}
function size(bytes){if(!bytes)return"Size unavailable";return bytes/1048576>=1024?(bytes/1073741824).toFixed(2)+" GB":(bytes/1048576).toFixed(1)+" MB";}
function el(tag,className,text){const item=document.createElement(tag);if(className)item.className=className;if(text!==undefined)item.textContent=text;return item;}
function titleFromFilename(filename){return filename.split("/").pop().split(".").slice(0,-1).join(".").replace(/[-_]+/g," ");}
function pricingBadge(item){return el("span","pricing-tag "+(item.pricing==="paid"?"paid":"free"),item.pricing==="paid"?"Paid":"Free");}
function openImageViewer(src,alt){
 let viewer=document.getElementById("image-viewer");
 if(!viewer){viewer=el("div","image-viewer");viewer.id="image-viewer";viewer.setAttribute("role","dialog");viewer.setAttribute("aria-modal","true");viewer.setAttribute("aria-label","Screenshot preview");
  const close=el("button","image-viewer-close","×");close.type="button";close.setAttribute("aria-label","Close image");
  const image=document.createElement("img");image.className="image-viewer-content";
  viewer.append(close,image);document.body.append(viewer);
  close.addEventListener("click",()=>viewer.classList.remove("open"));
  viewer.addEventListener("click",event=>{if(event.target===viewer)viewer.classList.remove("open");});
  document.addEventListener("keydown",event=>{if(event.key==="Escape")viewer.classList.remove("open");});
 }
 const image=viewer.querySelector("img");image.src=src;image.alt=alt;viewer.classList.add("open");
}
async function renderGallery(manifestPath){
 const section=el("section","detail-section screenshot-section");section.append(el("h2","","Screenshots"));
 try{
  const entries=await getJson(manifestPath);
  if(!Array.isArray(entries)||!entries.length){section.append(el("p","muted","Screenshots will be added here."));return section;}
  const gallery=el("div","screenshot-gallery"),folder=manifestPath.slice(0,manifestPath.lastIndexOf("/")+1);
  entries.forEach(entry=>{const item=typeof entry==="string"?{image:entry}:entry;if(!item||!item.image)return;
   const figure=el("figure","screenshot-item"),button=el("button","screenshot-thumb"),img=document.createElement("img");
   img.src=folder+item.image;img.alt=item.caption||titleFromFilename(item.image);img.loading="lazy";button.type="button";button.setAttribute("aria-label","View "+img.alt);
   img.addEventListener("error",()=>{figure.classList.add("image-missing");img.alt="Image unavailable: "+item.image;button.disabled=true;});
   button.append(img);button.addEventListener("click",()=>openImageViewer(img.src,img.alt));figure.append(button);
   if(item.caption)figure.append(el("figcaption","screenshot-caption",item.caption));gallery.append(figure);
  });
  if(gallery.children.length)section.append(gallery);else section.append(el("p","muted","No valid images are listed in this gallery yet."));
 }catch(error){section.append(el("p","muted","This gallery is not available yet."));console.warn("Gallery load failed:",manifestPath,error);}
 return section;
}
function renderReleaseSection(platforms,rules,releases){
 const section=el("section","detail-section");section.append(el("h2","","Version & Release Information"));
 platforms.forEach(platform=>{
  section.append(el("h3","platform-heading",platform));
  const found=matches(rules?.[platform],releases,platform);
  if(!found.length){section.append(el("p","muted","No published release is available for this platform yet."));return;}
  found.forEach(release=>{
   const asset=(release.assets||[]).find(item=>platformOfAsset(item)===platform),row=el("div","release-card"),info=el("div","release-info");
   const date=release.published_at||release.created_at;
   info.append(el("strong","",release.name||release.tag_name),el("span","",release.tag_name+" · "+(date?new Intl.DateTimeFormat("en",{year:"numeric",month:"short",day:"numeric"}).format(new Date(date)):"Date unavailable")+" · "+size(asset?.size)));
   const link=document.createElement("a");link.className="button small";link.href=asset?.browser_download_url||release.html_url;link.target="_blank";link.rel="noopener";link.textContent=asset?"Download":"View release";row.append(info,link);section.append(row);
  });
 });
 return section;
}
function renderGenerationNavigation(item){
 const section=el("section","detail-section");section.append(el("h2","","Software Generations"));
 section.append(el("p","muted","These are successive generations of the same electrical design software family. Each generation has its own details page, screenshots and release information."));
 const list=el("div","generation-list");
 item.generations.forEach(g=>{
  const card=el("article","generation-card"),info=el("div","generation-info");
  info.append(el("span","eyebrow",g.versionLabel),el("h3","",g.name),el("p","muted",g.description),pricingBadge(g));
  const action=document.createElement("a");action.className="details-link";action.href="software.html?id="+encodeURIComponent(g.pageId||"ed3-power");action.textContent="View generation details →";
  card.append(info,action);list.append(card);
 });
 section.append(list);return section;
}
async function init(){
 try{
  const id=new URLSearchParams(location.search).get("id");
  const [catalog,releases]=await Promise.all([getJson(DATA_URL),getJson(RELEASES_API)]);
  const item=(catalog.software||[]).find(entry=>entry.id===id);
  if(!item){root.replaceChildren(el("h1","","Application not found"));return;}
  document.title=item.name+" | Electrical Engineering Tools";root.replaceChildren();
  const hero=el("section","detail-hero"),heading=el("div","detail-title-row");
  heading.append(el("div","eyebrow",item.category||"ENGINEERING TOOL"),el("h1","",item.name),pricingBadge(item));
  hero.append(heading,el("p","detail-description",item.description));
  if(item.generationLabel)hero.append(el("div","generation-version-label",item.generationLabel));
  const badges=el("div","platform-badges");(item.platforms||[]).forEach(platform=>badges.append(el("span","category-tag",platform)));hero.append(badges);root.append(hero);
  if(item.features?.length){const features=el("section","detail-section");features.append(el("h2","","Key Features"));const list=el("ul","feature-list");item.features.forEach(feature=>list.append(el("li","",feature)));features.append(list);root.append(features);}
  if(item.family&&item.generations)root.append(renderGenerationNavigation(item));
  if(item.galleryManifest)root.append(await renderGallery(item.galleryManifest));
  root.append(renderReleaseSection(item.platforms||[],item.releaseRules,releases));
 }catch(error){root.replaceChildren(el("p","empty-card","Application details could not be loaded. Please refresh the page."));console.error(error);}
}
init();
