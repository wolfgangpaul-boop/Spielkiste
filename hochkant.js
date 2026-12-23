// Hochformat: Alle Spiele sind für das hochkant gehaltene Handy gebaut. Liegt ein Handy quer,
// wird es überall zu eng (Knöpfe abgeschnitten, Spielfeld winzig). Dann deckt ein Hinweis
// „Handy bitte hochkant halten“ die Seite ab, und das Spiel hält an, als wäre die Seite verdeckt
// (document.hidden meldet dann true, die Spiele pausieren über ihr visibilitychange wie gewohnt).
// Ausnahme: Seiten mit <html data-quer> (Igelschleuder) laufen auch quer. Die Startseite setzt data-quer,
// solange ein Querspiel offen ist, und dreht dessen Rahmen selbst (querformat() in index.html).
// PC und Tablet bleiben frei: gesperrt sind nur Touch-Geräte, deren kurze Bildschirmseite unter 500 px liegt.
//
// Tablet: window.Tablet ist wahr, wenn auf einem großen Bildschirm mit dem Finger gespielt wird (iPad, Android-Tablet), dazu html.tablet.
// Tablets bekommen die Handy-Fassung (Leisten oben und unten), auch quer gehalten. Der Umbau für den PC hängt überall an
// Bildschirmabfragen ab 800 px Breite; sie gelten auf dem Tablet hier an einer Stelle als nicht erfüllt, in CSS wie in matchMedia.
// Die Startseite nutzt die Breite weiter. Ein Laptop mit Touchbildschirm bleibt PC, denn dort ist die Maus das Hauptgerät.
(()=>{
 const n=navigator,ua=n.userAgent,mm=window.matchMedia.bind(window),kurz=Math.min(screen.width||0,screen.height||0);
 const ipad=/iPad/.test(ua)||(/Macintosh/.test(ua)&&n.maxTouchPoints>1); // iPads geben sich als Mac aus
 const finger=n.maxTouchPoints>0&&mm('(pointer:coarse)').matches;
 const tablet=ipad||(finger&&kurz>=500&&!/iPhone|iPod/.test(ua)&&(!/Windows|CrOS/.test(ua)||!mm('(any-hover:hover)').matches));
 window.Tablet=tablet;if(!tablet)return;
 const de=document.documentElement;de.classList.add('tablet');
 if(!/\/games\//.test(location.pathname))return;
 // Kleine Tablets quer (unter 600 px Höhe): Bei hohen Spielfeldern bliebe zwischen den Leisten zu wenig, dort dürfen sie an die Seiten.
 const hohes=/\/(bloecke|park|zahlen|pfeile|malen)\.html/.test(location.pathname),B='(?:[89]\\d\\d|1\\d{3})px\\s*\\)';
 const um=t=>t.replace(new RegExp('\\(\\s*min-width\\s*:\\s*'+B,'g'),m=>hohes?m+' and (max-height:599px)':'(min-width:99999px)')
  .replace(new RegExp('(^|,)\\s*(\\(\\s*max-width\\s*:\\s*'+B+')\\s*(?=,|$)','g'),(m,v,q)=>v+(hohes?q+',(min-height:600px)':'(max-width:99999px)'))
  .replace(new RegExp(' and \\(\\s*max-width\\s*:\\s*'+B,'g'),'')
  .replace(/\(\s*max-width\s*:\s*699px\s*\)/g,'(max-width:99999px)') // Zurück als Pfeil und runde Knöpfe wie am Handy
  .replace(/\(\s*hover\s*:\s*hover\s*\)/g,'(min-width:99999px)');
 window.matchMedia=q=>mm(um(String(q)));
 const fertig=new WeakSet();
 function regeln(l){for(const r of l){if(r.media&&r.media.mediaText){const a=r.media.mediaText,b=um(a);if(a!==b)r.media.mediaText=b}if(r.cssRules&&r.cssRules.length)regeln(r.cssRules)}}
 function blaetter(){let neu=false;for(const s of document.styleSheets){if(fertig.has(s))continue;try{regeln(s.cssRules);fertig.add(s);neu=true}catch(e){}}return neu}
 const nach=()=>{if(blaetter()&&document.readyState!=='loading')dispatchEvent(new Event('resize'))};
 blaetter();
 new MutationObserver(l=>{for(const m of l)for(const k of m.addedNodes)if(k.nodeName==='STYLE'||k.nodeName==='LINK'){nach();return}}).observe(de,{childList:true,subtree:true});
 document.addEventListener('load',e=>{if(e.target.nodeName==='LINK')nach()},true);
 document.addEventListener('DOMContentLoaded',blaetter);addEventListener('load',nach);
})();
(()=>{
 if(window.__hochkant)return;window.__hochkant=1;
 const de=document.documentElement,top=window.top===window;
 const D=Document.prototype,hd=Object.getOwnPropertyDescriptor(D,'hidden'),vs=Object.getOwnPropertyDescriptor(D,'visibilityState');
 let quer=false;
 function phone(){
  const s=screen,m=Math.min(s.width||0,s.height||0);
  return m>0&&m<500&&matchMedia('(pointer:coarse)').matches;
 }
 window.Hochkant={handy:phone,pruefe:()=>check()};
 function landscape(){
  const o=screen.orientation&&screen.orientation.type;
  if(o)return o.startsWith('landscape');
  if(typeof window.orientation==='number')return Math.abs(window.orientation)===90;
  return matchMedia('(orientation:landscape)').matches;
 }
 try{
  Object.defineProperty(document,'hidden',{configurable:true,get(){return quer||hd.get.call(document)}});
  Object.defineProperty(document,'visibilityState',{configurable:true,get(){return quer?'hidden':vs.get.call(document)}});
 }catch(e){}
 let box=null;
 function mk(){
  if(box||!top)return;
  box=document.createElement('div');box.className='hochkant';box.setAttribute('role','alert');
  box.innerHTML='<i class="hk-phone" aria-hidden="true"></i><b>Handy bitte hochkant halten</b><small>Die Spiele passen nur im Hochformat.</small>';
  de.appendChild(box);
 }
 function check(){
  const q=!de.hasAttribute('data-quer')&&phone()&&landscape();
  if(q===quer)return;
  quer=q;de.classList.toggle('quer',q);
  if(q)mk();
  if(document.activeElement&&q)try{document.activeElement.blur()}catch(e){}
  document.dispatchEvent(new Event('visibilitychange'));
  if(!q)setTimeout(()=>dispatchEvent(new Event('resize')),60);
 }
 try{screen.orientation.addEventListener('change',check)}catch(e){}
 addEventListener('orientationchange',check);addEventListener('resize',check);
 check();
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',check);
})();
