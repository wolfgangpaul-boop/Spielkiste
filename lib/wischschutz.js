// Wischschutz: Wischen soll das Spiel bewegen und nicht die Seite, den Browser oder die App.
// Einbinden genügt: <script src="../lib/wischschutz.js"></script>. Was er tut und was er nicht kann, steht in DESIGN.md, Abschnitt „Wischen“.
(function(){
'use strict';
const RAND=24; // so viele Pixel am unteren Rand gehören dem iPhone
const st=document.createElement('style');st.textContent='html,body{overscroll-behavior:none}:root{--wischrand:max(20px,calc(env(safe-area-inset-bottom) + 10px))}';document.head.appendChild(st);
// Darf eine Liste unter dem Finger in diese Richtung noch rollen?
function rollt(e,dy){for(;e&&e.nodeType===1&&e!==document.body;e=e.parentElement){if(e.scrollHeight<=e.clientHeight+1)continue;const o=getComputedStyle(e).overflowY;if(o!=='auto'&&o!=='scroll')continue;return dy>0?e.scrollTop>0:e.scrollTop+e.clientHeight<e.scrollHeight-1}return false}
let x=0,y=0,frei=null;
addEventListener('touchstart',e=>{const t=e.touches[0];x=t.clientX;y=t.clientY;frei=null},{passive:true,capture:true});
addEventListener('touchmove',e=>{if(e.target.closest&&e.target.closest('input,textarea,select'))return;const t=e.touches[0],dy=t.clientY-y;
 if(frei===null&&Math.abs(dy)+Math.abs(t.clientX-x)>2)frei=e.touches.length===1&&rollt(e.target,dy);
 if(!frei&&e.cancelable)e.preventDefault()},{passive:false,capture:true});
// Für Spiele: Beginnt ein Wisch am unteren Rand, nicht darauf reagieren. Er gilt meist dem Home-Balken
window.Wischschutz={RAND,amRand:py=>py>innerHeight-RAND};
})();
