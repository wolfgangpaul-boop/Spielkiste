// Hochformat: Alle Spiele sind für das hochkant gehaltene Handy gebaut. Liegt ein Handy quer,
// wird es überall zu eng (Knöpfe abgeschnitten, Spielfeld winzig). Dann deckt ein Hinweis
// „Handy bitte hochkant halten“ die Seite ab, und das Spiel hält an, als wäre die Seite verdeckt
// (document.hidden meldet dann true, die Spiele pausieren über ihr visibilitychange wie gewohnt).
// Ausnahme: Seiten mit <html data-quer> (Igelschleuder) laufen auch quer. Die Startseite setzt data-quer,
// solange ein Querspiel offen ist, und dreht dessen Rahmen selbst (querformat() in index.html).
// PC und Tablet bleiben frei: nur Touch-Geräte, deren kurze Bildschirmseite unter 500 px liegt.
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
