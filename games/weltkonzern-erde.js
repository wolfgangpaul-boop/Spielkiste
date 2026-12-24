// Weltkonzern, ab der Stadtgrenze: Ablauf und Bedienung. Regeln in weltkonzern-erde-kern.js, Bild in weltkonzern-erde-bild.js.
// Wie im Dorf gilt: Bild und Preis stehen dort, wo etwas entsteht. Neues kommt einzeln dazu.
window.ERDE=(()=>{
'use strict';
const K=EK,$=id=>document.getElementById(id),MO=5;
let U=null,s=null,e=null,orte=null,laed=null,an=false,sperre=0,ruhig=0,blatt=null,zeigP=-1,zeigT=0,zugabe=0,ladeT=0;
const geld=n=>K.kurz(n)+' €';
// ---------- Bilder ----------
let P={};
function bilder(){const{S,N,O2,GLAS,ZIT,STAND,RAD,KISTE,DORF,BLASE,ORTB,BIB,FORSCH,WAGEN}=U,W={
 limo:S(84,70,GLAS(24,6,1.55)),
 eis:S(84,70,`<path d="M27 32h30L42 67z" fill="#d9a05c" ${O2}/><path d="M33 33l14 20M51 33L37 53" stroke="#b67d3c" stroke-width="2"/><circle cx="33" cy="25" r="12" fill="#f3a9bd" ${O2}/><circle cx="51" cy="25" r="12" fill="#fff3df" ${O2}/><circle cx="42" cy="14" r="11" fill="#c98a5c" ${O2}/>`),
 schoko:S(84,70,`<g transform="rotate(-12 42 35)"><path d="M18 12h48v46H18z" fill="#7a4a2e" ${O2}/><path d="M34 12v46M50 12v46M18 27h48M18 42h48" stroke="#5a3320" stroke-width="3"/><path d="M14 38h56v24H14z" fill="#b8452f" ${O2}/><path d="M14 46h56" stroke="#edb52c" stroke-width="4"/></g>`),
 rad:S(84,70,`<circle cx="21" cy="47" r="15" fill="none" ${N} stroke-width="4"/><circle cx="63" cy="47" r="15" fill="none" ${N} stroke-width="4"/><path d="M21 47l13-24h20l9 24M34 23l8 24 12-24M21 47h21M54 23l-3-10h9M29 20h11" fill="none" stroke="#3d7f7a" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"/>`),
 spiel:S(84,70,`<path d="M8 38h28v28H8z" fill="#5a86c4" ${O2}/><path d="M38 38h28v28H38z" fill="#edb52c" ${O2}/><path d="M23 8h28v28H23z" fill="#c4553f" ${O2}/><path d="M37 15l2.500 5 5.500.8-4 3.900 1 5.500-5-2.600-5 2.600 1-5.500-4-3.900 5.500-.8z" fill="#fffaf0"/><circle cx="22" cy="52" r="6" fill="#fffaf0"/><path d="M46 46h12v12H46z" fill="#fffaf0"/>`),
 uhr:S(84,70,`<path d="M30 4h24l3 14H27zM27 52h30l-3 14H30z" fill="#8f6239" ${O2}/><circle cx="42" cy="35" r="21" fill="#d8b25a" ${O2}/><circle cx="42" cy="35" r="15" fill="#fffaf0"/><path d="M42 25v10l7 5" fill="none" ${N} stroke-width="3"/>`),
 klavier:S(84,70,`<path d="M14 12h56v50H14z" fill="#39404d" ${O2}/><path d="M10 34h64v16H10z" fill="#fffaf0" ${O2}/><path d="M20 34v9M29 34v9M44 34v9M53 34v9M62 34v9" ${N} stroke-width="4.500"/><path d="M24 20h36" stroke="#edb52c" stroke-width="3"/>`),
 rakete:S(84,70,`<path d="M42 3c12 10 14 26 11 44H31C28 29 30 13 42 3z" fill="#f4ecdc" ${O2}/><path d="M31 34L19 48v11l13-9zM53 34l12 14v11l-13-9z" fill="#d9553f" ${O2}/><circle cx="42" cy="24" r="6" fill="#7fb7cf" ${O2}/><path d="M35 50h14l-7 17z" fill="#ffb52e" ${O2}/>`)};
 const laster=S(84,70,`<path d="M3 14h48v36H3z" fill="#fffaf0" ${O2}/><path d="M3 26h48v9H3z" fill="#edb52c"/><path d="M53 22h16l11 14v14H53z" fill="#b8452f" ${O2}/><path d="M59 27h9l7 9H59z" fill="#9fc3d6"/><circle cx="16" cy="53" r="7" fill="#39404d" ${O2}/><circle cx="35" cy="53" r="7" fill="#39404d" ${O2}/><circle cx="66" cy="53" r="7" fill="#39404d" ${O2}/>`),
 zug=S(84,70,`<path d="M6 20h50c14 0 22 12 22 26v6H6z" fill="#fffaf0" ${O2}/><path d="M6 36h70v8H6z" fill="#b8452f"/><path d="M58 24c8 1 13 6 15 12H58z" fill="#9fc3d6" ${O2}/><path d="M13 25h10v8H13zM28 25h10v8H28zM43 25h10v8H43z" fill="#9fc3d6"/><path d="M2 60h80M12 56h12M34 56h12M56 56h12" ${N} stroke-width="4"/>`),
 flieger=S(84,70,`<path d="M42 4c5 0 7 7 7 14v8l29 18v8l-29-8v12l9 7v5l-16-4-16 4v-5l9-7V44L6 52v-8l29-18v-8c0-7 2-14 7-14z" fill="#fffaf0" ${O2}/><path d="M6 48l29-13v5zM78 48L49 35v5z" fill="#edb52c"/>`),
 schiff=S(84,70,`<path d="M4 44h76L68 64H16z" fill="#b8452f" ${O2}/><path d="M14 30h12v14H14zM28 30h12v14H28zM21 17h12v13H21z" fill="#edb52c" ${O2}/><path d="M48 20h20v24H48z" fill="#fffaf0" ${O2}/><path d="M53 26h10v6H53z" fill="#9fc3d6"/>`),
 st=(x,y,r,f)=>{let d='';for(let i=0;i<10;i++){const a=i*Math.PI/5-Math.PI/2,q=i%2?r*.45:r;d+=(i?'L':'M')+(x+Math.cos(a)*q).toFixed(1)+' '+(y+Math.sin(a)*q).toFixed(1)}return`<path d="${d}z" fill="${f}" ${O2}/>`},
 birne=S(84,70,`<path d="M42 4c14 0 23 10 23 22 0 9-5 14-9 19-2 3-3 5-3 8H31c0-3-1-5-3-8-4-5-9-10-9-19C19 14 28 4 42 4z" fill="#ffd62e" ${O2}/><path d="M32 56h20M35 63h14" ${N} stroke-width="5"/><path d="M36 48V34l6 5 6-5v14" fill="none" stroke="#a8701a" stroke-width="3"/>`),
 hain=S(84,70,`<path d="M37 44h10v22H37z" fill="#8f6239" ${O2}/><circle cx="42" cy="28" r="24" fill="#5b9a48" ${O2}/>${ZIT(18,18,.5)}${ZIT(42,10,.5)}${ZIT(42,30,.5)}`),
 stern=S(84,70,st(42,37,32,'#ffd62e')),krone=S(84,70,`<path d="M10 56L6 18l19 15L42 8l17 25 19-15-4 38z" fill="#edb52c" ${O2}/><circle cx="42" cy="42" r="5" fill="#b8452f"/><circle cx="24" cy="45" r="4" fill="#4a7a9c"/><circle cx="60" cy="45" r="4" fill="#4a7a9c"/>`),
 mond=S(84,70,'<circle cx="42" cy="35" r="30" fill="#c9c7c0" '+O2+'/><circle cx="32" cy="25" r="8" fill="#a5a39d"/><circle cx="53" cy="41" r="10" fill="#a5a39d"/><circle cx="32" cy="48" r="5" fill="#a5a39d"/>'),
 sonne=S(84,70,`<path d="M42 2v66M8 35h68M18 11l48 48M66 11L18 59" stroke="#edb52c" stroke-width="6" stroke-linecap="round"/><circle cx="42" cy="35" r="19" fill="#ffd62e" ${O2}/>`),
 komet=S(84,70,`<path d="M4 10l44 18-10 18z" fill="#9fc3d6"/><path d="M12 34l28-2-6 14z" fill="#7fb7cf"/>${st(56,42,22,'#ffd62e')}`),
 anker=S(84,70,`<circle cx="42" cy="12" r="7" fill="none" ${N} stroke-width="5"/><path d="M42 19v43M28 28h28M14 42c2 14 14 21 28 21s26-7 28-21" fill="none" ${N} stroke-width="6"/>`),
 bogen=S(84,70,'<path d="M8 62a34 34 0 0168 0" fill="none" stroke="#c4553f" stroke-width="9"/><path d="M17 62a25 25 0 0150 0" fill="none" stroke="#edb52c" stroke-width="9"/><path d="M26 62a16 16 0 0132 0" fill="none" stroke="#5a86c4" stroke-width="9"/>'),
 hand=S(84,70,`<path d="M6 30l16-6 14 8-4 16-20 4zM78 30l-16-6-14 8 4 16 20 4z" fill="#ffd3ac" ${O2}/><path d="M28 34l14-6 16 14-6 10-10 6-14-10z" fill="#f2bb8d" ${O2}/>`);
 const BL=(x,f)=>BLASE(`<g transform="translate(11 9) scale(.7)">${x.replace(/<\/?svg[^>]*>/g,'')}</g>`,f),
 teil=S(84,70,`<path d="M42 2v16" ${N} stroke-width="3"/><path d="M42 18L16 32h52z" fill="none" ${N} stroke-width="3"/><path d="M10 32h64v34H10z" fill="#c98468" ${O2}/><path d="M10 43h64M10 55h64M31 32v11M53 32v11M21 43v12M42 43v12M63 43v12M31 55v11M53 55v11" stroke="#fff0dc" stroke-width="3"/>`),
 kran=S(84,70,`<path d="M20 66V10h10v56zM8 12h70v9H8z" fill="#f0a91c" ${O2}/><path d="M25 2L10 12M25 2l40 10" ${N} stroke-width="3"/><path d="M64 21v18" ${N} stroke-width="3"/><path d="M52 39h24v18H52z" fill="#c98468" ${O2}/><path d="M8 21h9v12H8z" fill="#66727f" ${O2}/>`),
 kristall=S(84,70,`<path d="M42 3l15 18-8 44H35l-8-44z" fill="#6fd3ee" ${O2}/><path d="M42 3l-4 20 4 42M27 21l11 2 19-2" fill="none" stroke="#fff" stroke-width="2.500"/><path d="M20 28l9 8-2 29H15l-6-24zM64 28l-9 8 2 29h12l6-24z" fill="#3fa9cc" ${O2}/>`),
 rover=S(84,70,`<path d="M10 30h60v18H10z" fill="#fffaf0" ${O2}/><path d="M6 20h40v9H6z" fill="#5a86c4" ${O2}/><path d="M60 30V14" ${N} stroke-width="4"/><path d="M52 6h18v11H52z" fill="#edb52c" ${O2}/><circle cx="17" cy="55" r="10" fill="#39404d" ${O2}/><circle cx="41" cy="55" r="10" fill="#39404d" ${O2}/><circle cx="65" cy="55" r="10" fill="#39404d" ${O2}/>`);
 P={teil:BL(teil,'#ffe9a8'),kran:BL(kran,'#fff'),rover,geschenk:S(84,70,`<path d="M12 28h60v38H12z" fill="#5a86c4" ${O2}/><path d="M8 17h68v13H8z" fill="#7aa3dc" ${O2}/><path d="M36 17h12v49H36z" fill="#ffd62e"/><path d="M42 17C30 2 16 6 22 14s20 3 20 3 14 5 20-3-8-12-20 3z" fill="#ffd62e" ${O2}/>`),mondS:{k:BL(kristall,'#fff'),f:BL(S(84,70,`<path d="M8 26h68v40H8z" fill="#c98468" ${O2}/><path d="M4 16h76v13H4z" fill="#edb52c" ${O2}/><path d="M34 22h16v18H34z" fill="#fffaf0" ${O2}/>`),'#ffe9a8'),l:BL(birne,'#ffe9a8')},ware:W,fahr:[S(84,70,WAGEN('#b8452f',5)),laster,zug,flieger,flieger,W.rakete],halle:BIB.fabrik,stand:STAND,birne,hain,stern,erde:BIB.land,mond,krone,hand,anker,
  frage:BLASE(`<g transform="translate(12 8) scale(.68)">${st(42,37,32,'#ffd62e')}</g>`,'#fff'),reif:BLASE(`<g transform="translate(11 7) scale(.7)">${hain.replace(/<\/?svg[^>]*>/g,'')}</g>`,'#ffe9a8'),
  auf:'<svg viewBox="0 0 24 24"><path d="M12 20V6M5.500 12L12 5l6.500 7" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  ab:'<svg viewBox="0 0 24 24"><path d="M12 4v14M5.500 12l6.500 7 6.500-7" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>'};
 P.blase={};for(const k in W)P.blase[k]=BLASE(`<g transform="translate(11 9) scale(.7)">${W[k].replace(/<\/?svg[^>]*>/g,'')}</g>`);
 P.sonne=sonne;P.gut=GUT.map(f=>S(84,70,f(O2,N)));P.gutS=P.gut.map(x=>[BL(x,'#fff'),BL(x,'#ffe9a8')]);P.luft=S(84,70,`<path d="M66 28L82 10v36z" fill="#edb52c" ${O2}/><ellipse cx="38" cy="28" rx="35" ry="22" fill="#fffaf0" ${O2}/><path d="M29 7h18v42H29z" fill="#edb52c"/><path d="M24 54h30l-5 13H29z" fill="#8f6239" ${O2}/>`);P.funde=FUND.map(f=>S(84,70,f[1](O2,N,st)));
 P.korken=[S(84,70,ZIT(20,18,1.25)),W.limo,STAND,RAD,KISTE,DORF,ORTB.kino,ORTB.riesen,ORTB.hotel,ORTB.stadion,BIB.fabrik,BIB.labor,FORSCH.orange,FORSCH.beere,FORSCH.band,FORSCH.gross,FORSCH.strom,FORSCH.automat,P.fahr[0],laster,zug,schiff,flieger,W.rakete,W.eis,W.schoko,W.spiel,W.uhr,W.klavier,krone,sonne,mond,P.stern,bogen,komet,anker]}
// Spezialitäten der Städte auf dem Kontinent, Reihenfolge wie EK.GUETER
const GUT=[(O,N)=>`<path d="M4 44L58 10c14 4 20 14 22 26v26H4z" fill="#ffd23a" ${O}/><path d="M4 44h76" stroke="#c98a1c" stroke-width="3"/><circle cx="26" cy="54" r="5" fill="#d99a1f"/><circle cx="55" cy="53" r="6" fill="#d99a1f"/><circle cx="56" cy="28" r="6" fill="#d99a1f"/>`,
 (O,N)=>`<path d="M10 12c20-6 44-2 62 10" fill="none" ${N} stroke-width="5"/><path d="M36 10C44-2 60-2 70 4 62 14 48 16 36 10z" fill="#6f9a4a" ${O}/><ellipse cx="27" cy="40" rx="17" ry="22" fill="#7d8f3a" ${O}/><ellipse cx="59" cy="46" rx="16" ry="20" fill="#4d3f5e" ${O}/><path d="M20 32q3-8 8-8M53 38q3-7 8-7" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".6"/>`,
 (O,N)=>`<path d="M12 26h48v18c0 14-10 20-24 20S12 58 12 44z" fill="#fffaf0" ${O}/><path d="M60 30h8c10 0 10 20-4 20h-6" fill="none" ${N} stroke-width="5"/><path d="M12 26h48v8H12z" fill="#b5703a"/><path d="M28 18c-6-6 4-8 0-15M44 18c-6-6 4-8 0-15" fill="none" stroke="#8d929c" stroke-width="4" stroke-linecap="round"/><path d="M42 34v12" ${N} stroke-width="2"/><path d="M36 45h12v11H36z" fill="#5b9a48" ${O}/>`,
 (O,N)=>`<path d="M58 35L80 16v38z" fill="#4a86a8" ${O}/><path d="M4 36C16 12 46 10 64 35 46 60 16 60 4 36z" fill="#6fb2cf" ${O}/><path d="M28 20c8 10 8 22 0 32" fill="none" stroke="#2a3550" stroke-width="3"/><circle cx="18" cy="32" r="4" fill="#2a3550"/>`,
 (O,N)=>`<path d="M42 16V3" ${N} stroke-width="5"/><path d="M42 12C50 0 66 2 70 10 62 20 50 20 42 12z" fill="#5b9a48" ${O}/><g fill="#7a4a8c" ${O}><circle cx="24" cy="26" r="10"/><circle cx="42" cy="26" r="10"/><circle cx="60" cy="26" r="10"/><circle cx="33" cy="41" r="10"/><circle cx="51" cy="41" r="10"/><circle cx="42" cy="56" r="10"/></g>`,
 (O,N)=>`<path d="M24 34v32M42 30v36M60 34v32" stroke="#4f8a45" stroke-width="5"/><path d="M14 12l10 7 10-7v16c0 12-20 12-20 0z" fill="#edb52c" ${O}/><path d="M50 12l10 7 10-7v16c0 12-20 12-20 0z" fill="#d86a8c" ${O}/><path d="M31 5l11 8 11-8v18c0 13-22 13-22 0z" fill="#d9553f" ${O}/>`,
 (O,N)=>`<path d="M18 22h48c6 10 6 34 0 44H18c-6-10-6-34 0-44z" fill="#f0a91c" ${O}/><path d="M16 8h52v14H16z" fill="#fffaf0" ${O}/><path d="M42 32l12 7v13l-12 7-12-7V39z" fill="#ffd62e" ${O}/>`,
 (O,N)=>`<path d="M26 60C2 50 4 14 26 14c18 0 20 22 34 44M58 60c24-10 22-46 0-46-18 0-20 22-34 44" fill="none" stroke="#2a3550" stroke-width="15" stroke-linecap="round"/><path d="M26 60C2 50 4 14 26 14c18 0 20 22 34 44M58 60c24-10 22-46 0-46-18 0-20 22-34 44" fill="none" stroke="#b5703a" stroke-width="10" stroke-linecap="round"/><path d="M14 30h.1M24 16h.1M60 16h.1M70 30h.1M42 38h.1" stroke="#fff" stroke-width="5" stroke-linecap="round"/>`,
 (O,N)=>`<path d="M24 44C26 22 38 10 58 6 54 20 56 34 60 42" fill="none" ${N} stroke-width="4"/><path d="M58 6c-14-6-26-4-32 4 12 8 24 6 32-4z" fill="#5b9a48" ${O}/><circle cx="24" cy="51" r="15" fill="#c2342f" ${O}/><circle cx="60" cy="50" r="15" fill="#c2342f" ${O}/><path d="M17 47q2-5 6-5M53 46q2-5 6-5" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".7"/>`,
 (O,N)=>`<path d="M32 36h20l4 30H28z" fill="#fff0dc" ${O}/><path d="M6 38C6 -6 78 -6 78 38z" fill="#b5703a" ${O}/><path d="M20 26q6-12 18-13" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".5"/>`,
 (O,N)=>`<g ${O}><ellipse cx="28" cy="38" rx="18" ry="25" fill="#7a4a2e" transform="rotate(20 28 38)"/><ellipse cx="59" cy="38" rx="16" ry="23" fill="#93603c" transform="rotate(-20 59 38)"/></g><path d="M36 17c-14 14 0 28-16 42M52 18c14 14-2 26 14 40" fill="none" stroke="#3d2415" stroke-width="4"/>`,
 (O,N)=>`<path d="M42 16V4h10" fill="none" stroke="#4f8a45" stroke-width="7"/><path d="M42 18c12-10 34-4 30 18-2 16-10 30-18 30-5 0-7-3-12-3s-7 3-12 3c-8 0-16-14-18-30C8 14 30 8 42 18z" fill="#d9553f" ${O}/><path d="M22 28q2-6 8-6" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".7"/>`,
 (O,N)=>`<path d="M14 30c0 22 14 36 28 36s28-14 28-36z" fill="#c98a4c" ${O}/><path d="M8 30C8 8 76 8 76 30z" fill="#7a4a2e" ${O}/><path d="M42 12V3" ${N} stroke-width="6"/><path d="M30 38c0 8 3 14 7 18" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".5"/>`,
 (O,N)=>`<circle cx="40" cy="34" r="29" fill="#7aa3dc" ${O}/><path d="M16 20c18 0 34 14 40 36M12 34c14 0 24 10 28 28M28 9c18 4 32 18 38 34M50 8C40 20 26 42 24 58" fill="none" stroke="#3f639c" stroke-width="3.500"/><path d="M60 54c8 10 12 8 20 8" fill="none" stroke="#7aa3dc" stroke-width="5" stroke-linecap="round"/>`,
 (O,N)=>`<path d="M32 4h20v12c16 6 20 16 20 26 0 14-10 24-30 24S12 56 12 42c0-10 4-20 20-26z" fill="#fffaf0" ${O}/><path d="M14 38h56M14 48h56" stroke="#3f639c" stroke-width="4"/><path d="M42 20l5 6-5 6-5-6z" fill="#3f639c"/>`,
 (O,N)=>`<path d="M42 68V30M24 66l8-32M60 66l-8-32" stroke="#4f8a45" stroke-width="4"/><g fill="#8d72c4" ${O}><path d="M42 2l7 9-3 6 4 7-8 9-8-9 4-7-3-6z"/><path d="M26 10l7 8-2 6 4 6-7 8-9-7 3-7-3-6z"/><path d="M58 10l7 8-3 6 3 7-9 7-7-8 4-6-2-6z"/></g><path d="M30 52h24v8H30z" fill="#edb52c" ${O}/>`];
// Was der Rover auf dem Mond findet
const FUND=[['Golfball',O=>`<circle cx="42" cy="35" r="27" fill="#fff" ${O}/><path d="M30 24h.1M42 20h.1M54 24h.1M26 36h.1M38 33h.1M50 33h.1M60 37h.1M32 46h.1M44 45h.1M55 48h.1" stroke="#aab4c0" stroke-width="6" stroke-linecap="round"/>`],
 ['Alte Fahne',(O,N)=>`<path d="M18 4v62" ${N} stroke-width="5"/><path d="M20 7c16-6 26 8 48 0v30c-22 8-32-6-48 0z" fill="#fffaf0" ${O}/><path d="M20 17c16-6 26 8 48 0M20 27c16-6 26 8 48 0" fill="none" stroke="#d9553f" stroke-width="5"/>`],
 ['Fußabdruck',O=>`<path d="M42 3c12 0 17 10 15 24-1 9-4 12-4 19 0 14-3 21-11 21s-11-7-11-21c0-7-3-10-4-19C25 13 30 3 42 3z" fill="#a5a39d" ${O}/><path d="M31 15h22M30 24h24M32 33h20M34 52h16M35 60h14" stroke="#5f5e5b" stroke-width="4"/>`],
 ['Thermoskanne',O=>`<path d="M27 20h30v46H27z" fill="#4a7a9c" ${O}/><path d="M30 6h24v14H30z" fill="#fffaf0" ${O}/><path d="M27 32h30M27 52h30" stroke="#edb52c" stroke-width="5"/><path d="M57 28h10v26H57" fill="none" stroke="#39404d" stroke-width="5"/>`],
 ['Badeente',O=>`<path d="M10 40c10 6 18 0 24-2 14-4 40-8 42 6 0 14-14 22-34 22S10 58 10 40z" fill="#ffd62e" ${O}/><circle cx="32" cy="23" r="18" fill="#ffd62e" ${O}/><path d="M18 21L2 25l15 8z" fill="#e8792e" ${O}/><circle cx="28" cy="18" r="3.500" fill="#2a3550"/>`],
 ['Sehr langer Strohhalm',O=>`<path d="M18 66L50 14l22-8" fill="none" stroke="#2a3550" stroke-width="15" stroke-linejoin="round"/><path d="M18 66L50 14l22-8" fill="none" stroke="#fffaf0" stroke-width="10" stroke-linejoin="round"/><path d="M18 66L50 14l22-8" fill="none" stroke="#d9553f" stroke-width="10" stroke-dasharray="8 8" stroke-linejoin="round"/>`],
 ['Sonnenbrille',O=>`<path d="M4 24h76" stroke="#2a3550" stroke-width="6"/><path d="M7 24h30c2 16-4 26-15 26S5 40 7 24zM47 24h30c2 16-4 26-15 26S45 40 47 24z" fill="#39404d" ${O}/><path d="M14 30l8 8M54 30l8 8" stroke="#9fc3d6" stroke-width="4"/>`],
 ['Einzelne Socke',O=>`<path d="M28 4h24v32l20 12c8 6 4 18-8 18H46L28 48z" fill="#fffaf0" ${O}/><path d="M28 14h24M28 24h24" stroke="#d9553f" stroke-width="6"/><path d="M60 41l12 7c8 6 4 18-8 18h-6z" fill="#d9553f"/>`],
 ['Schlüsselbund',(O,N)=>`<circle cx="42" cy="17" r="13" fill="none" ${N} stroke-width="5"/><path d="M33 28L18 62l8 3 3-7 6 2 2-6-6-3 9-20z" fill="#edb52c" ${O}/><path d="M50 28l15 34-8 3-3-7-6 2-2-6 6-3-9-20z" fill="#9aa5b2" ${O}/>`],
 ['Tonband',O=>`<path d="M5 13h74v46H5z" fill="#39404d" ${O}/><path d="M13 19h58v14H13z" fill="#fffaf0"/><circle cx="28" cy="43" r="9" fill="#fffaf0" ${O}/><circle cx="56" cy="43" r="9" fill="#fffaf0" ${O}/><path d="M18 26h40" stroke="#d9553f" stroke-width="3"/>`],
 ['Fernbedienung',O=>`<path d="M27 2h30v66H27z" fill="#39404d" ${O}/><circle cx="42" cy="12" r="5" fill="#d9553f"/><path d="M34 26h.1M42 26h.1M50 26h.1M34 37h.1M42 37h.1M50 37h.1M34 48h.1M42 48h.1M50 48h.1" stroke="#fffaf0" stroke-width="6" stroke-linecap="round"/>`],
 ['Käse',O=>`<path d="M4 44L58 10c14 4 20 14 22 26v26H4z" fill="#ffd23a" ${O}/><path d="M4 44h76" stroke="#c98a1c" stroke-width="3"/><circle cx="26" cy="54" r="5" fill="#d99a1f"/><circle cx="54" cy="53" r="6" fill="#d99a1f"/><circle cx="56" cy="28" r="6" fill="#d99a1f"/>`],
 ['Grünes Ei',O=>`<path d="M42 3c14 0 24 22 24 37 0 16-10 27-24 27S18 56 18 40C18 25 28 3 42 3z" fill="#7cc065" ${O}/><circle cx="34" cy="28" r="5" fill="#4f8a45"/><circle cx="50" cy="38" r="7" fill="#4f8a45"/><circle cx="33" cy="50" r="6" fill="#4f8a45"/>`],
 ['Parkuhr',O=>`<path d="M37 40h10v27H37z" fill="#8d929c" ${O}/><path d="M22 42V22a20 20 0 0140 0v20z" fill="#66727f" ${O}/><path d="M29 24a13 13 0 0126 0z" fill="#fffaf0"/><path d="M42 24l6-8" stroke="#d9553f" stroke-width="3.500"/><path d="M36 33h12" stroke="#ffd62e" stroke-width="4"/>`],
 ['Gartenzwerg',O=>`<path d="M42 2l18 28H24z" fill="#d9553f" ${O}/><circle cx="42" cy="32" r="12" fill="#ffd3ac" ${O}/><path d="M24 66c0-18 6-24 18-24s18 6 18 24z" fill="#4a7a9c" ${O}/><path d="M30 33c0 18 6 24 12 24s12-6 12-24c-6 6-18 6-24 0z" fill="#fff" ${O}/>`],
 ['Fliegende Untertasse',O=>`<path d="M24 32c0-32 36-32 36 0z" fill="#9fd9a0" ${O}/><path d="M42 26c24 0 40 7 40 15S66 56 42 56 2 49 2 41s16-15 40-15z" fill="#9aa5b2" ${O}/><path d="M16 42h.1M34 46h.1M52 46h.1M68 42h.1" stroke="#ffd62e" stroke-width="8" stroke-linecap="round"/>`],
 ['Bremsscheibe',O=>`<circle cx="42" cy="35" r="30" fill="#9aa5b2" ${O}/><circle cx="42" cy="35" r="13" fill="#66727f" ${O}/><path d="M42 11h.1M59 18h.1M66 35h.1M59 52h.1M42 59h.1M25 52h.1M18 35h.1M25 18h.1" stroke="#2a3550" stroke-width="6" stroke-linecap="round"/>`],
 ['Blume im Glas',O=>`<path d="M42 62V34" stroke="#4f8a45" stroke-width="5"/><path d="M42 50c-12 0-12-8-12-8s10-2 12 8z" fill="#5b9a48"/><circle cx="42" cy="17" r="8" fill="#f3a9bd"/><circle cx="33" cy="26" r="8" fill="#f3a9bd"/><circle cx="51" cy="26" r="8" fill="#f3a9bd"/><circle cx="37" cy="35" r="7" fill="#f3a9bd"/><circle cx="47" cy="35" r="7" fill="#f3a9bd"/><circle cx="42" cy="27" r="6" fill="#ffd62e"/><path d="M18 66V28C18-6 66-6 66 28v38z" fill="rgba(159,195,214,.35)" ${O}/>`]];
// Was die Ware besonders macht
const EIGEN={eis:'Wo gerade die Sonne scheint, zahlt jeder das Vierfache.',schoko:'Alle paar Minuten ist irgendwo ein Fest, dann bestellen alle auf einmal.',rad:'Ein Tipp nimmt alle Bestellungen mit. Je mehr es sind, desto mehr zahlt jede.',spiel:'Jede fünfte Lieferung bringt ein Geschenk zurück.',uhr:'Zur vollen Stunde kostet alles ein Viertel weniger.',klavier:'Beliefere die Orte in der Reihenfolge 1, 2, 3, dann gibt es ein Konzert.',rakete:'Je länger eine Bestellung wartet, desto mehr zahlt sie.',limo:'Die gute alte Limo.'};
const KF=['#e3ae2a','#4a7a9c','#c7783a','#5f8a62','#a8506a','#3f4f86'];
// Kronkorken mit gezacktem Rand
const kork=(i,da=true)=>{let d='';for(let q=0;q<42;q++){const a=q/42*Math.PI*2,r=q%2?47:43.500;d+=(q?'L':'M')+(50+Math.cos(a)*r).toFixed(1)+' '+(50+Math.sin(a)*r).toFixed(1)}const f=KF[i/6|0];return`<svg viewBox="0 0 100 100"><path d="${d}z" fill="${da?f:'#cdc6b6'}" stroke="${da?'#2a3550':'#aaa292'}" stroke-width="2.500" stroke-linejoin="round"/><circle cx="50" cy="50" r="35" fill="${da?'#fffaf0':'#dcd5c6'}"/>${da?`<g transform="translate(24 28) scale(.62)">${P.korken[i].replace(/<\/?svg[^>]*>/g,'')}</g>`:''}</svg>`};
const FRAG='<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="1" fill="none"/></svg>';

// ---------- Schilder ----------
const welt=$('welt'),da={};
function schild(id,klasse,html,x,y,tun,br=88){let q=da[id];if(!q){q=da[id]=document.createElement(tun?'button':'div');welt.append(q);if(tun)q.addEventListener('pointerdown',ev=>{ev.stopPropagation();ruhig=0;if(an&&!sperre&&!blatt)q.tun(q)})}if(q.h!==html){q.h=html;q.innerHTML=`<div class="in">${html}</div>`}if(q.k!==klasse)q.className=q.k=klasse;q.tun=tun;
 const m=br/2+4;q.x=x=Math.max(m,Math.min(innerWidth-m,x));q.y=y=tun?Math.max(176,Math.min(innerHeight-104,y)):y;const t=`translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`;if(q.t!==t)q.style.transform=q.t=t;q.da=1;return q}
const br=(p,n,g)=>geld(p).length*9.6+(g?62:46)+(n>1?22:0); // so breit wird ein Preisschild
const kurzN=n=>n.split(/ (?:an|am|bei|im|in|auf|ob) /)[0];
const preisS=(bild,p,geldDa,n)=>`<span class="s">${bild}</span><b>${geld(p)}</b>${n>1?`<i class="n">${n}×</i>`:''}<u style="--v:${geldDa?1:Math.min(1,s.geld/p).toFixed(2)}"></u>`;
let belegt=[],gedreht='';
// Preisschilder überdecken sich nie: Das günstigere bleibt, das andere kommt durch Antippen des Orts
const platz=(x,y,b,h)=>{x=Math.max(b/2+4,Math.min(innerWidth-b/2-4,x));y=Math.max(176,Math.min(innerHeight-104,y));const f=[x-b/2,y-h,x+b/2,y];if(belegt.some(g=>Math.min(g[2],f[2])-Math.max(g[0],f[0])>4&&Math.min(g[3],f[3])-Math.max(g[1],f[1])>4))return false;belegt.push(f);return true};
function leeren(){for(const k in da){da[k].remove();delete da[k]}}
function schilder(dt){belegt=[];const spaet=[];for(const k in da)da[k].da=0;const r=e.ring,k=e.r[r],H=innerHeight,vorn=K.vorn(e);
 if(an&&!sperre&&!blatt&&!EB.faehrt&&modusErde()){
  zeigT-=dt;if(zeigT<=0)zeigP=-1;
  // Preise: alles Bezahlbare, dazu das eine nächste Ziel, das sich füllt
  const L=k.o.map((o,j)=>({j,o,q:K.paket(s,r,j)})).filter(a=>a.q.p),zu=L.filter(a=>!a.o.n).sort((a,b)=>a.q.p-b.q.p)[0],auf=L.filter(a=>a.o.n),kann=auf.filter(a=>s.geld>=a.q.p).sort((a,b)=>a.q.p-b.q.p),Z=new Set();
  if(zu)Z.add(zu.j);kann.forEach(a=>Z.add(a.j));if(!Z.size&&auf.length)Z.add(auf.sort((a,b)=>a.q.p-b.q.p)[0].j);if(zeigP>=0)Z.add(zeigP);
  k.o.forEach((o,j)=>{const[x,y,frei]=EB.schirm(o.ort,1.5),[ux,uy]=EB.schirm(o.ort,0),a=L.find(a=>a.j===j),best=e.best.some(b=>b.j===j);
   if(frei&&(o.n||zu&&zu.j===j)){const q=schild('n'+j,'ort'+(o.n?'':' zu'),`<b>${kurzN(o.name)}</b>${o.n?`<u style="--v:${(o.n/K.KREIS[r].L).toFixed(2)}"></u>`:''}`,ux,uy+(r<4?13:12),null,kurzN(o.name).length*8.4+6)}
   const dreh=()=>EB.zeigAuf(o.ort[0]);
   if(e.kork&&e.kork.r===r&&e.kork.j===j)return platz(x,y,64,64),schild('k','wunsch kork',kork(e.kork.nr==null?(e.kork.nr=e.korken.length%36):e.kork.nr),x,y,()=>nimmKorken(),60);
   if(e.gross&&e.gross.warte==null&&e.gross.j===j)return platz(x,y,66,72),schild('g','wunsch fest',P.frage,x,y,()=>frei?frage():dreh(),66);
   if(best){const b=e.best.find(b=>b.j===j),f=K.faktor(e,b)*(e.fuhren>0?3:1),nr=e.ware==='klavier'&&b.nr;return platz(x,y,66,72),schild('b'+j,'wunsch'+(f>=1.35?' viel':''),P.blase[e.ware]+(nr?`<i class="fa nr">${b.nr}</i>`:f>=1.35?`<i class="fa">${(f<3?Math.round(f*2)/2:Math.round(f)).toLocaleString('de-DE')}×</i>`:e.ware==='eis'&&e.sonne===j?'':''),x,y,()=>liefere(j),66)}
   const gh=r===3&&K.gutHier(e,j);if(gh){const S=e.schiff,hin=S.ziel&&S.ziel.j===j||S.dann===j;return platz(x,y,66,72),schild('w'+j,'wunsch gut'+(gh.an?' fest':'')+(hin?' matt':''),P.gutS[gh.g][gh.an?1:0]+`<u style="--v:${(e.gueter[gh.g]||0).toFixed(3)}"></u>`,x,y,()=>luft(j),66)}
   if(e.kisten.includes(j))return platz(x,y,66,72),schild('t'+j,'wunsch',P.teil,x,y,()=>frei?schicke(j):dreh(),66);
   if(a&&Z.has(j)&&(frei||s.geld>=a.q.p)){const ja=s.geld>=a.q.p,b=br(a.q.p,a.q.n,!o.n);spaet.push([!o.n?0:j===zeigP?0:a.q.p,x,y,b,()=>schild('p'+j,'px'+(ja?' ja':'')+(o.n?'':' neu'),preisS(o.n?P.auf:P.stand,a.q.p,ja,a.q.n),x,y,()=>frei?kaufOrt(j):dreh(),b)])}});
  // Auf der Kugel dreht sich das nächste Ziel von selbst nach vorn, sobald vorn nichts zu tun ist
  if(r>3){const ziel=kann[0]||zu;if(ziel&&ruhig>3.5&&gedreht!==r+'.'+ziel.j&&!EB.schirm(ziel.o.ort)[2]&&!L.some(a=>EB.schirm(a.o.ort)[2]&&s.geld>=a.q.p)){gedreht=r+'.'+ziel.j;EB.zeigAuf(ziel.o.ort[0])}}
  // am Hauptsitz: Halle und Wagen, immer das Billigere
  {const h=K.kostenZus(e,r,'h'),w=K.kostenZus(e,r,'w'),was=!h?'w':!w?'h':h<=w?'h':'w',p=was==='h'?h:w,[x,y,frei]=EB.schirm(EB.heimOrt(),1.9);if(p&&k.o[1].n&&(s.geld>=p||!kann.length&&!zu)){const ja=s.geld>=p;spaet.push([p,x,y,br(p,1,1),()=>schild('zus','px haupt'+(ja?' ja':''),preisS(was==='h'?P.halle:P.fahr[r],p,ja),x,y,()=>frei?kaufZus(was):EB.zeigAuf(EB.heimOrt()[0]),br(p,1,1))])}}
  // Erde: Baustelle und fertige Bauwerke; Mond: Rover und was er findet
  if(r===4){if(e.wahl){const[x,y,frei]=EB.schirm(EB.heimOrt(),1.9);platz(x,y,66,72);schild('wahl','wunsch fest',P.kran,x,y,()=>frei?bauwahl():EB.zeigAuf(EB.heimOrt()[0]),66)}
   for(const a of K.BAUTEN)if(e.bau&&e.bau.id===a.id){const[x,y,frei]=EB.schirm(a.ort,0);if(frei)schild('bw','ort bau',`<b>${a.kurz}</b><u style="--v:${(e.bau.n/e.bau.soll).toFixed(2)}"></u>`,x,y+12,null,a.kurz.length*8.4+6)}}
  if(r===3&&e.schiff){const p=K.kostenSchiff(e),q=EB.schiffOrt();if(p&&s.geld>=p&&!e.schiff.ziel&&q)spaet.push([p,q[0],q[1],br(p,1,1),()=>schild('ls','px haupt ja',preisS(P.luft,p,true),q[0],q[1],()=>K.schiffBesser(s,ev),br(p,1,1))])}
  if(r===MO&&e.rover){const R=e.rover;R.st.forEach((q,i)=>{const[x,y,frei]=EB.schirm(q.ort,.9);if(frei&&(platz(x,y,56,60)||q.art!=='k'))schild('s'+q.ort.join(),'wunsch klein'+(R.ziel?' matt':q.art==='k'?'':' fest'),P.mondS[q.art],x,y,()=>rover(q),58)});
   if(e.schild&&e.schild<K.LAMPEN){const[x,y,frei]=EB.schirm(EB.SCHILDORT,0);if(frei)schild('ms','ort bau',`<u style="--v:${e.schild/K.LAMPEN}"></u>`,x,y+6,null,60)}
   const p=K.kostenRover(e);if(p&&!R.ziel&&s.geld>=p){const[x,y,frei]=EB.schirm(R.ort,1.1);if(frei)spaet.push([p,x,y,br(p,1,1),()=>schild('rv','px haupt ja',preisS(P.rover,p,true),x,y,()=>K.roverBesser(s,ev),br(p,1,1))])}}
  if(K.hat(e,'plan')&&e.plan&&e.plan.t<=0){const o=EB.kreis.hainOrt,[x,y,frei]=EB.schirm(o,1.2);if(frei)platz(x,y,66,72),schild('hain','wunsch fest',P.reif,x,y,()=>ernte(),66)}
  if(r===4){const i=K.naechsterGegner(e);if(i>=0){const G=K.GEGNER[i],p=K.kostenGegner(e,i),[x,y,frei]=EB.schirm(G.ort,1.8),[ux,uy]=EB.schirm(G.ort,0);if(frei)schild('gn','ort fremd',`<b>${G.name}</b>`,ux,uy+12,null,130);if(s.geld>=p*.25)spaet.push([1,x,y,br(p,1,0),()=>schild('gp','px'+(s.geld>=p?' ja':''),preisS(P.hand,p,s.geld>=p),x,y,()=>frei?kaufGegner():EB.zeigAuf(G.ort[0]),br(p,1,0))])}}
  spaet.sort((a,b)=>a[0]-b[0]).forEach(a=>platz(a[1],a[2],a[3],46)&&a[4]());
  ruhig+=dt;const lied=e.ware==='klavier'&&e.best.find(b=>b.nr===e.reihe+1),z=da.k||lied&&da['b'+lied.j]||da.b0||welt.querySelector('.wunsch')||welt.querySelector('.px.ja');if(z&&z.da&&ruhig>(e.geliefert<2||!k.o[0].n?2.5:9)){const h=schild('hand','hand',U.HAND,z.x+30,z.y+26,null,20)}}
 for(const k in da)if(!da[k].da){da[k].remove();delete da[k]}
 leiste()}
const modusErde=()=>window.TEST?TEST.modus==='erde':true;
// ---------- Leiste unten: hinein, Sammlung, Ideen, hinaus ----------
let lh='',innen=0,innenT=0;
function leiste(){const L=$('leiste');if(!an||!e.r[0].o[0].ort){L.hidden=true;return}L.hidden=false;const besuch=!modusErde(),r=e.ring,v=K.vorn(e),letzte=r===v,fertig=K.fertig(e)&&letzte,reif=letzte&&K.reif(e),p=reif&&v<MO?K.kostenRaus(e):0,ja=p&&s.geld>=p,ide=K.hat(e,'ideen'),kann=ide&&[0,1,2].some(z=>K.preisIdee(e,z)<=e.ideen);if(ide)e.da.ideen=1;if(--innenT<0){innenT=30;const n=besuch||!r?0:K.drinnen(s);innen=n>=5||innen&&n>1?1:0}
 const h=[besuch,r,v,fertig,reif,ja,ide,e.ideen,e.korken.length,blatt?1:0,innen].join();
 if(h!==lh){lh=h;const kn=(id,cl,i,t)=>`<button id="${id}" class="lk ${cl}">${i}${t||''}</button>`;
  L.innerHTML=(besuch?'<span></span>':kn('rein',innen?'neu':'','<span class="g">'+(r?P.auf.replace('M12 20V6M5.500 12L12 5l6.500 7','M5 12h14'):U.DORF)+'</span>',innen?`<i class="n auf">${P.auf}</i>`:''))+(e.korken.length&&!besuch?kn('album','','<span class="g">'+kork(e.korken[e.korken.length-1])+'</span>'):'<span></span>')+(ide&&!besuch?kn('ideen',kann?'neu':'','<span class="g">'+P.birne+'</span>',e.ideen?`<i class="n">${e.ideen}</i>`:''):'<span></span>')+
   (fertig?kn('raus','weit ja','<span class="g">'+P.krone+'</span>','<b class="z2">Neue<br>Firma</b>'):!letzte||besuch?kn('raus','','<span class="g">'+(besuch||r+1<MO?P.erde:P.mond)+'</span>'):v<MO?kn('raus','weit'+(ja?' ja':''),'<span class="g">'+(v+1<MO?P.erde:P.mond)+'</span>',(reif?`<b>${geld(p)}</b>`:'')+'<u></u>'):'<span></span>');
  L.setAttribute('aria-label','Kreise');for(const[id,f]of[['rein',rein],['raus',raus],['ideen',ideen],['album',album]]){const b=$(id);if(b){b.setAttribute('aria-label',{rein:'Näher heran',raus:'Weiter hinaus',ideen:'Schwerpunkte',album:'Kronkorken'}[id]);b.onclick=()=>{ruhig=0;f()}}}}
 const u=L.querySelector('u');if(u)u.style.setProperty('--v',reif?Math.min(1,s.geld/p).toFixed(3):(K.anteil(e)*.999).toFixed(3))}
const rate=()=>{const q=$('rate');q.hidden=!an||!e.r[0].o[0].ort;if(q.hidden)return;const t='+'+geld(K.jetzt(e))+' je Sekunde'+(e.ernte>0?' ×2':'')+(e.stunde>0?`\nVolle Stunde, alles ein Viertel billiger`:e.fest>0?'\nEin Fest! Alle bestellen':e.fuhren>0?`\nDie nächsten ${e.fuhren===1?'Lieferung zahlt':e.fuhren+' Lieferungen zahlen'} dreifach`.replace('Die nächsten Lieferung','Die nächste Lieferung'):'');if(q.textContent!==t)q.textContent=t;q.classList.toggle('mehr',e.ernte>0||e.bonus>0)};

// ---------- Handgriffe ----------
const mitte=(o,h=1)=>EB.schirm(o,h),oo=j=>e.r[e.ring].o[j].ort;
function kaufOrt(j){const r=e.ring,q=K.paket(s,r,j);if(!q.p||s.geld<q.p){U.ton('nein',.5);zeigP=j;zeigT=3;return}for(let i=0;i<q.n;i++)K.ausbau(s,r,j,i===q.n-1?ev:(a,...b)=>a==='stufe'&&ev(a,...b));EB.puls(j)}
function kaufZus(was){if(!K.zusatz(s,e.ring,was,ev))U.ton('nein',.5)}
function kaufGegner(){if(!K.aufkauf(s,ev))U.ton('nein',.5)}
function liefere(j){K.liefern(s,j,ev)}
function ernte(){K.ernten(s,ev)}
function schicke(j){K.schick(s,j,ev)}
function luft(j){K.fliegHin(s,j,ev)}
function rover(q){const i=e.rover.st.indexOf(q);if(!K.fahrHin(s,i,ev))U.ton('nein',.35)}
function nimmKorken(){K.korken(s,ev)}
function wechsel(r,neu){leeren();lh='';const vor=e.ring;e.ring=r;e.best=[];e.fahrt=[];e.bz=neu?7:3;ruhig=0;const nachMond=(r===MO)!==(vor===MO);
 if(nachMond){sperre=99;blende(()=>{EB.baue(e,r);const z=EB.ziel(e,r);EB.setz({...z,d:z.d*(neu?2.6:1.5)});EB.fahr(z,neu?4.5:2.4,()=>sperre=0)});return}
 sperre=99;EB.baue(e,r,true);EB.fahr(EB.ziel(e,r),neu?4.6:2.2,()=>sperre=0);U.ton('land',neu?.6:.35)}
function rein(){if(sperre||blatt)return;if(e.ring===0){sperre=99;wolken(()=>{leeren();U.stadt(true);sperre=0;lh=''});return}wechsel(e.ring-1)}
function raus(){if(sperre||blatt)return;if(!modusErde()){sperre=99;wolken(()=>{U.stadt(false);sperre=0;lh='';const z=EB.ziel(e,0);EB.setz({...z,d:z.d*.3});EB.fahr(z,2)});return}
 if(e.ring<K.vorn(e))return wechsel(e.ring+1);if(K.fertig(e))return neueFirma();const vor=e.ring;if(!K.reif(e)||s.geld<K.kostenRaus(e)){U.ton('nein',.4);const u=$('raus');u&&u.animate([{transform:'none'},{transform:'translateX(-6px)'},{transform:'translateX(6px)'},{transform:'none'}],220);return}
 if(K.raus(s,()=>{})){K.orte(e,e.ring,orte,EB.see);const r=e.ring;e.ring=vor;U.ton('sieg',.8);funken(innerWidth/2,innerHeight*.45,26);wechsel(r,true);U.store()}}

// ---------- Ereignisse ----------
function ev(k,a,b,c){const O=(x,h)=>EB.schirm(x,h);
 if(k==='ausbau'){U.ton('stell',.7);U.klang(440*Math.pow(1.03,e.r[a].o[b].n%30),0,.05,.25,'triangle');staub(...O(oo(b),.4),5)}
 else if(k==='offen'){U.ton('hammer',.8);U.ton('platz',.7);const[x,y]=O(oo(b),.8);funken(x,y,14);U.store()}
 else if(k==='stufe'){U.ton('sieg',.5);const[x,y]=O(oo(b),.8);funken(x,y,16);if(K.hat(e,'ideen')||e.r.length>1)fliegIdee(x,y)}
 else if(k==='halle'||k==='wagen'){U.ton('hammer',.8);EB.puls(-1);staub(...O(EB.heimOrt(),.6),7)}
 else if(k==='los'){U.ton('anschub',b?.15:.6)}
 else if(k==='geliefert'){const[x,y]=O(oo(a),1);EB.puls(a);U.muenze(x,y,c?12:1);U.zahl(x,y-26,'+'+geld(b));U.ton('rein',c?.7:.2);U.naechsterTon();U.spaeter(()=>U.muenzTon(c?1:.4),.38);if(parent!==window&&U.PROBE<0)parent.postMessage({t:'spielkiste:sieg'},'*')}
 else if(k==='bestellung'){if(!K.kann.disponent(e))U.ton('plopp',.6)}
 else if(k==='reif')U.ton('plopp',.7)
 else if(k==='ernte'){U.ton('sieg',.6);const[x,y]=O(EB.kreis.hainOrt,.8);funken(x,y,22);for(let i=0;i<5;i++)U.klang([523,659,784,1047,1319][i],i*.08,.06,.3,'triangle')}
 else if(k==='korkda')U.ton('klirr',.35)
 else if(k==='korken')korkDa(a)
 else if(k==='gross')U.ton('horn',.25)
 else if(k==='grossda'){U.ton('kasse',.9);const x=innerWidth/2,y=innerHeight*.45;for(let i=0;i<3;i++)U.spaeter(()=>U.muenze(x+(i-1)*50,y,12),i*.12);U.zahl(x-40,y,'+'+geld(a));U.naechsterTon();U.muenzTon(1)}
 else if(k==='bonus')U.ton('sieg',.6)
 else if(k==='birne'){U.ton('sieg',.6);fliegIdee(innerWidth/2,innerHeight*.45)}
 else if(k==='bauwahl')U.ton('horn',.25)
 else if(k==='kiste'||k==='glitzer')U.ton('plopp',.35)
 else if(k==='kistelos')U.ton('anschub',.6)
 else if(k==='teil'){EB.pulsBau(a);U.ton('hammer',.6);const o=bauOrt(a),[x,y,f]=O(o,.8);if(f)funken(x,y,7)}
 else if(k==='bauteil'){U.ton('sieg',.6);const[x,y,f]=O(bauOrt(a),1);if(f){funken(x,y,18);U.zahl(x,y-20,'+'+geld(b))}}
 else if(k==='bauwerk'){U.ton('sieg',1);U.ton('land',.4);const B=K.BAUTEN.find(q=>q.id===a);EB.zeigAuf(B.ort[0]);U.spaeter(()=>{const[x,y]=O(B.ort,1);for(let i=0;i<4;i++)U.spaeter(()=>funken(x+(Math.random()-.5)*110,y-20-Math.random()*70,16),i*.22);ruf(`<img src="${EB.foto(a,K.steht(e,a)>1)}" alt="">`,B.name,B.t)},1);U.store()}
 else if(k==='schiff')U.ton('anschub',.35)
 else if(k==='gutwunsch')U.ton('plopp',.35)
 else if(k==='gutan'){U.ton('hammer',.45);const[x,y]=O(oo(a),1);funken(x,y,6)}
 else if(k==='gutda'){const[x,y]=O(oo(a),1);EB.puls(a);U.ton('kasse',.5);U.muenze(x,y,10);U.zahl(x,y-26,'+'+geld(b));funken(x,y,12);U.naechsterTon();U.spaeter(()=>U.muenzTon(.9),.38)}
 else if(k==='gutvoll'){U.ton('sieg',.9);const[x,y]=O(oo(b),1);funken(x,y,26);ruf(P.gut[a],K.GUETER[a],'Ab jetzt überall im Regal, 3 % mehr Einnahmen');lh='';U.store()}
 else if(k==='schiffneu'){U.ton('hammer',.8);const q=EB.schiffOrt();if(q)funken(q[0],q[1],16)}
 else if(k==='rover')U.ton('anschub',.5)
 else if(k==='kristall'){const[x,y]=O(b,.8);U.ton('klirr',.6);funken(x,y,9);U.muenze(x,y,8);U.zahl(x-20,y-24,'+'+geld(a));U.naechsterTon();U.spaeter(()=>U.muenzTon(.8),.38)}
 else if(k==='roverneu'){U.ton('hammer',.8);const[x,y]=O(e.rover.ort,.8);funken(x,y,14)}
 else if(k==='fund'){U.ton('muenze',1);U.ton('sieg',.7);const[x,y]=O(b,.8);funken(x,y,18);ruf(P.funde[a],FUND[a][0],'3 % mehr Einnahmen');lh='';U.store()}
 else if(k==='lampe'){const[x,y]=O(b,.8);U.ton('klirr',.5);funken(x,y,12);const q=document.createElement('i'),[u,v]=O(EB.SCHILDORT,3);q.className='idee';q.innerHTML=P.birne;fl.append(q);q.animate([{transform:`translate(${x-20}px,${y-20}px) scale(.4)`},{transform:`translate(${x-20}px,${y-60}px) scale(1.2)`,offset:.4},{transform:`translate(${u-20}px,${v-20}px) scale(.7)`}],{duration:1100,easing:'ease-in-out'}).onfinish=()=>q.remove();U.klang([392,440,494,523,587,659,698,784,880,1047][a-1],.9,.06,.6,'triangle')}
 else if(k==='schild'){U.spaeter(()=>{U.ton('sieg',1);const[x,y]=O(EB.SCHILDORT,3);for(let i=0;i<6;i++)U.spaeter(()=>funken(x+(Math.random()-.5)*160,y+(Math.random()-.5)*110,16),i*.2);[523,659,784,1047].forEach((f,i)=>U.klang(f,i*.1,.07,.7,'triangle'));ruf(P.ware[e.ware],'Dein Schild leuchtet','Man sieht es bis zur Erde. 15 % mehr Einnahmen')},1.2);U.store()}
 else if(k==='ton'){U.klang([523,659,784][b-1],0,.09,.5,'triangle');if(b===3)[523,659,784,1047].forEach((f,i)=>U.klang(f,.25+i*.02,.05,1.1,'triangle'))}
 else if(k==='besonders'){if(a==='schoko'){U.ton('horn',.3);funken(innerWidth/2,innerHeight*.4,30)}else if(a==='uhr')for(let i=0;i<4;i++)U.klang(392,i*.42,.07,1.2,'triangle');else U.ton('plopp',.5)}
 else if(k==='geschenk'){U.ton('sieg',.6);funken(innerWidth/2,innerHeight*.42,24);ruf(P.geschenk,a==='geld'?'+'+geld(b):a==='bonus'?'Eine Minute die Hälfte mehr':a==='reif'?'Die Ernte ist reif':'Zwei Lieferungen zahlen dreifach','')}
 else if(k==='gegner'){U.ton('krach',.4);U.ton('sieg',.8);const[x,y]=O(K.GEGNER[a].ort,1);funken(x,y,30);U.store()}}
// kleine goldene Funken auf dem Bildschirm
const fl=$('flug');
function funken(x,y,n){for(let i=0;i<n&&fl.childElementCount<70;i++){const q=document.createElement('i');q.className='fu';fl.append(q);const a=Math.random()*6.283,d=40+Math.random()*90;q.animate([{transform:`translate(${x}px,${y}px) scale(1.2)`,opacity:1},{transform:`translate(${x+Math.cos(a)*d}px,${y+Math.sin(a)*d*.8}px) scale(1) rotate(200deg)`,opacity:1,offset:.6},{transform:`translate(${x+Math.cos(a)*d*1.15}px,${y+Math.sin(a)*d+36}px) scale(.2) rotate(320deg)`,opacity:0}],{duration:700+Math.random()*500,easing:'cubic-bezier(.1,.7,.4,1)'}).onfinish=()=>q.remove()}}
function staub(x,y,n){funken(x,y,n)}
function fliegIdee(x,y){const z=$('ideen'),q=document.createElement('i');q.className='idee';q.innerHTML=P.birne;fl.append(q);const b=z?z.getBoundingClientRect():{left:innerWidth/2,top:innerHeight-60};q.animate([{transform:`translate(${x-20}px,${y-20}px) scale(.3)`},{transform:`translate(${x-20}px,${y-80}px) scale(1.3)`,offset:.35},{transform:`translate(${b.left+8}px,${b.top+8}px) scale(.8)`}],{duration:1000,easing:'ease-in-out'}).onfinish=()=>q.remove()}
function korkDa(i){U.ton('muenze',1);U.ton('sieg',.7);const voll=[0,1,2,3,4,5].every(q=>e.korken.includes((i/6|0)*6+q)),q=document.createElement('div');q.className='fund rund';q.innerHTML=kork(i);document.body.append(q);const X=innerWidth/2,Y=innerHeight*.42;funken(X,Y,voll?40:20);q.animate([{transform:`translate(${X}px,${Y}px) scale(.1) rotate(-200deg)`},{transform:`translate(${X}px,${Y}px) scale(1.1) rotate(8deg)`,offset:.25,easing:'ease-out'},{transform:`translate(${X}px,${Y}px) scale(1) rotate(0deg)`,offset:.72},{transform:`translate(${X*.75}px,${innerHeight-60}px) scale(.2)`}],{duration:2000}).onfinish=()=>q.remove();U.store();lh=''}

const bauOrt=id=>K.BAUTEN.find(q=>q.id===id).ort;
// Kurzer Ruf in der Bildmitte: Bild, Name, was es bringt
let rufe=[];function ruf(bild,name,t,neu=true){if(neu){rufe.push([bild,name,t]);if(rufe.length>1)return}const q=document.createElement('div');q.className='ruf';q.innerHTML=`<span class="b">${bild}</span><b>${name}</b>${t?`<span class="t">${t}</span>`:''}`;document.body.append(q);q.animate([{opacity:0,transform:'translate(-50%,-50%) scale(.5)'},{opacity:1,transform:'translate(-50%,-50%) scale(1.05)',offset:.1,easing:'ease-out'},{opacity:1,transform:'translate(-50%,-50%)',offset:.16},{opacity:1,transform:'translate(-50%,-50%)',offset:.88},{opacity:0,transform:'translate(-50%,-70%)'}],{duration:t.length>30?3600:2600}).onfinish=()=>{q.remove();rufe.shift();if(rufe.length)ruf(...rufe[0],false)}}

// ---------- Blenden ----------
function wolken(f){const w=$('wolken');w.className='an';setTimeout(()=>{f();w.className='';},window.HALT?0:850)}
function blende(f){const w=$('wolken');w.className='an nacht';U.ton('land',.5);setTimeout(()=>{f();w.className='nacht'},window.HALT?0:850)}

// ---------- Blätter ----------
function auf(html,o={}){zu(true);const b=blatt=document.createElement('div');b.className='blatt'+(o.k?' '+o.k:'');b.innerHTML=`<div class="bl">${o.fest?'':'<button class="rk zu" aria-label="Zu"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.200" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg></button>'}${html}</div>`;document.body.append(b);b.fest=o.fest;const z=b.querySelector('.zu');if(z)z.onclick=()=>zu();b.addEventListener('pointerdown',ev=>{if(ev.target===b&&!o.fest)zu()});lh='';return b}
function zu(still){if(!blatt)return;blatt.remove();blatt=null;ruhig=0;lh='';if(!still)U.ton('tipp',.6)}
const ZW=[{n:'Rezepte',b:()=>P.ware[e.ware],t:'10 % mehr Einnahmen',x:[[3,'Ernten wirken länger'],[6,'Ernten laufen von selbst']]},{n:'Spedition',b:()=>P.fahr[Math.min(4,K.vorn(e))],t:'12 % mehr je Bestellung',x:[[3,'Bestellungen fahren von selbst'],[6,'Eigene Fahrten zahlen die Hälfte mehr']]},{n:'Imperium',b:()=>P.krone,t:'Alles 2 % billiger, länger Geld in der Pause',x:[[3,'Mehr Geld in der Pause'],[6,'Konkurrenten kosten weniger']]}];
function ideen(){if(sperre)return;U.ton('tipp');const b=auf('<h2>Schwerpunkte</h2><p class="mz"></p><div class="zw"></div>',{k:'unten'}),mal=()=>{b.querySelector('.mz').innerHTML=`<span class="g">${P.birne}</span>${e.ideen}`;b.querySelector('.zw').innerHTML=ZW.map((z,i)=>{const n=e.zweig[i],p=K.preisIdee(e,i),x=z.x.find(x=>x[0]>n);return`<button data-i="${i}" class="z${e.ideen>=p?' ja':''}"><span class="g">${z.b()}</span><b>${z.n}</b><em>Stufe ${n}</em><span class="t">${z.t}</span>${x?`<span class="t ab">Stufe ${x[0]}: ${x[1]}</span>`:''}<span class="k"><span class="g">${P.birne}</span>${p}</span></button>`}).join('');b.querySelectorAll('.z').forEach(q=>q.onclick=()=>{if(K.idee(s,+q.dataset.i)){U.ton('sieg',.6);U.klang(784,.05,.06,.3,'triangle');const r=q.getBoundingClientRect();funken(r.left+r.width/2,r.top+30,12);mal();U.store()}else U.ton('nein',.4)})};mal()}
function bauwahl(){if(!e.wahl)return;U.ton('tipp');const b=auf(`<h2>Was bauen wir?</h2><div class="zw bauw">${e.wahl.map(id=>{const B=K.BAUTEN.find(q=>q.id===id);return`<button class="z ja" data-w="${id}"><img src="${EB.foto(id,K.steht(e,id)>0)}" alt=""><b>${B.name}</b><span class="t">${B.t}</span></button>`}).join('')}</div>`);b.querySelectorAll('.z').forEach(q=>q.onclick=()=>{zu(true);K.bauStart(e,q.dataset.w);U.ton('hammer',.8);EB.zeigAuf(bauOrt(q.dataset.w)[0]);U.store()})}
function album(){if(sperre)return;U.ton('tipp');auf(`<h2>Kronkorken</h2><p class="mz">${e.korken.length} von ${K.KORKEN}</p><div class="kk">${Array.from({length:K.KORKEN},(_,i)=>`<span>${kork(i,e.korken.includes(i))}</span>`).join('')}</div><p class="t">Jeder Korken bringt 2 % mehr, eine volle Reihe 10 % dazu.</p>${e.schiff||Object.keys(e.gueter).length?`<h2 class="zwei">Spezialitäten</h2><p class="mz">${K.GUETER.filter((_,g)=>K.gutVoll(e,g)).length} von ${K.GUETER.length}</p><div class="kk fu2 gu">${K.GUETER.map((n,g)=>`<span title="${n}"${K.gutVoll(e,g)?'':` class="fehlt"`}>${e.gueter[g]?P.gut[g]:''}${e.gueter[g]&&!K.gutVoll(e,g)?`<u style="--v:${e.gueter[g].toFixed(3)}"></u>`:''}</span>`).join('')}</div><p class="t">Jede fertige Spezialität bringt 3 % mehr.</p>`:''}${e.funde.length?`<h2 class="zwei">Vom Mond</h2><p class="mz">${e.funde.length} von ${K.FUNDE}</p><div class="kk fu2">${FUND.map((f,i)=>`<span${e.funde.includes(i)?` title="${f[0]}">${P.funde[i]}`:' class="fehlt">'}</span>`).join('')}</div><p class="t">Jeder Fund bringt 3 % mehr, eine volle Reihe 10 % dazu.</p>`:''}`)}
function frage(){const g=e.gross,G=K.GROSS[g.i];U.ton('tipp');const n=K.einkommen(e),T=1+.5*K.steht(e,'turm'),w=a=>a.sofort?`+${geld(n*a.sofort*T)}`:a.bonus?`${Math.round(a.bonus*T/60)} Minuten die Hälfte mehr`:a.fuhren?`${Math.round(a.fuhren*T)} Lieferungen zahlen dreifach`:a.birne?'Eine Glühbirne für deine Schwerpunkte':a.teile?(e.bau?`${a.teile} Teile für: ${K.BAUTEN.find(q=>q.id===e.bau.id).kurz}`:`+${geld(n*80)}`):`+${geld(n*a.spaeter*T)} in ${Math.round(a.zeit/60*2)/2===1.5?'anderthalb':Math.round(a.zeit/60)} Minuten`.replace('+','+'),b=auf(`<h2>${G.t}</h2><div class="wa">${[G.a,G.b].map((a,i)=>`<button data-i="${i}" class="wk"><b>${a.t}</b><span>${w(a)}</span></button>`).join('')}</div>`);b.querySelectorAll('.wk').forEach(q=>q.onclick=()=>{zu(true);K.waehle(s,+q.dataset.i,ev);U.ton('hammer',.5);U.store()})}
// Der Heimatort: eigener Standort (nur auf Wunsch, bleibt auf dem Gerät) oder ein Ort aus der Liste
function heimat(titel,vorschlag,fertig){const b=auf(`<h2>${titel}</h2><button class="kn" id="hier">Wo ich gerade bin</button><input id="suche" type="text" placeholder="Ort suchen" autocomplete="off" autocapitalize="words" spellcheck="false" enterkeyhint="search"><div class="li"></div><p class="t" id="hm">Dein Standort bleibt auf diesem Gerät.</p>`,{fest:true,k:'hoch'}),li=b.querySelector('.li');let weg=false;
 const nimm=a=>{if(weg)return;weg=true;zu(true);fertig([a[1],a[2],a[0]])},norm=t=>t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,''),zeig=L=>{li.innerHTML='';L.forEach(a=>{const q=document.createElement('button');q.className='lo';q.textContent=a[0];q.onclick=()=>nimm(a);li.append(q)})};
 zeig(vorschlag.map(n=>orte.find(a=>a[0]===n)).filter(Boolean));const su=b.querySelector('#suche');su.oninput=()=>{const t=norm(su.value.trim());if(t.length<2)return zeig(vorschlag.map(n=>orte.find(a=>a[0]===n)).filter(Boolean));const A=[];for(const a of orte){if(norm(a[0]).startsWith(t)){A.push(a);if(A.length>4)break}}zeig(A);if(!A.length)li.innerHTML='<p class="t">Keinen Ort gefunden. Nimm den nächsten größeren.</p>'};
 b.querySelector('#hier').onclick=()=>{const m=b.querySelector('#hm');m.textContent='Einen Moment …';const nein=()=>{m.textContent='Das hat nicht geklappt. Such deinen Ort bitte aus.'};if(!navigator.geolocation)return nein();navigator.geolocation.getCurrentPosition(p=>{const lo=Math.round(p.coords.longitude*100)/100,la=Math.round(p.coords.latitude*100)/100;nimm([K.naechster(lo,la,orte),lo,la])},nein,{timeout:12000,maximumAge:6e5})}}
const WN={limo:'Limo',eis:'Eis',schoko:'Schokolade',rad:'Fahrräder',spiel:'Spielzeug',uhr:'Uhren',klavier:'Klaviere',rakete:'Raketen'};
function neueFirma(){U.ton('sieg');const v=e.alt.length;const b=auf(`<h2>Die nächste Firma</h2><p class="t">${v?'Alle bisherigen Firmen gehören':'Die Limo gehört'} weiter dir. Alles bringt ab jetzt ${(1+(v+1)*1.5).toLocaleString('de-DE')}-mal so viel.</p><div class="zw reihe">${K.wahlWare(e).map(w=>`<button class="z ja" data-w="${w}"><span class="g">${P.ware[w]}</span><b>${WN[w]}</b><span class="t">${EIGEN[w]}</span></button>`).join('')}</div>`);
 b.querySelectorAll('.z').forEach(q=>q.onclick=()=>{const w=q.dataset.w;heimat('Wo geht es los?',['New York','Paris','Tokio','Rio de Janeiro'],h=>{sperre=99;blende(()=>{K.gruenden(s,w,h);K.orte(e,0,orte,EB.see);U.store();anfang();U.spaeter(()=>ruf(P.ware[w],WN[w],EIGEN[w]),4.5)})})})}
function anfang(){EB.lichter(orte.slice(0,1800));EB.baue(e,e.ring);const z=EB.ziel(e,e.ring);EB.setz(e.ring<4?{...z,d:z.d*.22}:{...z,d:z.d*1.6});sperre=99;an=true;EB.fahr(z,4,()=>sperre=0);lh=''}

// ---------- Ablauf ----------
const laden=()=>laed||(laed=fetch('../art/weltkonzern/staedte.txt?v=2').then(r=>r.text()).then(t=>{orte=K.lies(t)}).catch(()=>new Promise(j=>setTimeout(j,2500)).then(()=>{laed=null;return laden()})));
const daNach=async()=>{EB.laden();await laden();while(!EB.da)await new Promise(j=>setTimeout(j,60))};
function bereit(S){U=WKU;s=S;bilder();EB.groesse();e=s.erde||null;if(e)K.auf(e);if(e)daNach().then(()=>{if(!an&&!EB.kreis){EB.lichter(orte.slice(0,1800));EB.baue(e,e.ring);const z=EB.ziel(e,e.ring);EB.setz(z)}});else if(s.schritt>13||U.PROBE>=0)daNach()}
// Aus der Stadt: Heimatort wählen, dann durch die Wolken hinaus
async function hinaus(){$('wolken').className='an';await daNach();const los=h=>{e=s.erde=K.neu(h);K.orte(e,0,orte,EB.see);
  // Probestand: weiter vorn anfangen
  for(let q=1;q<=U.PROBE;q++){const k=e.r[q-1];k.o.forEach(o=>o.n=Math.round(K.KREIS[q-1].L*.7));k.h=k.w=Math.round(K.KREIS[q-1].z*.6);e.r.push(K.neuKreis(q));K.orte(e,q,orte,EB.see);e.ring=q;e.t=900;e.ideen+=9}
  if(location.hash==='#zwei'){Object.assign(e,{korken:Array.from({length:22},(_,i)=>i),zweig:[5,5,4],da:{ideen:1}});K.KREIS.forEach((k,q)=>{if(q<6&&e.r[q])e.r[q].o.forEach(o=>o.n=k.L)})}
  if(U.PROBE>=0)s.geld=K.einkommen(e)*60;else s.geld=Math.max(s.geld,3000);anfang();$('wolken').className='';U.store()};
 if(U.PROBE>=0)return los([11.57,48.13,'München']);heimat('Wo steht deine Stadt?',['München','Wien','Berlin','Zürich'],los)}
function los(){if(!s.erde)return hinaus();e=K.auf(s.erde);daNach().then(()=>{if(!EB.kreis)anfang();else{EB.setz(EB.ziel(e,e.ring));an=true;sperre=0}wieder()})}
// Wiederkommen: Was inzwischen verdient wurde, liegt bereit
function wieder(){if(!e||!an||!e.zuletzt||blatt)return;const n=K.weg(s,(Date.now()-e.zuletzt)/1000);e.zuletzt=Date.now();if(!n)return;const b=auf(`<span class="g gr">${U.MUE}${U.MUE}${U.MUE}${U.MUE}${U.MUE}</span><p class="t">Während du weg warst</p><h2>+${geld(n)}</h2><button class="kn">Einsammeln</button>`,{fest:true});b.querySelector('.kn').onclick=()=>{zu(true);s.geld+=n;e.life+=n;U.ton('kasse',1);const x=innerWidth/2,y=innerHeight*.5;for(let i=0;i<12;i++)U.spaeter(()=>{U.muenze(x+(Math.random()-.5)*180,y+(Math.random()-.5)*120,12);U.naechsterTon();U.muenzTon(.8)},i*.09);U.store()}}
let zt=0;
function rechne(dt){for(let r=dt;r>1e-4;r-=.1)K.takt(s,Math.min(.1,r),modusErde()&&!blatt?ev:()=>{});rate();leiste()}
function takt(dt){if(!an||!e||!EB.kreis){if(e&&EB.kreis){EB.takt(e,dt);EB.malen()}return}rechne(dt);EB.takt(e,dt);if(!window.HALTBILD)EB.malen();
 // ab und zu steigt an einem Ort sein Verdienst auf
 if((zt-=dt)<0&&!sperre&&!blatt){zt=1.5;const L=e.r[e.ring].o.map((o,j)=>j).filter(j=>e.r[e.ring].o[j].n&&!e.best.some(b=>b.j===j));if(L.length){const j=L[Math.random()*L.length|0],[x,y,f]=EB.schirm(oo(j),.6);if(f)U.zahl(x-20,y,'+'+geld(K.ortWert(e,e.ring,j)*K.mehr(e)*2))}}
 schilder(dt)}
function zurueck(){if(blatt&&!blatt.fest){zu();return true}return false}
function neuesFormat(){if(e&&EB.kreis&&!EB.faehrt)EB.setz(EB.ziel(e,e.ring))}
// Tippen und Drehen
let zg=null;const cv=$('cv');cv.addEventListener('pointerdown',ev=>{if(!an||sperre||blatt||!modusErde())return;zg={x:ev.clientX,x0:ev.clientX,y0:ev.clientY,weit:false}});
addEventListener('pointermove',ev=>{if(!zg)return;const d=ev.clientX-zg.x;if(Math.abs(ev.clientX-zg.x0)>12)zg.weit=true;if(zg.weit&&e.ring>3)EB.ziehen(d);zg.x=ev.clientX});
addEventListener('pointerup',ev=>{const z=zg;zg=null;if(!z||z.weit||!an||sperre||blatt)return;ruhig=0;let b=null,bd=52;const pr=(o,h,f)=>{const[x,y,frei]=EB.schirm(o,h),d=Math.hypot(x-z.x0,y-z.y0);if(frei&&d<bd){bd=d;b=f}};
 e.r[e.ring].o.forEach((o,j)=>pr(o.ort,.5,()=>{if(e.kork&&e.kork.r===e.ring&&e.kork.j===j)nimmKorken();else if(e.gross&&e.gross.warte==null&&e.gross.j===j)frage();else if(e.best.some(q=>q.j===j))liefere(j);else if(e.ring===3&&K.gutHier(e,j))luft(j);else if(e.kisten.includes(j))schicke(j);else kaufOrt(j)}));
 pr(EB.heimOrt(),.6,()=>{const h=K.kostenZus(e,e.ring,'h'),w=K.kostenZus(e,e.ring,'w');kaufZus(!h?'w':!w||h<=w?'h':'w')});if(e.plan)pr(EB.kreis.hainOrt,.5,()=>ernte());if(e.ring===4&&e.wahl)pr(EB.heimOrt(),1,()=>bauwahl());if(e.ring===MO&&e.rover)e.rover.st.forEach(q=>pr(q.ort,.5,()=>rover(q)));if(b)b()});
return{bereit,auf:hinaus,los,takt,rechne,wieder,zurueck,neuesFormat,get e(){return e},get sperre(){return sperre},get blatt(){return blatt},kaufOrt,kaufZus,raus,rein,ideen,album,frage,bauwahl,neueFirma,kork}})();
