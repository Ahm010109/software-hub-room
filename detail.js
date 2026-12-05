const DATA_URL="data/software.json?v=20261205-5",RELEASES_API="https://api.github.com/repos/Ahm010109/software-hub-Release/releases?per_page=100";
const root=document.getElementById("detail-content");
document.getElementById("year").textContent=new Date().getFullYear();
async function getJson(url){const response=await fetch(url,{headers:{Accept:"application/vnd.github+json"}});if(!response.ok)throw new Error("Request failed ("+response.status+")");return response.json();}
const normal=value=>String(value||"").toLowerCase().replace(/[^a-z0-9]+/g," ").trim();
function platformOfAsset(asset){const name=asset.name.toLowerCase();if(name.endsWith(".apk"))return"Android";const ext=name.slice(name.lastIndexOf("."));return[".zip",".exe",".msi"].includes(ext)?"Windows":"";}
function matches(rule,releases,platform){if(!rule)return[];return releases.filter(release=>!release.draft&&(rule.keywords||[]).some(keyword=>normal([release.name,release.tag_name,release.body].join(" ")).includes(normal(keyword)))&&(release.assets||[]).some(asset=>platformOfAsset(asset)===platform)).sort((a,b)=>new Date(b.published_at||b.created_at)-new Date(a.published_at||a.created_at));}
function size(bytes){if(!bytes)return"Size unavailable";return bytes/1048576>=1024?(bytes/1073741824).toFixed(2)+" GB":(bytes/1048576).toFixed(1)+" MB";}
function el(tag,className,text){const item=document.createElement(tag);if(className)item.className=className;if(text!==undefined)item.textContent=text;return item;}
function pricingBadge(item){return el("span","pricing-tag "+(item.pricing==="paid"?"paid":"free"),item.pricing==="paid"?"Paid":"Free");}

let viewerImages=[],viewerIndex=0;
function updateImageViewer(){
 const viewer=document.getElementById("image-viewer");if(!viewer||!viewerImages.length)return;
 const current=viewerImages[viewerIndex],image=viewer.querySelector(".image-viewer-content");
 image.src=current.src;image.alt=current.alt||"Screenshot";
 viewer.querySelector(".image-viewer-counter").textContent=(viewerIndex+1)+" / "+viewerImages.length;
 const single=viewerImages.length<2;
 viewer.querySelector(".image-viewer-prev").disabled=single;
 viewer.querySelector(".image-viewer-next").disabled=single;
}
function showPreviousImage(){if(viewerImages.length<2)return;viewerIndex=(viewerIndex-1+viewerImages.length)%viewerImages.length;updateImageViewer();}
function showNextImage(){if(viewerImages.length<2)return;viewerIndex=(viewerIndex+1)%viewerImages.length;updateImageViewer();}
function closeImageViewer(){const viewer=document.getElementById("image-viewer");if(viewer)viewer.classList.remove("open");}
function openImageViewer(images,index){
 let viewer=document.getElementById("image-viewer");
 if(!viewer){
  viewer=el("div","image-viewer");viewer.id="image-viewer";viewer.setAttribute("role","dialog");viewer.setAttribute("aria-modal","true");viewer.setAttribute("aria-label","Screenshot gallery");
  const close=el("button","image-viewer-close","×");close.type="button";close.setAttribute("aria-label","Close image");
  const prev=el("button","image-viewer-nav image-viewer-prev","‹");prev.type="button";prev.setAttribute("aria-label","Previous image");
  const next=el("button","image-viewer-nav image-viewer-next","›");next.type="button";next.setAttribute("aria-label","Next image");
  const image=document.createElement("img");image.className="image-viewer-content";
  const counter=el("div","image-viewer-counter","");
  viewer.append(close,prev,image,next,counter);document.body.append(viewer);
  close.addEventListener("click",closeImageViewer);
  prev.addEventListener("click",event=>{event.stopPropagation();showPreviousImage();});
  next.addEventListener("click",event=>{event.stopPropagation();showNextImage();});
  viewer.addEventListener("click",event=>{if(event.target===viewer)closeImageViewer();});
  document.addEventListener("keydown",event=>{
   if(!viewer.classList.contains("open"))return;
   if(event.key==="Escape")closeImageViewer();
   else if(event.key==="ArrowLeft")showPreviousImage();
   else if(event.key==="ArrowRight")showNextImage();
  });
 }
 viewerImages=images;viewerIndex=index;updateImageViewer();viewer.classList.add("open");
}
async function renderGallery(manifestPath,title){
 const section=el("section","detail-section screenshot-section");section.append(el("h2","",title||"Screenshots"));
 try{
  const entries=await getJson(manifestPath);
  if(!Array.isArray(entries)||!entries.length){section.append(el("p","muted","Screenshots will be added here."));return section;}
  const gallery=el("div","screenshot-gallery"),folder=manifestPath.slice(0,manifestPath.lastIndexOf("/")+1),viewerItems=[];
  entries.forEach(entry=>{
   const item=typeof entry==="string"?{image:entry}:entry;if(!item||!item.image)return;
   const figure=el("figure","screenshot-item"),button=el("button","screenshot-thumb"),img=document.createElement("img");
   img.src=folder+item.image;img.alt="Screenshot";img.loading="lazy";button.type="button";button.setAttribute("aria-label","View screenshot");
   const viewerItem={src:img.src,alt:"Screenshot"};const viewerPosition=viewerItems.length;viewerItems.push(viewerItem);
   // GitHub Pages can occasionally fail to serve a newly deployed image path.
   // Retry the same exact, case-sensitive filename from the repository's raw
   // content host before treating the screenshot as unavailable.
   let triedRawFallback=false;
   img.addEventListener("load",()=>{viewerItem.src=img.currentSrc||img.src;});
   img.addEventListener("error",()=>{
    if(!triedRawFallback){
     triedRawFallback=true;
     img.src="https://raw.githubusercontent.com/Ahm010109/software-hub-room/main/"+folder+encodeURIComponent(item.image).replace(/%2F/g,"/");
     return;
    }
    figure.classList.add("image-missing");img.alt="Image unavailable: "+item.image;button.disabled=true;viewerItems[viewerPosition]=null;
   });
   button.append(img);button.addEventListener("click",()=>openImageViewer(viewerItems.filter(Boolean),viewerItems.slice(0,viewerPosition+1).filter(Boolean).length-1));figure.append(button);
   gallery.append(figure);
  });
  if(gallery.children.length)section.append(gallery);else section.append(el("p","muted","No valid images are listed in this gallery yet."));
 }catch(error){section.append(el("p","muted","This gallery is not available yet."));console.warn("Gallery load failed:",manifestPath,error);}
 return section;
}
async function renderGalleryCollection(manifests){
 const wrapper=el("div","gallery-platforms");
 for(const [platform,path] of Object.entries(manifests||{})){
  if(path)wrapper.append(await renderGallery(path,platform+" Screenshots"));
 }
 return wrapper;
}
function renderReleaseSection(platforms,rules,releases,releaseDates={}){
 const section=el("section","detail-section");section.append(el("h2","","Version & Release Information"));
 platforms.forEach(platform=>{
  section.append(el("h3","platform-heading",platform));
  const found=matches(rules?.[platform],releases,platform);
  if(!found.length){section.append(el("p","muted","No published release is available for this platform yet."));return;}
  found.forEach(release=>{
   const asset=(release.assets||[]).find(item=>platformOfAsset(item)===platform),row=el("div","release-card"),info=el("div","release-info");
   const date=releaseDates[platform]||release.published_at||release.created_at;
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
  // Load the software catalog first. The screenshots and application details
  // must not depend on the Releases repository being available.
  const catalog=await getJson(DATA_URL);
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
  if(typeof item.galleryManifest==="string")root.append(await renderGallery(item.galleryManifest));
  else if(item.galleryManifest&&typeof item.galleryManifest==="object")root.append(await renderGalleryCollection(item.galleryManifest));

  // Load release information independently. A missing or unavailable release
  // must never prevent the screenshot galleries from rendering.
  try{
   const releases=await getJson(RELEASES_API);
   root.append(renderReleaseSection(item.platforms||[],item.releaseRules,releases,item.releaseDates));
  }catch(releaseError){
   console.warn("Release information could not be loaded:",releaseError);
   const releaseSection=el("section","detail-section");
   releaseSection.append(el("h2","","Version & Release Information"),el("p","muted","Release information is temporarily unavailable."));
   root.append(releaseSection);
  }
 }catch(error){root.replaceChildren(el("p","empty-card","Application details could not be loaded. Please refresh the page."));console.error(error);}
}
init();
