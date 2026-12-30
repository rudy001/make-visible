/* Between Two Shores · 同一组点，两个平视方向。No libraries, no network. */
'use strict';
const Lanterns = (() => {
  const count=4096, distance=2.9, span=.594, rows=238, columns=386;
  const random = seed => () => {
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    return seed/4294967296;
  };
  // Rasterize the glyph on this device. Transform its pixel rows into planes
  // passing through BOTH camera centres. Each row is a compatible set of rays.
  function read(char,side) {
    const c=document.createElement('canvas'), n=c.width=c.height=540;
    const p=c.getContext('2d',{willReadFrequently:true});
    p.font='430px KaiTi,"STKaiti","Kaiti SC","LXGW WenKai Mono TC","Songti SC",SimSun,serif';
    p.textBaseline='middle'; p.textAlign='center'; p.fillStyle='#fff';
    p.lineWidth=5.8;p.lineJoin='round';
    p.strokeText(char,n/2,n/2); p.fillText(char,n/2,n/2);
    const rgba=p.getImageData(0,0,n,n).data;
    let x0=n,x1=0,y0=n,y1=0;
    for(let i=3;i<rgba.length;i+=4) if(rgba[i]>108) {
      const x=(i>>2)%n,y=Math.floor((i>>2)/n);
      x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y);
    }
    if(x0>=x1||y0>=y1) throw Error('empty');
    const width=x1-x0+1,height=y1-y0+1, k=span/Math.max(height,width);
    const points=[];
    let min=1,max=-1;
    for(let y=y0;y<=y1;y++) for(let x=x0;x<=x1;x++) {
      if(rgba[(y*n+x)*4+3]<112) continue;
      const u=(x-.5*(x0+x1))*k;
      const r=(.5*(y0+y1)-y)*k/(1+side*u/distance);
      min=Math.min(min,r);max=Math.max(max,r);
      points.push([u,r]);
    }
    const lines=Array.from({length:rows},()=>new Set());
    for(const [u,r] of points) {
      const j=Math.round((r-min)/(max-min)*(rows-1));
      lines[j].add(Math.round((u/span+.5)*(columns-1)));
    }
    const bins=lines.map(line=>Array.from(line).sort((a,b)=>a-b));
    return {bins,min,max};
  }

  function pair(left,right) {
    const a=read(left,-1),b=read(right,1);
    const rnd=random(63791), data=new Float32Array(count*4);
    const shared=a.bins.map((v,j)=>Math.sqrt(v.length*b.bins[j].length));
    const total=shared.reduce((x,y)=>x+y,0);
    if(total<rows)throw Error('sparse');
    const height=Math.min(span, .5*(a.max-a.min+b.max-b.min));
    const mid=.25*(a.min+a.max+b.min+b.max);
    const full=span/(columns-1);
    let acc=0,written=0;
    for(let j=0;j<rows;j++){
      acc+=shared[j];
      const next=Math.round(count*acc/total);
      const n=next-written;
      if(!n)continue;
      // Stratify each view separately and shuffle the correspondences, keeping
      // the lights interleaved in depth rather than on a single thin ribbon.
      const samples=line=>Array.from({length:n},(_,k)=>{
        const pixel=line[Math.floor((k+rnd())/n*line.length)];
        return (pixel+.86*(rnd()-.5))*full-span/2;
      });
      const front=samples(a.bins[j]),side=samples(b.bins[j]);
      for(let i=n-1;i>0;i--){
        const q=Math.floor(rnd()*(i+1));
        [side[q],side[i]]=[side[i],side[q]];
      }
      for(let i=0;i<n;i++){
        const u=front[i],v=side[i],d=distance;
        // Projection from (0,0,d) gives u=x/(1-z/d), from (d,0,0)
        // gives v=-z/(1-x/d). Solve the two equations, then use the row plane.
        const den=1+u*v/(d*d);
        const x=u*(1+v/d)/den, z=-v*(1-u/d)/den;
        const r=mid+height*((j+rnd()-.5)/(rows-1)-.5);
        const y=r*(1-(x+z)/d);
        data.set([x,y,z,rnd()],4*written++);
      }
    }
    return data;
  }
  return {pair,count,distance,random};
})();

