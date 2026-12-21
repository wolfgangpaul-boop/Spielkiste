// Lebendiges Wasser für gemalte Bilder (WebGL 1).
// Das Bild bleibt gemalt; nur die Wasserflächen bewegen sich: Wellen verziehen das Bild leicht,
// dazu Lichtglitzern und sanfte Helligkeitswellen. Die Wasserfläche wird aus den Farben des Bildes
// erkannt (blau/türkis unterhalb des Horizonts) oder als eigene Maske übergeben.
// WasserGL(canvas) -> {ok, setImage(img,{sx,sy,sw,sh,horizon,mask}), draw(t,w,h,dpr,view), lose()}
(function(){
const VS=`attribute vec2 a;varying vec2 v;void main(){v=vec2(a.x*.5+.5,.5-a.y*.5);gl_Position=vec4(a,0.,1.);}`;
const FS=`precision mediump float;varying vec2 v;uniform sampler2D img,msk;uniform float t,asp,hor;uniform vec4 crop,src;
void main(){
 vec2 uv=crop.xy+v*crop.zw;                       // 0..1 im gezeigten Bildausschnitt
 if(uv.x<0.||uv.y<0.||uv.x>1.||uv.y>1.){gl_FragColor=vec4(.11,.16,.2,1.);return;}
 float m=texture2D(msk,uv).r;
 float dep=clamp((uv.y-hor)/(1.-hor),0.,1.);      // 0 = am Horizont, 1 = ganz vorn
 float f=mix(3.2,1.,dep);                          // in der Ferne feinere Wellen
 vec2 p=vec2(uv.x*asp,uv.y);
 float w1=sin(p.x*38.*f+p.y*9.+t*1.25);
 float w2=sin(-p.x*21.*f+p.y*47.*f-t*1.6);
 float w3=sin(p.y*150.*f+sin(p.x*17.+t*.4)*2.4+t*2.2);
 vec2 off=vec2(w1*.6+w2*.4,w3*.8+w1*.2)*.0022*mix(.35,1.,dep)*m;
 vec2 su=src.xy+(uv+off)*src.zw;
 vec3 c=texture2D(img,su).rgb;
 float lum=dot(c,vec3(.3,.59,.11));
 // Glitzern: kleine helle Funken, stärker wo das Wasser ohnehin hell ist (Sonnenspiegel)
 float s=sin(p.x*170.*f+w2*3.+t*2.7)*sin(p.y*430.*f+w1*2.-t*2.1);
 s=pow(max(0.,s),40.)*(.08+1.4*smoothstep(.62,.92,lum));
 c+=vec3(1.,.94,.78)*s*m*.75;
 c*=1.+(w3*.035+w1*.02)*m;
 gl_FragColor=vec4(c,1.);
}`;
function sh(gl,type,src){const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(s));return s}
function tex(gl,el){const tx=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tx);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);
 gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,el);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);return tx}
// Wasser aus den Farben erkennen: bläulich/türkis und unterhalb des Horizonts. Klein gerechnet und weich gezeichnet.
function autoMask(img,sx,sy,sw,sh,hor,all){const W=256,H=Math.round(256*sh/sw),c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d',{willReadFrequently:true});
 x.drawImage(img,sx,sy,sw,sh,0,0,W,H);const d=x.getImageData(0,0,W,H),p=d.data;
 for(let i=0;i<p.length;i+=4){const r=p[i],g=p[i+1],b=p[i+2],y=(i/4/W|0)/H;const wat=((all||(b>r+14&&b>g-30))&&y>hor)?255:0;p[i]=p[i+1]=p[i+2]=wat;p[i+3]=255}
 x.putImageData(d,0,0);const o=document.createElement('canvas');o.width=W;o.height=H;const ox=o.getContext('2d');ox.filter='blur(2px)';ox.drawImage(c,0,0);return o}
window.WasserGL=function(cv){let gl=null;try{gl=cv.getContext('webgl',{alpha:false,antialias:false,premultipliedAlpha:false,preserveDrawingBuffer:false})}catch(e){}
 if(!gl)return{ok:false};
 let pr,u={},tImg=null,tMsk=null,info=null;
 try{pr=gl.createProgram();gl.attachShader(pr,sh(gl,gl.VERTEX_SHADER,VS));gl.attachShader(pr,sh(gl,gl.FRAGMENT_SHADER,FS));gl.linkProgram(pr);gl.useProgram(pr)}catch(e){console.warn(e);return{ok:false}}
 const bf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,bf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);
 const la=gl.getAttribLocation(pr,'a');gl.enableVertexAttribArray(la);gl.vertexAttribPointer(la,2,gl.FLOAT,false,0,0);
 for(const n of ['img','msk','t','asp','hor','crop','src'])u[n]=gl.getUniformLocation(pr,n);
 return{ok:true,
  setImage(img,o){const sx=o.sx||0,sy=o.sy||0,sw=o.sw||img.naturalWidth,sh2=o.sh||img.naturalHeight,hor=o.horizon||0;
   info={sw,sh:sh2,hor,src:[sx/img.naturalWidth,sy/img.naturalHeight,sw/img.naturalWidth,sh2/img.naturalHeight]};
   gl.activeTexture(gl.TEXTURE0);tImg=tex(gl,img);gl.activeTexture(gl.TEXTURE1);tMsk=tex(gl,o.mask||autoMask(img,sx,sy,sw,sh2,hor,o.all));
   gl.uniform1i(u.img,0);gl.uniform1i(u.msk,1);gl.uniform1f(u.hor,hor);gl.uniform4fv(u.src,info.src)},
  // Ausschnitt wie "cover": Bild füllt die Fläche, unten bündig wenn bottom gesetzt
  view(w,h,ay){const k=Math.max(w/info.sw,h/info.sh),dw=info.sw*k,dh=info.sh*k,ox=(w-dw)/2,oy=(h-dh)*(ay==null?.5:ay===true?1:ay);return{k,ox,oy}},
  draw(t,w,h,dpr,ay){if(!info)return;const W=Math.round(w*dpr),H=Math.round(h*dpr);if(cv.width!==W||cv.height!==H){cv.width=W;cv.height=H}gl.viewport(0,0,W,H);
   const V=this.view(w,h,ay);gl.uniform4f(u.crop,-V.ox/(info.sw*V.k),-V.oy/(info.sh*V.k),w/(info.sw*V.k),h/(info.sh*V.k));
   gl.uniform1f(u.t,t);gl.uniform1f(u.asp,info.sw/info.sh);gl.drawArrays(gl.TRIANGLE_STRIP,0,4)},
  lose(){const e=gl.getExtension('WEBGL_lose_context');e&&e.loseContext()}}};
})();
