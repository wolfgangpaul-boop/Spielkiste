// Gleiche Eckpunkte zusammenlegen: Die Baukästen liefern jedes Dreieck mit drei eigenen Ecken, obwohl sich die meisten Ecken
// bei runden Körpern mehrere Dreiecke teilen. Mit Verzeichnis rechnet die Grafikkarte jede Ecke nur einmal, das Bild bleibt gleich.
// Reihenfolge und Zahl der Dreiecksecken bleiben erhalten, drawRange und Gruppen stimmen also weiter.
THREE.dicht=g=>{
 if(!g||g.index||!g.attributes.position)return g;const N=Object.keys(g.attributes),n=g.attributes.position.count;if(n<30)return g;
 let k=0;for(const a of N){const A=g.attributes[a];if(A.isInterleavedBufferAttribute||A.isInstancedBufferAttribute||A.count!==n)return g;k+=A.itemSize}
 // Auf ein feines Raster gerundet vergleichen, übernommen werden die echten Werte
 const Q=new Int32Array(n*k);let o=0;for(const a of N){const A=g.attributes[a],w=A.array,s=A.itemSize;let f=4096;if(a==='position'){let m=1e-6;for(let i=0;i<w.length;i++){const v=w[i]<0?-w[i]:w[i];if(v>m)m=v}f=524288/m}
  for(let i=0,q=o;i<n;i++,q+=k)for(let e=0;e<s;e++)Q[q+e]=Math.round(w[i*s+e]*f);o+=s}
 let gr=1024;while(gr<n*2)gr*=2;const T=new Int32Array(gr).fill(-1),I=new Uint32Array(n),W=new Uint32Array(n);let m=0;
 for(let i=0;i<n;i++){const a=i*k;let h=17;for(let e=0;e<k;e++)h=Math.imul(h^Q[a+e],0x9E3779B1),h^=h>>>15;h&=gr-1;
  for(;;){const j=T[h];if(j<0){T[h]=m;W[m]=i;I[i]=m++;break}const b=W[j]*k;let e=0;while(e<k&&Q[a+e]===Q[b+e])e++;if(e===k){I[i]=j;break}h=h+1&gr-1}}
 if(m>n*.8)return g;
 for(const a of N){const A=g.attributes[a],s=A.itemSize,w=new A.array.constructor(m*s);for(let i=0;i<m;i++)for(let e=0;e<s;e++)w[i*s+e]=A.array[W[i]*s+e];g.setAttribute(a,new THREE.BufferAttribute(w,s,A.normalized))}
 g.setIndex(new THREE.BufferAttribute(m<65536?new Uint16Array(I):I,1));return g};
