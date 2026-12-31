// A pair of parametric surfaces frames the portrait. Render at rest, then move
// the two planes independently on pointer input without running an idle loop.
(() => {
  const panel = document.querySelector('.profileIntro');
  if (!panel) return;
  const art = panel.querySelector('.profileArt');
  const layers = art?.querySelectorAll('canvas');
  if (layers?.length !== 2) return;
  const wide = matchMedia('(min-width: 761px)');
  const movement = matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');
  const tau = 2 * Math.PI;
  const smooth = t => t*t*(3-2*t);
  const ramp = t => smooth(Math.max(0,Math.min(1,t)));
  const bell = t => Math.exp(-t*t);
  const lerp = (a,b,k) => a+(b-a)*k;

  function profile(x, z, front, phone) {
    if (front) {
      const base = phone ? .882 : .942;
      return base + .085*Math.sin(tau*(1.32*x+.37+.11*z))
        - .155*bell((x-.98+.16*z)/.19) + .13*z
        + .04*Math.cos(tau*(1.1*x-.68*z));
    }
    const ridge = .30 + .125*z;
    const crest = .84 + .20*z;
    const surface = .75 + .23*z - (.385+.08*z)*bell((x-ridge)/(.168+.07*z))
      - (.57-.055*z)*bell((x-crest)/(.192+.078*z))
      + .064*Math.sin(tau*(1.72*x+.4*z));
    if (!phone) return surface + .07*bell((x-.1)/.25);
    return .12 + surface*.85 - .22*bell(x/.3);
  }

  function draw(canvas, front) {
    const phone = !wide.matches;
    const width = canvas.offsetWidth, height = canvas.offsetHeight;
    if (!width || !height) return;
    const pixelRatio = Math.min(2.5,Math.max(1.5,devicePixelRatio||1));
    canvas.width = Math.round(width*pixelRatio);
    canvas.height = Math.round(height*pixelRatio);
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.scale(pixelRatio,pixelRatio);
    const pigment = ctx.createLinearGradient(0,0,width,0);
    pigment.addColorStop(0,phone?'#6aabff':'#405ce6');
    pigment.addColorStop(.28,'#558dff');
    pigment.addColorStop(.51,'#59d4ff');
    pigment.addColorStop(.74,'#89ffec');
    pigment.addColorStop(1,'#22e8c5');
    ctx.fillStyle=ctx.strokeStyle=pigment;
    ctx.globalCompositeOperation='lighter';
    const sweep = (z,opacity,weight) => {
      ctx.beginPath();
      for (let i=0;i<=180;i++) {
        const x = i/180;
        const y = profile(x,z,front,phone);
        if (!i) ctx.moveTo(0,y*height);
        else ctx.lineTo(x*width,y*height);
      }
      ctx.globalAlpha=opacity;
      ctx.lineWidth=weight;
      ctx.stroke();
    };
    // The close, narrow bands form contour lines. The distant bands resolve
    // into discrete points, so the field stays legible at phone resolution.
    const bands=front?9:16;
    for (let i=0;i<bands;i++) {
      const z=i/(bands-1);
      sweep(z, (front ? .105 : .18)*(1-.73*z),.76);
    }
    sweep(.01,front ? .27 : .42,1);
    sweep(.01,.034,8);
    const rows=front?24:phone?38:58;
    const samples=Math.round(width/(phone?4.25:4.85));
    for (let j=0;j<rows;j++) {
      const z=Math.pow(j/(rows-1),1.22);
      for (let i=0;i<samples;i++) {
        const x=i/(samples-1);
        const y=profile(x,z,front,phone);
        if (y>1.01) continue;
        const light=.5+.5*Math.cos(tau*(x*1.7-z*.8+.1));
        const size=(phone ? .82 : 1)*(.68+.85*light+.48*z);
        ctx.globalAlpha=(front ? .46 : .77)*(.51+.49*light)*(1-.75*z);
        ctx.fillRect(width*x-size/2,height*y-size/2,size,size);
      }
    }
    if (!front) {
      for (let i=0;i<11;i++) {
        const x=(i*0.618034+.28)%1;
        const y=profile(x,(i%4)*.16,front,phone);
        const r=phone?1.25:1.7;
        ctx.globalAlpha=.86;
        ctx.beginPath();ctx.arc(width*x,height*y,r,0,tau);ctx.fill();
        ctx.globalAlpha=.06;
        ctx.beginPath();ctx.arc(width*x,height*y,r*3,0,tau);ctx.fill();
      }
    }
    ctx.globalCompositeOperation='destination-in';
    const mask=ctx.createLinearGradient(0,0,width,0);
    const stops=phone?[[0,.95],[.24,.82],[.5,.43],[.75,.86],[1,1]]
      :[[0,0],[.16,.05],[.27,.34],[.40,1],[.61,front ? .3 : 1],[.83,.85],[1,1]];
    for(const [at,alpha] of stops) mask.addColorStop(at,'rgba(0,0,0,'+alpha+')');
    ctx.globalAlpha=1;ctx.fillStyle=mask;ctx.fillRect(0,0,width,height);
  }
  let queued;
  const render=()=>{
    cancelAnimationFrame(queued);
    queued=requestAnimationFrame(()=>{draw(layers[0],false);draw(layers[1],true)});
  };
  if ('ResizeObserver' in window) new ResizeObserver(render).observe(art);
  else addEventListener('resize',render,{passive:true});
  render();
  const position=(x,y)=>{
    art.style.setProperty('--dx',x+'px');
    art.style.setProperty('--dy',y+'px');
  };
  panel.addEventListener('pointermove',event=>{
    if (!movement.matches||!wide.matches||event.pointerType==='touch')return;
    const rect=panel.getBoundingClientRect();
    position(lerp(-8,8,ramp((event.clientX-rect.left)/rect.width)),
      lerp(-10,10,ramp((event.clientY-rect.top)/rect.height)));
  },{passive:true});
  panel.addEventListener('pointerleave',()=>position(0,0));
})();
