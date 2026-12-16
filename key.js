(() => {
  const canvas = document.querySelector('#wesite-key');
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const control = canvas.closest('.key-art');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let spinning = !reduced.matches;
  let visible = true;
  let angle = -.35;
  let frame = 0;
  let previous = 0;

  // Rounded-square sections define the lip, tapered body and bevel of the key.
  function ring(size, height, radius) {
    const points = [];
    for (let corner = 0; corner < 4; corner++) {
      const cx = corner === 0 || corner === 3 ? 1 : -1;
      const cz = corner < 2 ? 1 : -1;
      for (let step = 0; step <= 8; step++) {
        const a = (corner + step / 8) * Math.PI / 2;
        points.push([cx * (size-radius) + radius*Math.cos(a), height,
          cz * (size-radius) + radius*Math.sin(a)]);
      }
    }
    return points;
  }
  const rings = [[.98,-.38,.16],[1,-.34,.16],[1,-.25,.16],
    [.81,.20,.14],[.79,.235,.14],[.755,.25,.13]].map(args => ring(...args));
  const outline = [[-.65,-.48],[-.43,-.48],[-.34,.19],[-.13,-.37],[.08,-.37],
    [.17,.19],[.40,-.48],[.64,-.48],[.28,.49],[.05,.49],[-.04,-.05],
    [-.25,.49],[-.49,.49]];
  const letter = y => outline.map(([x,z]) => [x,y,z]);
  const letterBase = letter(.251), letterTop = letter(.31);
  const pointer = [[0,0],[83,48],[53,54],[70,87],[56,94],[38,61],[17,83]];
  const pointerEdge = pointer.map(([x,y]) => [x+4,y+6]);

  function render() {
    const scale = canvas.width / 640;
    ctx.setTransform(scale,0,0,scale,0,0);
    ctx.clearRect(0,0,640,460);
    const shadow = ctx.createRadialGradient(0,0,2,0,0,1.01*150);
    shadow.addColorStop(0,'rgba(5,20,10,.5)');
    shadow.addColorStop(1,'rgba(5,20,10,0)');
    ctx.save(); ctx.translate(320,352); ctx.scale(1.35,.27);
    ctx.fillStyle=shadow; ctx.fillRect(-155,-155,310,310); ctx.restore();

    const c=Math.cos(angle), s=Math.sin(angle);
    const project = ([x,y,z]) => {
      const depth = z*c + x*s;
      const cameraDepth = depth*.70 + y*.714;
      const zoom = 153 / (1-cameraDepth*.07);
      return [320+(x*c-z*s)*zoom, 209+(depth*.714-y*.70)*zoom, cameraDepth];
    };
    function polygon(points,color) {
      ctx.beginPath();
      points.forEach(([x,y],i) => i ? ctx.lineTo(x,y) : ctx.moveTo(x,y));
      ctx.closePath(); ctx.fillStyle=color; ctx.strokeStyle=color;
      ctx.lineWidth=.7; ctx.fill(); ctx.stroke();
    }
    function walls(lower,upper,light) {
      const faces = lower.map((point,i) => {
        const j=(i+1)%lower.length;
        const vertices=[point,lower[j],upper[j],upper[i]].map(project);
        const dx=lower[j][0]-point[0], dz=lower[j][2]-point[2];
        const shade=(dz*(c*.8+s*.6)+dx*(s*.8-c*.6))/Math.hypot(dx,dz);
        return {vertices, depth:vertices.reduce((sum,p)=>sum+p[2],0),
          color:light(shade)};
      });
      faces.sort((a,b)=>a.depth-b.depth).forEach(f=>polygon(f.vertices,f.color));
    }
    const tones=[49,58,68,77,85];
    for(let i=0;i<rings.length-1;i++)
      walls(rings[i],rings[i+1],n=>'hsl(42 32% '+(tones[i]+10*n)+'%)');
    const glaze=ctx.createLinearGradient(180,120,400,320);
    glaze.addColorStop(0,'#fff8e6'); glaze.addColorStop(1,'#e1cfaa');
    polygon(rings.at(-1).map(project),glaze);
    walls(letterBase,letterTop,n=>'hsl(146 34% '+(18+7*n)+'%)');
    polygon(letterTop.map(project),'#254933');
    ctx.save();
    ctx.translate(476, 252 + 5*Math.sin(angle));
    ctx.lineJoin='round';
    ctx.rotate(.045*Math.sin(angle));
    polygon(pointerEdge,'#122c20');
    pointer.forEach((point,i) => {
      const j = (i+1) % pointer.length;
      polygon([point,pointer[j],pointerEdge[j],pointerEdge[i]],i%2?'#294b36':'#799379');
    });
    const enamel = ctx.createLinearGradient(0,0,65,87);
    enamel.addColorStop(0,'#eff2d9');
    enamel.addColorStop(.34,'#a5bf9d');
    enamel.addColorStop(.68,'#718f72');
    enamel.addColorStop(1,'#405f49');
    polygon(pointer,enamel);
    polygon([[2,3],[39,56],[17,79]],'#bfd0b4');
    ctx.beginPath();
    ctx.moveTo(2,3); ctx.lineTo(79,48); ctx.lineTo(52,53);
    ctx.strokeStyle='#e6eddb'; ctx.lineWidth=1.5; ctx.stroke();
    ctx.restore();
  }

  function tick(time) {
    frame=0;
    if(previous) angle += Math.min(time-previous,64)*Math.PI/9000;
    previous=time; render();
    frame=requestAnimationFrame(tick);
  }
  function sync() {
    cancelAnimationFrame(frame); frame=0; previous=0;
    render();
    if(spinning && visible && !document.hidden) frame=requestAnimationFrame(tick);
    control.setAttribute('aria-label',spinning?'Pausar rotação da tecla W':'Rodar a tecla W');
  }
  control.addEventListener('click',()=>{ spinning=!spinning; sync(); });
  reduced.addEventListener('change',()=>{ spinning=!reduced.matches; sync(); });
  document.addEventListener('visibilitychange',sync);
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting; sync();}).observe(canvas);
  new ResizeObserver(()=>{
    const width=Math.max(1,Math.round(canvas.clientWidth*Math.min(devicePixelRatio,2)));
    if(canvas.width!==width){canvas.width=width; canvas.height=Math.round(width*460/640);}
    render();
  }).observe(canvas);
  sync();
})();
