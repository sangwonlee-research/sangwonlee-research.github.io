const menu=document.querySelector('.menu'),nav=document.querySelector('.navlinks');
if(menu)menu.addEventListener('click',()=>{const open=nav.classList.toggle('open');menu.setAttribute('aria-expanded',String(open));});
const filters=[...document.querySelectorAll('[data-filter]')],search=document.querySelector('#pub-search'),papers=[...document.querySelectorAll('[data-topic]')];
let category='all';
function render(){let q=(search?.value||'').toLowerCase().trim(),n=0;papers.forEach(p=>{let show=(category==='all'||p.dataset.topic.split(/\s+/).includes(category))&&p.innerText.toLowerCase().includes(q);p.hidden=!show;if(show)n++;});document.querySelectorAll('.publications-group').forEach(g=>{g.hidden=![...g.querySelectorAll('[data-topic]')].some(p=>!p.hidden)});const count=document.querySelector('#count');if(count)count.textContent=n+' publication'+(n===1?'':'s');}
function selectCategory(value,updateURL=false){
  category=filters.some(b=>b.dataset.filter===value)?value:'all';
  filters.forEach(b=>{const selected=b.dataset.filter===category;b.classList.toggle('on',selected);b.setAttribute('aria-pressed',String(selected));});
  if(updateURL){try{const u=new URL(location.href);if(category==='all')u.searchParams.delete('filter');else u.searchParams.set('filter',category);history.replaceState(null,'',u);}catch{}}
  render();
}
filters.forEach(b=>b.addEventListener('click',()=>selectCategory(b.dataset.filter,true)));
search?.addEventListener('input',render);
if(filters.length)selectCategory(new URLSearchParams(location.search).get('filter')||'all');



// These clips are delivered by a static server that may ignore HTTP byte-range
// requests. Never expose its locked native scrub bar. Load a local media blob,
// then control that seekable video with one independent, accessible slider.
const autos=[...document.querySelectorAll('video[data-autoplay]')];
if(autos.length){
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const states=new Map();
 const timeLabel=t=>{const x=Math.max(0,Math.floor(Number.isFinite(t)?t:0));return Math.floor(x/60)+':'+String(x%60).padStart(2,'0');};
 const visible=v=>{const r=v.getBoundingClientRect();const h=Math.max(0,Math.min(r.bottom,innerHeight)-Math.max(r.top,0));return r.width>0&&h>=Math.min(100,Math.max(24,r.height*.13));};
 const nearby=v=>{const r=v.getBoundingClientRect();return r.bottom>-500&&r.top<innerHeight+500;};
 function applyRate(s){try{s.v.defaultPlaybackRate=s.rate;s.v.playbackRate=s.rate;}catch{s.rate=s.v.playbackRate;}}
 function updateTime(s){
   const t=s.ready&&!s.dragging?s.v.currentTime:(s.requested??0);
   if(!s.dragging)s.slider.value=String(t);
   s.elapsed.textContent=timeLabel(t);s.total.textContent=timeLabel(s.duration);
 }
 function updateButtons(s){
   const playing=s.ready&&!s.v.paused;
   s.toggle.textContent=playing?'❚❚':'▶';
   s.toggle.setAttribute('aria-label',(playing?'Pause ':'Play ')+s.label);
   s.overlay.hidden=playing||s.loading;
 }
 function mayPlay(s){return s.ready&&!document.hidden&&visible(s.v)&&!s.manualPaused&&!s.dragging&&(!reduced.matches||s.userStarted);}
 function syncPlay(s){
   if(mayPlay(s)){if(s.v.paused){applyRate(s);s.v.play().catch(()=>{updateButtons(s);});}}
   else if(s.ready&&!s.v.paused)s.v.pause();
   updateButtons(s);
 }
 function seek(s,t){
   const target=Math.max(0,Math.min(s.duration-.03,Number(t)||0));
   s.requested=target;s.elapsed.textContent=timeLabel(target);
   if(s.ready){try{s.v.currentTime=target;}catch{}}
   else loadVideo(s);
 }
 async function fetchBlob(s){
   const r=await fetch(s.source,{credentials:'same-origin'});if(!r.ok)throw new Error('Video download failed');
   const total=Number(r.headers.get('content-length'))||0;
   if(!r.body||!total)return r.blob();
   const reader=r.body.getReader(),chunks=[];let size=0,last=0;
   while(true){const {done,value}=await reader.read();if(done)break;chunks.push(value);size+=value.length;
    const pct=Math.min(100,Math.floor(size/total*100));if(pct>=last+5){last=pct;s.status.textContent='Loading HD video… '+pct+'%';}
   }
   return new Blob(chunks,{type:r.headers.get('content-type')||'video/mp4'});
 }
 function setSource(s,url){
   return new Promise((resolve,reject)=>{
    const timeout=setTimeout(()=>{clean();reject(new Error('Video metadata timed out'));},20000);
    function clean(){clearTimeout(timeout);s.v.removeEventListener('loadedmetadata',ok);s.v.removeEventListener('error',fail);}
    function ok(){clean();resolve();}
    function fail(){clean();reject(new Error('Video could not load'));}
    s.v.addEventListener('loadedmetadata',ok);s.v.addEventListener('error',fail);s.v.src=url;s.v.load();
   });
 }
 async function loadVideo(s){
   if(s.ready||s.loading)return;
   s.loading=true;s.status.textContent='Loading HD video…';updateButtons(s);
   try{
     let url=s.source;
     if(location.protocol!=='file:'){const blob=await fetchBlob(s);if(!blob.size)throw new Error('Empty video');url=URL.createObjectURL(blob);s.objectUrl=url;}
     await setSource(s,url);
   }catch(error){
     // Offline local copies or restricted browsers can still use the actual file.
     try{if(s.objectUrl){URL.revokeObjectURL(s.objectUrl);s.objectUrl=null;}await setSource(s,s.source);}
     catch{ s.loading=false;s.status.textContent='Could not load the video. Click Play to try again.';updateButtons(s);return;}
   }
   s.duration=Number.isFinite(s.v.duration)?s.v.duration:s.duration;s.slider.max=String(s.duration);
   s.ready=true;s.loading=false;s.status.textContent='';applyRate(s);
   if(s.requested!==null)seek(s,s.requested);
   updateTime(s);syncPlay(s);
 }
 function toggle(s){
   if(s.ready&&!s.v.paused){s.manualPaused=true;s.v.pause();}
   else{s.manualPaused=false;s.userStarted=true;if(!s.ready)loadVideo(s);else s.v.play().catch(()=>{});}
   updateButtons(s);
 }
 for(const v of autos){
   const p=v.closest('.video-player'),label=v.getAttribute('aria-label');
   const s={v,p,label,source:new URL(v.dataset.src,location.href).href,duration:Number(v.dataset.duration)||0,rate:Number(v.dataset.rate)||1,slider:p.querySelector('.video-seek'),elapsed:p.querySelector('.video-elapsed'),total:p.querySelector('.video-total'),status:p.querySelector('.seek-status'),select:p.querySelector('.video-speed'),toggle:p.querySelector('.video-toggle'),overlay:p.querySelector('.video-overlay-play'),fullscreen:p.querySelector('.video-fullscreen'),requested:null,dragging:false,manualPaused:false,userStarted:false,ready:false,loading:false,objectUrl:null};
   states.set(v,s);v.defaultMuted=true;v.muted=true;applyRate(s);updateTime(s);
   s.toggle.addEventListener('click',()=>toggle(s));s.overlay.addEventListener('click',()=>toggle(s));v.addEventListener('click',()=>toggle(s));
   s.select.addEventListener('change',()=>{s.rate=Number(s.select.value);applyRate(s);});
   s.slider.addEventListener('pointerdown',()=>{s.dragging=true;if(s.ready)v.pause();});
   // input fires for mouse clicks, continuous dragging and keyboard controls.
   s.slider.addEventListener('input',()=>seek(s,s.slider.value));
   function endDrag(){s.dragging=false;seek(s,s.slider.value);syncPlay(s);}
   s.slider.addEventListener('change',endDrag);s.slider.addEventListener('pointerup',endDrag);s.slider.addEventListener('pointercancel',endDrag);
   v.addEventListener('timeupdate',()=>updateTime(s));v.addEventListener('play',()=>updateButtons(s));v.addEventListener('pause',()=>updateButtons(s));v.addEventListener('ended',()=>updateButtons(s));
   s.fullscreen.addEventListener('click',()=>{if(document.fullscreenElement){document.exitFullscreen?.();}else if(p.requestFullscreen){p.requestFullscreen().catch(()=>{});}else if(v.webkitEnterFullscreen){v.webkitEnterFullscreen();}});
   updateButtons(s);
 }
 let scheduled=false;
 function update(){scheduled=false;states.forEach(s=>{if(nearby(s.v))loadVideo(s);if(s.ready)syncPlay(s);});}
 function schedule(){if(!scheduled){scheduled=true;requestAnimationFrame(update);}}
 if('IntersectionObserver'in window){const observer=new IntersectionObserver(schedule,{rootMargin:'500px 0px',threshold:[0,.1,.4,1]});autos.forEach(v=>observer.observe(v));}
 addEventListener('scroll',schedule,{passive:true});addEventListener('resize',schedule,{passive:true});document.addEventListener('visibilitychange',schedule);
 reduced.addEventListener?.('change',schedule);
 addEventListener('pagehide',e=>{if(!e.persisted)states.forEach(s=>{if(s.objectUrl)URL.revokeObjectURL(s.objectUrl);});});
 schedule();
}

// Preserve large publisher PDFs exactly, assembling the bytes from same-site assets.
document.querySelectorAll('button[data-pdf-parts]').forEach(button=>{
 button.addEventListener('click',async()=>{
  if(button.disabled)return;
  const label=button.querySelector('span'), status=button.parentElement.querySelector('.pdf-download-status');
  button.disabled=true; label.textContent='Preparing PDF…'; status.textContent='';
  try {
   const parts=JSON.parse(button.dataset.pdfParts);
   const buffers=await Promise.all(parts.map(async path=>{
    const response=await fetch(path);
    if(!response.ok)throw new Error('Unable to download one file part');
    return response.arrayBuffer();
   }));
   const blob=new Blob(buffers,{type:'application/pdf'});
   if(blob.size!==Number(button.dataset.pdfSize))throw new Error('Invalid download size');
   if(crypto.subtle){
    const digest=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',await blob.arrayBuffer())),b=>b.toString(16).padStart(2,'0')).join('');
    if(digest!==button.dataset.pdfSha256)throw new Error('Invalid download checksum');
   }
   const fileURL=URL.createObjectURL(blob), link=document.createElement('a');
   link.href=fileURL;link.download=button.dataset.pdfFilename;document.body.append(link);link.click();link.remove();
   setTimeout(()=>URL.revokeObjectURL(fileURL),60000);
   status.textContent='PDF ready.';
  }catch(e){status.textContent='Download failed. Please try again.';}
  finally{button.disabled=false;label.textContent='PDF Download';}
 });
});


// Optional analytics: basic consent mode, no advertising tracking.
(() => {
  'use strict';
  const id = 'G-Z9TR1E3TDQ', key = 'sw-analytics-consent-v1';
  let choice = null, loaded = false;
  try { choice = localStorage.getItem(key); } catch {}
  const consent = allowed => ({analytics_storage: allowed ? 'granted' : 'denied', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied'});
  function start() {
    if (loaded || choice !== 'accepted') return;
    loaded = true;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function(){window.dataLayer.push(arguments);};
    window['ga-disable-' + id] = false;
    window.gtag('consent','default',consent(false));
    window.gtag('consent','update',consent(true));
    window.gtag('js',new Date());
    let referrer = '';
    try { const r = new URL(document.referrer); referrer = r.origin + r.pathname; } catch {}
    window.gtag('config',id,{allow_google_signals:false,allow_ad_personalization_signals:false,page_location:location.origin+location.pathname,page_referrer:referrer});
    const script=document.createElement('script');
    script.async=true;
    script.src='https://www.googletagmanager.com/gtag/js?id='+encodeURIComponent(id);
    document.head.appendChild(script);
  }
  function stop() {
    window['ga-disable-' + id]=true;
    if(loaded && window.gtag) window.gtag('consent','update',consent(false));
    for(const c of document.cookie.split(';')){
      const n=c.trim().split('=')[0];
      if(n==='_ga'||n.startsWith('_ga_')){
        document.cookie=n+'=; Max-Age=0; Path=/; SameSite=Lax';
        document.cookie=n+'=; Max-Age=0; Path=/; Domain='+location.hostname+'; SameSite=Lax';
      }
    }
  }
  function track(name,params){if(choice==='accepted'&&loaded&&window.gtag)window.gtag('event',name,params);}
  // GA4 enhanced measurement counts ordinary PDF link clicks. Count the split-PDF button too.
  document.addEventListener('click',e=>{
    const b=e.target.closest('button[data-pdf-parts]');
    if(b&&!b.disabled)track('file_download',{file_name:b.dataset.pdfFilename,file_extension:'pdf',link_text:'PDF Download'});
    const pub=e.target.closest('a.publisher-action');
    if(pub)track('publisher_click',{link_url:pub.href});
    const c=e.target.closest('.video-toggle,.video-overlay-play,.video-fullscreen,video[data-autoplay]');
    const label=c?.closest('.video-player')?.querySelector('video')?.getAttribute('aria-label');
    if(label)track('video_interaction',{video_title:label,interaction_type:'playback_control'});
  },true);
  document.addEventListener('change',e=>{
    if(!e.target.matches('.video-seek,.video-speed'))return;
    const label=e.target.closest('.video-player')?.querySelector('video')?.getAttribute('aria-label');
    if(label)track('video_interaction',{video_title:label,interaction_type:e.target.matches('.video-seek')?'seek':'speed_change'});
  });
  const style=document.createElement('style');
  style.textContent='.analytics-notice{position:fixed;bottom:14px;right:14px;z-index:1000;max-width:430px;max-height:75vh;overflow:auto;background:white;color:#263036;border:1px solid #d7dadd;border-radius:5px;box-shadow:0 3px 18px rgba(0,0,0,.13);padding:14px 16px;font:14px/1.45 Arial,sans-serif}.analytics-notice[hidden]{display:none}.analytics-notice p{margin:0 0 10px}.analytics-notice details{margin:0 0 10px}.analytics-notice details p{margin-top:8px}.analytics-notice a{color:#932421;text-decoration:underline}.analytics-actions{display:flex;gap:8px;flex-wrap:wrap}.analytics-notice button{font:inherit;border:1px solid #9a9fa3;background:white;color:#273036;padding:8px 12px;border-radius:3px;cursor:pointer}.analytics-notice button:hover,.analytics-notice button:focus-visible{border-color:#942521;color:#942521}.analytics-prefs{background:transparent;border:none;color:inherit;font:inherit;text-decoration:underline;padding:0;cursor:pointer}@media(max-width:500px){.analytics-notice{right:10px;left:10px;bottom:10px;max-width:none}}';
  document.head.appendChild(style);
  const notice=document.createElement('aside');
  notice.className='analytics-notice';
  notice.setAttribute('aria-label','Optional website analytics');
  notice.innerHTML='<p>This site uses optional Google Analytics to understand visits. Analytics is off unless you accept.</p><details><summary>Analytics privacy policy</summary><p>If enabled, Google Analytics cookies help measure visits, page views, approximate location, device type, referral source and interactions with PDFs, publisher links and research videos. Analytics is used only to improve this website, with advertising features and optional data sharing disabled. No names, email addresses or form contents are intentionally sent to Google Analytics. Your preference is stored on this device; you may change it at any time using Privacy &amp; analytics in the footer. Learn <a href="https://policies.google.com/technologies/partner-sites" target="_blank" rel="noopener noreferrer">how Google processes data</a> or <a href="mailto:pvaiecsf@gmail.com">contact Sang-Won Lee</a> about privacy.</p></details><div class="analytics-actions"><button type="button" data-choice="accepted">Accept analytics</button><button type="button" data-choice="declined">Decline</button></div>';
  notice.hidden=choice==='accepted'||choice==='declined';
  document.body.appendChild(notice);
  const prefs=document.createElement('button');
  prefs.className='analytics-prefs';prefs.type='button';prefs.textContent='Privacy & analytics';
  prefs.addEventListener('click',()=>{notice.hidden=false;notice.querySelector('button').focus();});
  document.querySelector('.footlinks')?.appendChild(prefs);
  notice.addEventListener('click',e=>{
    const b=e.target.closest('button[data-choice]');if(!b)return;
    const previous=choice;choice=b.dataset.choice;
    try{localStorage.setItem(key,choice);}catch{}
    notice.hidden=true;
    if(choice==='accepted')start();else{stop();if(previous==='accepted'&&loaded)location.reload();}
  });
  if(choice==='accepted')start();
})();

// Autoplay outside-research media muted; native controls remain available.
(()=>{
  const clip=document.getElementById('play-korean-video');
  if(clip){
    clip.defaultMuted=true;clip.muted=true;
    let started=false;
    clip.addEventListener('playing',()=>{started=true;});
    if('IntersectionObserver' in window){
      const observer=new IntersectionObserver(entries=>{
        if(entries.some(e=>e.isIntersecting)){
          observer.disconnect();
          if(!started&&clip.paused&&clip.currentTime===0){clip.muted=true;clip.play().catch(()=>{});}
        }
      },{threshold:0.25});
      observer.observe(clip);
    }
  }
  const frame=document.getElementById('sandhill-youtube');
  if(!frame)return;
  const ready=()=>{
    if(window.YT&&YT.Player){
      new YT.Player(frame.id,{events:{onReady:e=>{e.target.mute();e.target.playVideo();}}});
    }
  };
  if(window.YT&&YT.Player)ready();
  else{
    window.onYouTubeIframeAPIReady=ready;
    const api=document.createElement('script');api.src='https://www.youtube.com/iframe_api';api.async=true;document.head.appendChild(api);
  }
})();
