/* Pamela LeJean project. Illustrative reconstruction from the orthographic
   and isometric views, in nominal inches. X points to the front, Y is up.
   A small local triangle renderer keeps the viewer usable without WebGL. */
(() => {
  'use strict';
  const host = document.querySelector('#cart-viewer');
  const canvas = host.querySelector('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const {sin, cos, PI, min, max, abs, hypot, round, floor, ceil} = Math;
  const tau = PI*2;
  const metal = 0xacb9ca, edge = 0xd7e1ec, bin = 0x8796a9, rim = 0x78869a;
  const dark = 0x29323d, tyre = 0x272b33, red = 0xd82d20, ivory = 0xf3efdf;
  const vertices = [], triangles = [];
  const identity = (x,y,z) => [x,y,z];
  let transform = identity;
  function vertex(x,y,z) {
    vertices.push(...transform(x,y,z));
    return vertices.length/3-1;
  }
  function face(c,a,b,d,e) {
    triangles.push([a,b,d,c]);
    if (e !== undefined) triangles.push([a,d,e,c]);
  }
  const axes = [[0,1,2],[1,2,0],[2,0,1]];
  // Cuboid with edge chamfers. The same local coordinate frame can be
  // shared by a group of parts, e.g. the adjustable foot supports.
  function box(c,x,y,z,w,h,d,bevel=0) {
    const origin=[x,y,z], half=[w/2,h/2,d/2];
    const b=min(bevel,...half.map(t=>t*.8));
    const ids=[];
    for(let axis=0;axis<(b?3:1);axis++) {
      const v=[];
      for(let k=0;k<8;k++) {
        v.push(vertex(...origin.map((t,i)=>t+((k>>i&1)?1:-1)*(half[i]-(axis===i?0:b)))));
      }
      ids.push(v);
    }
    for(const [i,j,k] of axes) {
      const a=1<<i, u=1<<j, v=1<<k, p=ids[b?i:0];
      for(const n of [0,a]) face(c,p[n],p[n|u],p[n|u|v],p[n|v]);
      if(b) {
        const q=ids[j];
        for(const n of [0,a,u,a|u]) face(c,p[n],p[n|v],q[n|v],q[n]);
      }
    }
    if(b) for(let k=0;k<8;k++) face(c,ids[0][k],ids[1][k],ids[2][k]);
  }
  function sub(a,b) { return a.map((x,i)=>x-b[i]); }
  function unit(a) {const d=hypot(...a);return a.map(x=>x/d);}
  function cross(a,b){return [a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];}
  // Lathe cross section [distance along axis, radius] around an arbitrary axis.
  function turn(c,origin,axis,section,count=32) {
    const normal=unit(axis), u=unit(cross(normal,abs(normal[0])>.8?[0,1,0]:[1,0,0])), v=cross(normal,u);
    const rings=section.map(([z,r])=>{
      const ring=[];
      for(let i=0;i<count;i++) {
        const t=tau*i/count;
        ring.push(vertex(...origin.map((p,j)=>p+normal[j]*z+r*(cos(t)*u[j]+sin(t)*v[j]))));
      }
      return ring;
    });
    for(let k=1;k<rings.length;k++) for(let i=0;i<count;i++){
      const a=rings[k-1], b=rings[k], j=(i+1)%count;
      face(c,a[i],a[j],b[j],b[i]);
    }
  }
  function rod(c,a,b,r,n=12) {
    const axis=sub(b,a), d=hypot(...axis);
    turn(c,a,axis,[[0,0],[0,r],[d,r],[d,0]],n);
  }
  // Thin triangular gussets.
  function web(c,points,offset) {
    const a=points.map(p=>vertex(...p)), b=points.map(p=>vertex(...sub(p,offset)));
    face(c,...a);face(c,...b);
    for(let i=0;i<3;i++) {const j=(i+1)%3;face(c,a[i],a[j],b[j],b[i]);}
  }
  function socket(x,z,y,h) {
    for(const s of [-1,1]){
      box(metal,x+s*.72,y,z,.14,h,1.58,.035);
      box(metal,x,y,z+s*.72,1.3,h,.14,.035);
    }
    box(dark,x,y-h*.20,z,1.31,.03,1.31);
  }
  // Upper and lower tube frames and lifting loops.
  for(const s of [-1,1]) {
    box(metal,0,.77,s*8.55,26,1.5,1.5,.09);
    box(metal,0,25.56,s*8.55,26,1.95,1.5,.085);
    box(bin,0,.77,s*7.53,23.2,1.38,.45,.06);
    box(metal,s*12.23,.77,0,1.5,1.5,15.6,.08);
    box(metal,s*12.23,25.56,0,1.5,1.95,15.6,.08);
    box(bin,s*12.23,21.42,0,1.5,1.9,15.6,.085);
    socket(5.12, s*10.09, .78,1.54);
    socket(13,s*10.10,24.53,5.8);
    for(const y of [23.1,24.55,26]){
      rod(dark,[13,y,s*10.84],[13,y,s*10.92],.16);
    }
    for(const t of [-1,1]){
      const x=s*12.23, z=t*8.55;
      box(metal,x,13.05,z,1.49,23.1,1.49,.09);
      for(const y of [1,25.51]) rod(rim,[x,y,t*9.27],[x,y,t*9.38],.19,6);
      const loop=[[8.65,24.63],[8.65,23.35],[8.81,22.82],[9.18,22.46],[9.7,22.28],[11.55,22.28]];
      for(let i=1;i<loop.length;i++) rod(edge,[s*loop[i-1][0],loop[i-1][1],z],[s*loop[i][0],loop[i][1],z],.23);
    }
  }
  box(metal,0,21.42,0,25.8,1.89,1.8,.09);
  box(bin,0,22.7,0,5.6,3.69,4,.12);
  box(dark,0,26.62,0,25.98,.15,18.54,.05);
  box(0xd7b478,0,27.08,0,26,.84,18.6,.11);
  for(const y of [26.82,27.19])box(0xba8e50,0,y,0,26.01,.045,18.61);
  // Rear wheels with grooved tyres, cast rims, spokes and axle fasteners.
  for(const s of [-1,1]){
    const x=-14.02,y=3.94,z=s*10.27;
    const hub=[x,y,z], axle=[0,0,s];
    box(rim,-13.63,3.68,s*8.51,1.6,3.06,1.23,.12);
    rod(dark,[x,y,s*7.6],[x,y,s*11.28],.53);
    turn(tyre,hub,axle,[[-.69,3.43],[-.69,3.65],[-.58,3.87],[-.47,3.94],[-.32,3.94],[-.29,3.83],[-.22,3.94],[-.04,3.94],[0,3.83],[.04,3.94],[.22,3.94],[.29,3.83],[.32,3.94],[.47,3.94],[.58,3.87],[.69,3.65],[.69,3.43]],48);
    turn(rim,hub,axle,[[-.65,3.5],[.65,3.5],[.74,3.35],[.74,2.41],[.64,2.24],[-.64,2.24],[-.74,2.41],[-.74,3.35],[-.65,3.5]],48);
    turn(metal,hub,axle,[[-.76,.53],[-.76,.88],[-.61,1.05],[.61,1.05],[.76,.88],[.76,.53]],24);
    for(let i=0;i<12;i++){
      const t=tau*i/12;
      transform=(a,b,d)=>[x+cos(t)*a-sin(t)*b,y+sin(t)*a+cos(t)*b,z+d];
      box(metal,1.62,0,0,1.42,.22,.94,.065);
    }
    transform=identity;
    rod(edge,[x,y,s*11.17],[x,y,s*11.45],.43,6);
    // Small transport wheels on the rear upper rail.
    const caster=[-16.1,24.8,s*4.54];
    turn(tyre,caster,axle,[[-.67,.48],[-.67,1.7],[-.58,1.89],[-.4,2],[.4,2],[.58,1.89],[.67,1.7],[.67,.48]],36);
    for(const t of [-1,1]){
      const f=s*4.54+t*.76;
      web(rim,[[-13.1,25.31,f],[-13.1,22.24,f],[-16.55,25.05,f]],[0,0,.18]);
    }
    box(metal,-13.13,23.96,s*4.54,.42,3.8,2.1,.06);
    rod(bin,[-16.1,24.8,s*4.54-1.12],[-16.1,24.8,s*4.54+1.12],.47);
  }
  // Divided equipment bin, hinged cover and rails.
  box(dark,0,.42,0,23.28,.48,15.4,.04);
  box(bin,-6.77,1.62,0,9.5,.2,15.55);
  for(const s of [-1,1]){
    box(bin,-6.78,5.95,s*7.73,9.56,8.74,.14,.03);
    box(bin,-6.78+s*4.72,5.95,0,.15,8.74,15.48,.03);
    box(edge,-2.1,10.45,s*3.86,.5,.42,1.32,.065);
  }
  box(rim,-6.78,5.95,0,9.5,8.65,.16);
  box(bin,-2.05,15.21,0,.43,9.74,15.53,.04);
  box(0xab9977,-2.96,15.07,-3.86,1.76,8.38,6.77,.08);
  box(edge,-11.72,10.1,0,.41,1.1,1.32,.06);
  // Perforated height post and a pair of tilted red and white supports.
  box(metal,0,11.03,0,1.51,19.07,1.51,.07);
  box(rim,0,10.66,0,1.83,5.78,1.87,.07);
  for(let i=0;i<10;i++)rod(dark,[0,2.93+1.48*i,-.96],[0,2.93+1.48*i,.96],.137);
  rod(edge,[0,10.31,-1.43],[0,10.31,1.43],.23,8);
  box(rim,1.22,10.65,0,1.05,1.12,10.3,.06);
  for(const s of [-1,1]){
    const a=-PI/6;
    transform=(x,y,z)=>[5.58+cos(a)*x-sin(a)*y,8.65+sin(a)*x+cos(a)*y,s*2.78+z];
    box(metal,0,-.48,0,8.96,.74,5.1,.075);
    for(const t of [-1,1]){
      box(edge,0,.16,t*2.47,9.32,.77,.19,.05);
      rod(rim,[-2.25,0,t*2.46],[2.05,1.11,t*2.46],.16);
    }
    const outline=[];
    for(let i=0;i<=10;i++){
      const t=-PI/2+i*PI/10;
      outline.push([2.56+1.55*cos(t),2.05*sin(t)]);
    }
    const perimeter=outline.concat(outline.map(([x,z])=>[-x,-z]));
    function padSurface(c,y,top,k) {
      const pa=perimeter.map(([x,z])=>vertex(x*k,y,z*k)), pb=perimeter.map(([x,z])=>vertex(x*k,top,z*k));
      const mid=vertex(0,top,0);
      for(let i=0;i<pa.length;i++) {
        const j=(i+1)%pa.length;
        face(c,pa[i],pa[j],pb[j],pb[i]);face(c,mid,pb[i],pb[j]);
      }
    }
    padSurface(dark,-.11,.23,1);padSurface(red,.23,.62,.985);
    box(ivory,-.3,.83,0,3.92,.45,3.9,.21);
    for(const t of [-1,1])for(const u of [-1,1])rod(rim,[-.3+t*1.04,1.04,u],[ -.3+t*1.04,1.12,u],.22);
    for(const k of [-2.26,2.03]){
      box(ivory,k,1.12,0,1.11,.28,4.82,.07);
      for(const t of [-1,1])box(ivory,k,.68,t*2.32,1.11,1.01,.23,.055);
      box(rim,k,1.31,0,.88,.22,1.24,.045);
      box(edge,k,1.42,0,.6,.1,.94,.02);
    }
  }
  transform=identity;
  // Fixed mounts and removable pads. The drawing gives a 12 x 12 plate,
  // 0.20 plate/rib thickness and a 9 inch longitudinal gusset.
  for(const s of [-1,1]){
    box(metal,s*12.97,2.26,0,2.35,1.46,1.42,.06);
    rod(dark,[s*12.82,2.27,-.76],[s*12.82,2.27,.76],.135);
  }
  const fixedCount = triangles.length;
  for(const s of [-1,1]){
    transform=(x,y,z)=>[x*s,y,z];
    box(metal,19,.10,0,12,.2,12,.045);
    box(metal,13.68,.9,0,1.48,1.42,1.49,.055);
    for(const t of [-1,1]){
      box(edge,13.12,2.29,t*.79,2.9,1.65,.14,.03);
      web(metal,[[13.79,.2,.75*t],[13.79,1.46,.75*t],[13.79,.2,4.76*t]],[.2,0,0]);
    }
    rod(edge,[12.82,2.27,-1.04],[12.82,2.27,1.04],.14,12);
    box(edge,13.12,3.06,0,2.9,.14,1.58,.035);
    box(dark,14.22,2.26,0,.1,1.41,1.45);
    web(metal,[[14.42,.2,.10],[14.42,1.49,.10],[23.42,.2,.10]],[0,0,.2]);
  }
  const points=new Float32Array(vertices.length);
  const presets={iso:[.75,.435],side:[0,0],top:[0,PI/2]};
  const viewButtons=host.querySelectorAll('[data-view]');
  const padButton=host.querySelector('.pads');
  let [az,el]=presets.iso, zoom=1, pads=true, frame=0, fineTimer;
  let W,H,depth,pixels,rgba;
  const limit=(x,a,b)=>min(b,max(a,x));

  // Orthographic projection with a per-pixel depth buffer. Frames are drawn
  // only on interaction or resize, with supersampling once motion settles.
  function render(fine) {
    const w=canvas.clientWidth,h=canvas.clientHeight;
    if (!w || !h) return;
    const density=min(fine?max(2.8,devicePixelRatio):1.1, Math.sqrt((fine?2300000:375000)/(w*h)));
    const width=round(w*density),height=round(h*density);
    if(W!==width || H!==height) {
      W=canvas.width=width; H=canvas.height=height;
      depth=new Float32Array(W*H);
      pixels=ctx.createImageData(W,H);
      rgba=new Uint32Array(pixels.data.buffer);
    }
    rgba.fill(0);depth.fill(-1e5);
    const cs=cos(az),sn=sin(az),u=cos(el),v=sin(el);
    let left=Infinity, right=-Infinity, top=Infinity, bottom=-Infinity;
    for(let i=0;i<vertices.length;i+=3){
      const a=vertices[i], b=vertices[i+1], c=vertices[i+2];
      const d=sn*a+cs*c, X=cs*a-sn*c, Y=d*v-b*u;
      points[i]=X;points[i+1]=Y;points[i+2]=d*u+b*v;
      left=min(left,X);right=max(right,X);top=min(top,Y);bottom=max(bottom,Y);
    }
    const scale=.94*min(W/(right-left),H/(bottom-top))*zoom;
    const ox=(W-(left+right)*scale)*.5, oy=(H-(top+bottom)*scale)*.5;
    for(let i=0;i<points.length;i+=3){
      points[i]=ox+points[i]*scale;points[i+1]=oy+points[i+1]*scale;
      points[i+2]*=scale;
    }
    const count=pads?triangles.length:fixedCount;
    for(let t=0;t<count;t++){
      const tri=triangles[t],i=3*tri[0],j=3*tri[1],k=3*tri[2],c=tri[3];
      const x=points[i], y=points[i+1], z=points[i+2];
      const ax=points[j]-x, ay=points[j+1]-y, azz=points[j+2]-z;
      const bx=points[k]-x, by=points[k+1]-y, bz=points[k+2]-z;
      const det=ax*by-bx*ay;
      if(abs(det)<.001) continue;
      const x0=max(0,ceil(x+min(0,ax,bx))), x1=min(W-1,floor(x+max(0,ax,bx)));
      const y0=max(0,ceil(y+min(0,ay,by))), y1=min(H-1,floor(y+max(0,ay,by)));
      if(x1<x0 || y1<y0) continue;
      const du=by/det,dv=-ay/det,eu=-bx/det,ev=ax/det;
      const dzx=du*azz+dv*bz, dzy=eu*azz+ev*bz;
      const nz=1/Math.sqrt(1+dzx*dzx+dzy*dzy), nx=-nz*dzx,ny=nz*dzy;
      const key=max(0,-.53*nx+.76*ny+.38*nz);
      const fill=max(0,.82*nx+.41*ny+.4*nz);
      const light=.58+.47*key+.24*fill+.085*ny;
      const highlight=44*Math.pow(max(0,-.37*nx+.6*ny+.71*nz),15)
                      +33*Math.pow(max(0,.94*nx+.22*ny+.26*nz),10);
      const r=min(255,(c>>16)*light+highlight),g=min(255,(c>>8&255)*light+highlight),b=min(255,(c&255)*light+highlight);
      const value=0xff000000|(b<<16)|(g<<8)|r;
      // Map grain in board coordinates so it stays fixed as the view rotates.
      const wood=c===0xd7b478 && vertices[i+1]>27.49 && vertices[j+1]>27.49 && vertices[k+1]>27.49;
      for(let sy=y0;sy<=y1;sy++){
        let a=(x0-x)*du+(sy-y)*eu,beta=(x0-x)*dv+(sy-y)*ev;
        let zz=z+a*azz+beta*bz, p=sy*W+x0;
        for(let sx=x0;sx<=x1;sx++,p++,a+=du,beta+=dv,zz+=dzx){
          if(a>=-1e-6 && beta>=-1e-6 && a+beta<=1.000001 && zz>depth[p]){
            depth[p]=zz;
            if(wood) {
              const line=vertices[i+2]+a*(vertices[j+2]-vertices[i+2])+beta*(vertices[k+2]-vertices[i+2]);
              const along=vertices[i]+a*(vertices[j]-vertices[i])+beta*(vertices[k]-vertices[i]);
              const dn=line*14+.22*sin(along*.65+line*.4)+.45*sin(line*4);
              const tone=min(255-floor(r),round(4*sin(dn)+2*cos(2.41*dn)+3*sin(5.22*line)));
              rgba[p]=value+tone*65793;
            } else rgba[p]=value;
          }
        }
      }
    }
    // Short-range occlusion and contact lines preserve the legibility of joints.
    const radius=max(2,round(scale*.32)), off=radius*W;
    for(let p=W+1;p<depth.length-W-1;p++){
      const z=depth[p];
      if(z<-1e4) continue;
      const step=max(abs(depth[p-1]-z),abs(depth[p+1]-z),abs(depth[p-W]-z),abs(depth[p+W]-z));
      let shade=step>scale*.34?.68:1;
      if (fine){
        const near=z+radius*.65;
        shade-=.062*((depth[p-radius]>near)+(depth[p+radius]>near)+(depth[p-off]>near)+(depth[p+off]>near));
        shade-=.031*((depth[p-radius-off]>near)+(depth[p+radius-off]>near)+(depth[p-radius+off]>near)+(depth[p+radius+off]>near));
      }
      if(shade<1){
        const pix=rgba[p];
        rgba[p]=0xff000000|((pix>>16&255)*shade<<16)|((pix>>8&255)*shade<<8)|((pix&255)*shade);
      }
    }
    ctx.putImageData(pixels,0,0);
    if(v>.015){
      ctx.save();
      ctx.globalCompositeOperation='destination-over';
      ctx.setTransform(cs*scale,sn*v*scale,-sn*scale,cs*v*scale,ox,oy);
      function shadow(x,z,a,b,opacity){
        ctx.save();ctx.translate(x,z);ctx.scale(a,b);
        const grad=ctx.createRadialGradient(0,0,0,0,0,1);
        grad.addColorStop(0,'rgba(0,0,0,'+opacity+')');grad.addColorStop(1,'rgba(0,0,0,0)');
        ctx.fillStyle=grad;ctx.fillRect(-1,-1,2,2);ctx.restore();
      }
      shadow(0,0,25,16,.85);
      for(const s of [-1,1]){
        if(pads) shadow(19*s,0,10,9,.85);
        shadow(-14,10.3*s,5,2,.94);
      }
      ctx.restore();
    }
  }
  function refresh() {
    if(!frame) frame=requestAnimationFrame(()=>{frame=0;render(false);});
    clearTimeout(fineTimer);
    fineTimer=setTimeout(()=>render(true),140);
  }
  function indicator(name) {
    viewButtons.forEach(btn=>btn.setAttribute('aria-pressed',String(btn.dataset.view===name)));
  }
  function preset(name) {
    [az,el]=presets[name];zoom=1;indicator(name);refresh();
  }
  function rotate(dx,dy) {
    az+=dx;
    el=limit(el+dy,-PI/2,PI/2);
    indicator('');refresh();
  }
  function setZoom(factor) {
    zoom=limit(zoom*factor,.72,2.6);refresh();
  }
  function fitPads(on) {
    pads=on;
    padButton.textContent=on?'Remove pads':'Fit pads';
    canvas.setAttribute('aria-label','3D cart '+(on?'with front and rear stabilizers fitted':'with both stabilizers removed'));
    refresh();
  }
  viewButtons.forEach(btn=>btn.addEventListener('click',()=>preset(btn.dataset.view)));
  padButton.addEventListener('click',()=>fitPads(!pads));
  host.querySelector('[data-action=out]').addEventListener('click',()=>setZoom(1/1.2));
  host.querySelector('[data-action=in]').addEventListener('click',()=>setZoom(1.2));
  function reset(){fitPads(true);preset('iso');}
  host.querySelector('[data-action=reset]').addEventListener('click',reset);
  const touches=new Map();
  function distance(){
    const [a,b]=touches.values();
    return hypot(b.x-a.x,b.y-a.y);
  }
  canvas.addEventListener('pointerdown',e=>{
    if(e.button!==0 || touches.size>=2) return;
    touches.set(e.pointerId,{x:e.clientX,y:e.clientY});
    canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener('pointermove',e=>{
    const prev=touches.get(e.pointerId);
    if(!prev) return;
    const span=touches.size>1?distance():0;
    touches.set(e.pointerId,{x:e.clientX,y:e.clientY});
    if(span>0) setZoom(distance()/span);
    else {
      const speed=4.7/min(canvas.clientWidth,600);
      rotate((prev.x-e.clientX)*speed,(e.clientY-prev.y)*speed);
    }
  });
  for(const event of ['pointerup','pointercancel','lostpointercapture']){
    canvas.addEventListener(event,e=>touches.delete(e.pointerId));
  }
  canvas.addEventListener('keydown',e=>{
    const step=PI/18;
    switch(e.key) {
      case 'ArrowLeft':rotate(step,0);break;
      case 'ArrowRight':rotate(-step,0);break;
      case 'ArrowUp':rotate(0,step);break;
      case 'ArrowDown':rotate(0,-step);break;
      case '+':case '=':setZoom(1.2);break;
      case '-':setZoom(1/1.2);break;
      case 'Home':case '0':reset();break;
      default:return;
    }
    e.preventDefault();
  });
  host.hidden=false;
  if (window.ResizeObserver) new ResizeObserver(refresh).observe(canvas);
  else window.addEventListener('resize',refresh);
  refresh();
})();
