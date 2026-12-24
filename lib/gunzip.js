// Kleiner Entpacker für .gz, nur für Browser ohne DecompressionStream (Safari vor 16.4). Eigener Code nach RFC 1951/1952.
function gunzip(q){let p=10;const f=q[3];if(f&4)p+=2+q[p]+(q[p+1]<<8);if(f&8)while(q[p++]);if(f&16)while(q[p++]);if(f&2)p+=2;
const n=q.length,laenge=(q[n-4]|q[n-3]<<8|q[n-2]<<16|q[n-1]<<24)>>>0,a=new Uint8Array(laenge);let o=0,b=0,z=0;
const bits=k=>{while(z<k){b|=q[p++]<<z;z+=8}const v=b&(1<<k)-1;b>>>=k;z-=k;return v};
const baum=L=>{const c=new Uint16Array(16),s=new Uint16Array(L.length),of=new Uint16Array(16);for(const l of L)c[l]++;c[0]=0;for(let i=1;i<16;i++)of[i]=of[i-1]+c[i-1];for(let i=0;i<L.length;i++)if(L[i])s[of[L[i]]++]=i;return{c,s}};
const lies=t=>{let k=0,e=0,i=0;for(let l=1;l<16;l++){if(!z){b=q[p++];z=8}k|=b&1;b>>>=1;z--;const c=t.c[l];if(k-c<e)return t.s[i+k-e];i+=c;e=e+c<<1;k<<=1}throw new Error('gz')};
const LB=[3,4,5,6,7,8,9,10,11,13,15,17,19,23,27,31,35,43,51,59,67,83,99,115,131,163,195,227,258],LX=[0,0,0,0,0,0,0,0,1,1,1,1,2,2,2,2,3,3,3,3,4,4,4,4,5,5,5,5,0],DB=[1,2,3,4,5,7,9,13,17,25,33,49,65,97,129,193,257,385,513,769,1025,1537,2049,3073,4097,6145,8193,12289,16385,24577],DX=[0,0,0,0,1,1,2,2,3,3,4,4,5,5,6,6,7,7,8,8,9,9,10,10,11,11,12,12,13,13],R=[16,17,18,0,8,7,9,6,10,5,11,4,12,3,13,2,14,1,15];
for(let ende=0;!ende;){ende=bits(1);const art=bits(2);if(!art){b=z=0;const l=q[p]|q[p+1]<<8;p+=4;a.set(q.subarray(p,p+l),o);o+=l;p+=l;continue}
let lt,dt;if(art===1){const L=new Uint8Array(288);L.fill(8,0,144);L.fill(9,144,256);L.fill(7,256,280);L.fill(8,280);lt=baum(L);dt=baum(new Uint8Array(30).fill(5))}else{const h=bits(5)+257,d=bits(5)+1,c=bits(4)+4,C=new Uint8Array(19);for(let i=0;i<c;i++)C[R[i]]=bits(3);const ct=baum(C),L=new Uint8Array(h+d);for(let i=0;i<h+d;){const s=lies(ct);if(s<16)L[i++]=s;else{const v=s===16?L[i-1]:0;let r=s===16?3+bits(2):s===17?3+bits(3):11+bits(7);while(r--)L[i++]=v}}lt=baum(L.subarray(0,h));dt=baum(L.subarray(h))}
for(;;){const s=lies(lt);if(s<256)a[o++]=s;else if(s===256)break;else{let l=LB[s-257]+bits(LX[s-257]);const d=lies(dt),w=DB[d]+bits(DX[d]);while(l--){a[o]=a[o-w];o++}}}}
return a}
