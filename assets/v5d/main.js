(function () {
  'use strict';

  var root = document.documentElement;
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)');

  function isDuoBox(w, h) {
    var lo = Math.min(w, h), hi = Math.max(w, h);
    if (hi <= 0) return false;
    if ((lo === 466 && hi === 678) || (lo === 344 && hi === 678) || (lo === 669 && hi === 951)) return true;
    var r = lo / hi;
    if (lo <= 414 && hi <= 736 && Math.abs(r - 0.5625) < 0.014) return false;
    return r >= 0.62 || (r >= 0.495 && r <= 0.545);
  }

  function syncDeviceMode() {
    if (root.getAttribute('data-device-forced') === '1') return;
    var ua = navigator.userAgent || '';
    var mtp = navigator.maxTouchPoints || 0;
    var dpr = window.devicePixelRatio || 1;
    var sw = (window.screen && window.screen.width) || 0;
    var sh = (window.screen && window.screen.height) || 0;
    var sHi = Math.max(sw, sh);
    var vw = window.innerWidth || sw || 390;
    var vh = window.innerHeight || sh || 844;

    if (/\biPad\b/i.test(ua)) {
      root.setAttribute('data-device-mode', 'ipad');
      return;
    }
    if (/\bMacintosh\b/i.test(ua) && mtp > 1) {
      root.setAttribute('data-device-mode', sHi > 0 && sHi <= 980 && (dpr >= 2.8 || isDuoBox(sw, sh)) ? 'duo' : 'ipad');
      return;
    }
    var coarse = window.matchMedia && window.matchMedia('(pointer: coarse)').matches;
    var isPhone = /\b(iPhone|iPod)\b/i.test(ua) || (coarse && mtp > 1 && Math.min(vw, vh) < 740);
    if (isPhone) {
      var duo = sHi > 0 && sHi <= 1000 ? isDuoBox(sw, sh) : isDuoBox(vw, vh);
      root.setAttribute('data-device-mode', duo ? 'duo' : 'iphone');
      return;
    }
    root.setAttribute('data-device-mode', vw < 960 ? 'iphone' : 'all');
  }

  function initActiveNav() {
    var navLinks = Array.prototype.slice.call(document.querySelectorAll('.header-nav a[href^="#"]'));
    if (!navLinks.length || !('IntersectionObserver' in window)) return;

    var map = {};
    var sections = [];
    navLinks.forEach(function (link) {
      var id = link.getAttribute('href').slice(1);
      var sec = document.getElementById(id);
      if (sec) {
        map[id] = link;
        sections.push(sec);
      }
    });

    // Engine sits inside the Controls section, so both can be in the band at once: the one further
    // down the page (the inner one) wins, and leaving it hands the highlight back to the outer one.
    var inView = {};
    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) { inView[entry.target.id] = entry.isIntersecting; });
        var activeId = '';
        sections.forEach(function (sec) { if (inView[sec.id]) activeId = sec.id; });
        navLinks.forEach(function (link) {
          if (activeId && link === map[activeId]) {
            link.setAttribute('aria-current', 'true');
          } else {
            link.removeAttribute('aria-current');
          }
        });
      },
      { rootMargin: '-28% 0px -58% 0px', threshold: 0 }
    );

    sections.forEach(function (sec) {
      observer.observe(sec);
    });
  }

  window.addEventListener('resize', syncDeviceMode, { passive: true });

  function clamp01(x) { return Math.max(0, Math.min(1, x)); }

  // The tabs remain usable without any scroll-driven movement.
  function staticView() {
    return (reduceMotion && reduceMotion.matches) ||
      (navigator.connection && navigator.connection.saveData) ||
      window.innerHeight < 500;
  }

  function initLoopCard(card) {
    const video = card.querySelector('video');
    const button = card.querySelector('.loop-toggle');
    const title = card.querySelector('h3').textContent;
    const manualOnly = () => reduceMotion.matches || navigator.connection?.saveData;
    let pausedByUser = false;
    let inView = false;

    function label() {
      const playing = !video.paused;
      button.classList.toggle('is-playing', playing);
      button.setAttribute('aria-label', (playing ? 'Pause ' : 'Play ') + title);
    }
    function play() {
      video.play().catch(label);
      label();
    }
    function toggle() {
      pausedByUser = !video.paused;
      if (pausedByUser) video.pause();
      else play();
      label();
    }
    function update() {
      if (!inView || document.hidden) video.pause();
      else if (!pausedByUser && !manualOnly() && video.paused) play();
    }

    video.muted = true;
    video.controls = false;
    button.hidden = false;
    video.addEventListener('play', label);
    video.addEventListener('pause', label);
    video.addEventListener('click', toggle);
    button.addEventListener('click', toggle);
    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver(entries => {
        const entry = entries[entries.length - 1];
        inView = entry.isIntersecting && entry.intersectionRatio > .02;
        update();
      }, {threshold:[0,.02,.5], rootMargin:'-72px 0px 0px 0px'});
      observer.observe(video);
    }
    document.addEventListener('visibilitychange', update);
    reduceMotion.addEventListener?.('change', () => {
      if (manualOnly()) video.pause();
      else update();
    });
    label();
  }

function initFilm(){
 const track=document.getElementById('film-track'),stage=track.querySelector('.film-stage'),media=stage.querySelector('.film-media'),copy=document.getElementById('film-copy-block'),seenRow=document.getElementById('film-seen'),canvas=document.getElementById('film-canvas'),ctx=canvas.getContext('2d',{alpha:false}),poster=stage.querySelector('.film-poster img');
 const sheet=document.getElementById('controls');
 const count=71,last=43,groups=Math.ceil(count/10);
 const smooth=x=>{x=clamp01(x);return x*x*(3-2*x)};
 let cut='',len=1,viewHeight=1,still=true,epoch=0,requested=-1,drawn=-1,detail=0,dir=1,decode=0;
 let tiny=[],full=[],waiting=[],seen=new Map(),inflight=new Set(),controller,fetching=0,mob=false;
 function paint(f,img,quality){
   if(f!==requested||still||!img?.naturalWidth||!img.complete||(drawn===f&&detail>=quality))return;
   if(canvas.width!==img.naturalWidth||canvas.height!==img.naturalHeight){
     canvas.width=img.naturalWidth;canvas.height=img.naturalHeight;
   }
   ctx.drawImage(img,0,0);canvas.classList.add('is-ready');drawn=f;detail=quality;
   canvas.dataset.frame=String(f);canvas.dataset.quality=String(quality);
 }
 function pump(){
   while(decode<3&&waiting.length){
     const i=waiting.shift();if(!full[i]||seen.has(i))continue;
     const img=new Image(),id=epoch;seen.set(i,img);decode++;
     img.decoding='async';img.src=full[i];
     img.decode().then(()=>{if(id===epoch)paint(i,img,2)}).catch(()=>{}).finally(()=>{decode--;pump()})
   }
 }
 function choose(){
   if(still||requested<0)return;
   const f=requested;paint(f,seen.get(f),2);paint(f,tiny[f],1);
   const near=[f,f+dir,f-dir,f+2*dir,f-2*dir,f+3*dir,f-3*dir];
   waiting=near.filter(i=>i>=0&&i<count);
   for(const [k,img] of seen)if(Math.abs(k-f)>4)seen.delete(k);
   pump()
 }
 function getNext(id){
   if(epoch!==id||still||fetching>=2)return;
   const group=Math.floor(Math.max(0,requested)/10);
   let step=-1;
   for(let j=0;j<groups;j++){
     let k=(group+dir*j+groups)%groups;
     if(!inflight.has(k)){step=k;break}
   }
   if(step<0)return;
   inflight.add(step);fetching++;
   load('part-'+step,id).then(batch=>{
    if(!batch||epoch!==id)return;
    for(let i=0;i<batch.length&&10*step+i<count;i++)full[10*step+i]=batch[i];
    choose()
   }).finally(()=>{if(epoch===id){fetching--;getNext(id)}})
 }
 async function load(name,id){
   for(let attempt=0;attempt<2&&epoch===id;attempt++)try{
     const res=await fetch('./motion/duo/'+cut+'/'+name+'.json?rev=duo43-closer1',{signal:controller.signal,credentials:'same-origin'});
     if(res.ok)return await res.json()
   }catch(e){if(e.name==='AbortError')return}
 }
 async function start(){
   const id=epoch;
   const data=await load('motion',id);
   if(epoch!==id||still)return;
   if(data){
    for(let step=0;step<count;step++){
      let f=(Math.max(0,requested)+step)%count, img=new Image();
      img.decoding='async';img.onload=()=>{if(id===epoch)paint(f,img,1)};
      tiny[f]=img;img.src=data[f]
    }
   }
   getNext(id);getNext(id)
 }
 function style(p){
   const fade=smooth((p*last-5)/17);
   copy.style.opacity=String(1-fade);copy.style.visibility=fade>.99?'hidden':'';
     if(seenRow){seenRow.style.opacity=copy.style.opacity;seenRow.style.visibility=copy.style.visibility}
   copy.style.transform='translate3d(0,'+(-22*fade)+'px,0)';
   const push=smooth((p*last-8)/33);
   const portrait=cut==='port'||cut==='slim'||cut==='pad';
   media.style.setProperty('--focus-x',(portrait?50+4.5*push:89)+'%');
   media.style.setProperty('--focus-y',(portrait?51:26)+'%');
 }
 // The film track remains sticky. While the white section rises, both
 // layers follow this same scroll offset, including when scrolling back up.
 function update(){
   if(still)return;
   const y=Math.max(0,-track.getBoundingClientRect().top);
   const t=y/len;
   // Join the two ranges at 87% of the camera path with matching velocity.
   const span=.88*viewHeight;
   const p=t<=1 ? t-.13*Math.pow(Math.max(0,(t-.6)/.4),2)
                : 1-.13*Math.pow(clamp01(1-(y-len)/span),.35*span/(.13*len));
   const position=p*last;
   // Blender samples the final nine intervals at four times the frame rate.
   const n=Math.round(position+3*Math.max(0,position-34));
   style(p);
   if(requested!==n){dir=n>=requested?1:-1;requested=n;choose()}
 }
 function clear(){
   controller?.abort();epoch++;controller=new AbortController();
   seen.clear();tiny=[];full=[];waiting=[];inflight=new Set();fetching=0;
   canvas.classList.remove('is-ready');drawn=requested=-1;dir=1;detail=0;
 }
 function layout(){
   still=!!(reduceMotion.matches||navigator.connection?.saveData);root.classList.toggle('motion',!staticView());track.classList.toggle('scrub',!still);track.classList.toggle('still',still);
   if(still){clear();cut='';copy.style.cssText='';if(seenRow)seenRow.style.cssText='';media.style.cssText=''}
   const bounds=track.getBoundingClientRect();
   const entrance=sheet.getBoundingClientRect().top-bounds.top;
   viewHeight=stage.getBoundingClientRect().height;
   len=Math.max(1,entrance-viewHeight);

   // Only fetch the camera that fits this display. Ignore transient browser
   // chrome height changes when a phone is using its full screen width.
   const w=innerWidth;
   const fullWidth=matchMedia('(pointer:coarse)').matches&&screen.width===w;
   const h=fullWidth&&w<=innerHeight?Math.max(innerHeight,screen.height):innerHeight;
   const next=w<=h ? (w*200<=h*91?'slim':w*2>=h?'pad':'port')
                   : (w*10>=h*19||h<=500?'short':'wide');
   if(still){cut=next;style(0);cut='';return}
   const change=cut!==next;
   if(change){clear();cut=next;canvas.dataset.cut=cut}
   update();
   if(change)start()
 }
 layout();
 addEventListener('scroll',update,{passive:true});addEventListener('resize',layout,{passive:true});
 if(window.ResizeObserver){let obs=new ResizeObserver(layout);obs.observe(stage);obs.observe(copy)}
 if(reduceMotion)reduceMotion.addEventListener('change',layout)
}
  /* ---------- Engine demos ---------- */

  // 60 vs 120 frames a second: the same pointer crossing two lanes; the top one only moves on 1/60 s
  // steps, the bottom one on 1/120 s steps (what a 120 Hz screen shows).
  function initFpsDemo() {
    var canvases = Array.prototype.slice.call(document.querySelectorAll('.fps-canvas'));
    if (!canvases.length) return;
    var note = document.getElementById('fps-note');
    var toggle = document.querySelector('.fps-playback');
    var paused = reduceMotion && reduceMotion.matches;
    var visible = false, raf = 0, last = 0, simT = 0.35;
    // On a 120 Hz screen this runs at real speed. On a 60 Hz screen it plays at half speed, so every
    // one of the 120 frames still gets its own refresh: 30 updates a second against 60.
    var rate = 0.5, frames = 0, measureStart = 0, measured = false, locked = true;
    var SPEED = 1.25;                                  // lane widths per second of motion

    function pointer(ctx, x, y, s) {
      ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
      ctx.beginPath();
      ctx.moveTo(0, 0); ctx.lineTo(0, 17); ctx.lineTo(4.2, 13); ctx.lineTo(7.2, 19.6); ctx.lineTo(10, 18.4);
      ctx.lineTo(7.1, 12); ctx.lineTo(12.4, 12); ctx.closePath();
      ctx.fillStyle = '#0e0f12'; ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.4; ctx.lineJoin = 'round';
      ctx.fill(); ctx.stroke(); ctx.restore();
    }

    function frame(now) {
      raf = 0;
      if (!visible) { last = 0; return; }
      if (!measured && !paused) {
        if (!measureStart) measureStart = now;
        frames++;
        if (now - measureStart > 700) {
          measured = true;
          var hz = frames * 1000 / (now - measureStart);
          rate = hz >= 100 ? 1 : 0.5;
          // On a 60 or 120 Hz screen, step exactly one 120 fps frame per refresh, so timer jitter
          // never makes the smooth lane skip or repeat a frame.
          locked = (hz > 55 && hz < 65) || (hz > 110 && hz < 130);
          if (note) note.hidden = rate === 1;
        }
      }
      if (locked && !paused) simT += 1 / 120;
      else if (last && !paused) simT += Math.min(now - last, 50) / 1000 * rate;
      last = now;
      var d = Math.min(window.devicePixelRatio || 1, 2);
      canvases.forEach(function (c) {
        var w = Math.round(c.clientWidth * d), h = Math.round(c.clientHeight * d);
        if (c.width !== w || c.height !== h) { c.width = w; c.height = h; }
        var ctx = c.getContext('2d');
        var fps = Number(c.getAttribute('data-fps')) || 60;
        var q = Math.floor(simT * fps + 1e-6) / fps;   // epsilon: summed 1/120 steps must not land a hair short
        var travel = w + 40 * d;
        var x = ((q * SPEED * w) % travel) - 20 * d;
        ctx.clearRect(0, 0, w, h);
        pointer(ctx, x, h / 2 - 12 * d, d * 1.3);
      });
      if (!paused) raf = requestAnimationFrame(frame);
    }

    function setPaused(value) {
      paused = value;
      toggle.textContent = paused ? 'Play comparison' : 'Pause comparison';
      if (visible && !raf) raf = requestAnimationFrame(frame);
    }
    setPaused(paused);
    toggle.addEventListener('click', function () { setPaused(!paused); });
    if (reduceMotion && reduceMotion.addEventListener) {
      reduceMotion.addEventListener('change', function () { setPaused(reduceMotion.matches); });
    }
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (es) {
        visible = es[0].isIntersecting;
        if (visible && !raf) raf = requestAnimationFrame(frame);
      }, { threshold: 0 }).observe(canvases[0].closest('.step-panel') || canvases[0]);
    } else {
      visible = true; raf = requestAnimationFrame(frame);
    }
  }

  // Shared vs full colour: the same small, coloured text drawn once, then (left) its colour averaged
  // over each 2 x 2 block of pixels the way a 4:2:0 stream carries it, and (right) left as it is.
  function initChromaDemo() {
    var canvases = Array.prototype.slice.call(document.querySelectorAll('.chroma-canvas'));
    if (!canvases.length) return;
    // A tiny crop of coloured text, blown up so single pixels are visible.
    var W = 66, H = 36, ZOOM = 10;
    var src = document.createElement('canvas'); src.width = W; src.height = H;
    var g = src.getContext('2d');
    g.fillStyle = '#16171d'; g.fillRect(0, 0, W, H);
    g.fillStyle = '#0a5fd6'; g.fillRect(0, 18, W, 16);
    var base = g.getImageData(0, 0, W, H);
    // Crisp 1-pixel text: draw into a mask, then hard-threshold it (no grey antialiasing).
    function text(str, x, y, color, font) {
      var m = document.createElement('canvas'); m.width = W; m.height = H;
      var mg = m.getContext('2d');
      mg.font = font; mg.textBaseline = 'top'; mg.fillStyle = '#fff'; mg.fillText(str, x, y);
      var md = mg.getImageData(0, 0, W, H).data;
      var c = [parseInt(color.substr(1, 2), 16), parseInt(color.substr(3, 2), 16), parseInt(color.substr(5, 2), 16)];
      for (var i = 0; i < W * H; i++) if (md[i * 4 + 3] > 80) { base.data[i * 4] = c[0]; base.data[i * 4 + 1] = c[1]; base.data[i * 4 + 2] = c[2]; }
    }
    var F = '400 11px Menlo, "SF Mono", monospace';
    text('if', 4, 4, '#ff5fa2', F);
    text('err', 23, 4, '#ff453a', F);
    text('42', 50, 4, '#32d74b', F);
    text('Over', 4, 22, '#ffd60a', F);
    text('-9', 43, 22, '#ff453a', F);

    // 4:2:0: one colour per 2x2 block, then the decoder smooths it back up (bilinear), as real players do.
    function shared(img) {
      var d = img.data, out = new Uint8ClampedArray(d.length);
      var Y = new Float32Array(W * H), Cb = new Float32Array(W * H), Cr = new Float32Array(W * H);
      for (var i = 0; i < W * H; i++) {
        var r = d[i * 4], gg = d[i * 4 + 1], b = d[i * 4 + 2];
        Y[i] = 0.2126 * r + 0.7152 * gg + 0.0722 * b;
        Cb[i] = (b - Y[i]) / 1.8556; Cr[i] = (r - Y[i]) / 1.5748;
      }
      var hw = W / 2, hh = H / 2, cb2 = new Float32Array(hw * hh), cr2 = new Float32Array(hw * hh);
      for (var y = 0; y < hh; y++) for (var x = 0; x < hw; x++) {
        var k = [(2 * y) * W + 2 * x, (2 * y) * W + 2 * x + 1, (2 * y + 1) * W + 2 * x, (2 * y + 1) * W + 2 * x + 1];
        cb2[y * hw + x] = (Cb[k[0]] + Cb[k[1]] + Cb[k[2]] + Cb[k[3]]) / 4;
        cr2[y * hw + x] = (Cr[k[0]] + Cr[k[1]] + Cr[k[2]] + Cr[k[3]]) / 4;
      }
      function samp(arr, fx, fy) {
        fx = Math.max(0, Math.min(hw - 1, fx)); fy = Math.max(0, Math.min(hh - 1, fy));
        var x0 = Math.floor(fx), y0 = Math.floor(fy), x1 = Math.min(hw - 1, x0 + 1), y1 = Math.min(hh - 1, y0 + 1), tx = fx - x0, ty = fy - y0;
        return (arr[y0 * hw + x0] * (1 - tx) + arr[y0 * hw + x1] * tx) * (1 - ty) + (arr[y1 * hw + x0] * (1 - tx) + arr[y1 * hw + x1] * tx) * ty;
      }
      for (var py = 0; py < H; py++) for (var px = 0; px < W; px++) {
        var j = py * W + px, fx = (px - 0.5) / 2, fy = (py - 0.5) / 2;
        var cb = samp(cb2, fx, fy), cr = samp(cr2, fx, fy), yy = Y[j];
        var rr = yy + 1.5748 * cr, bb = yy + 1.8556 * cb, g2 = (yy - 0.2126 * rr - 0.0722 * bb) / 0.7152;
        out[j * 4] = rr; out[j * 4 + 1] = g2; out[j * 4 + 2] = bb; out[j * 4 + 3] = 255;
      }
      return new ImageData(out, W, H);
    }

    var sharedImg = shared(base);
    canvases.forEach(function (c) {
      c.width = W * ZOOM; c.height = H * ZOOM;
      var tmp = document.createElement('canvas'); tmp.width = W; tmp.height = H;
      tmp.getContext('2d').putImageData(c.getAttribute('data-chroma') === '420' ? sharedImg : base, 0, 0);
      var ctx = c.getContext('2d'); ctx.imageSmoothingEnabled = false;
      ctx.drawImage(tmp, 0, 0, W * ZOOM, H * ZOOM);
    });

    // Drag divider: shared colour on the left, full colour on the right.
    var cmp = document.querySelector('.cmp'), range = cmp && cmp.querySelector('.cmp-range');
    if (!cmp || !range) return;
    var touched = false;
    function setPos(v) { cmp.style.setProperty('--pos', v + '%'); }
    range.addEventListener('input', function () { touched = true; setPos(range.value); });
    if ((reduceMotion && reduceMotion.matches) || !('IntersectionObserver' in window)) return;
    // One gentle sweep the first time it comes into view, so people see it moves.
    var io = new IntersectionObserver(function (es) {
      if (!es[0].isIntersecting) return;
      io.disconnect();
      var t0 = 0, keys = [50, 82, 18, 50], seg = 900;
      function step(t) {
        if (touched) return;
        if (!t0) t0 = t;
        var e = (t - t0) / seg, i = Math.floor(e);
        if (i >= keys.length - 1) { setPos(50); range.value = 50; return; }
        var f = e - i, k = f < 0.5 ? 2 * f * f : 1 - Math.pow(-2 * f + 2, 2) / 2;
        var v = keys[i] + (keys[i + 1] - keys[i]) * k;
        setPos(v); range.value = Math.round(v);
        requestAnimationFrame(step);
      }
      setTimeout(function () { requestAnimationFrame(step); }, 400);
    }, { threshold: 0.6 });
    io.observe(cmp);
  }

  // One clipboard, always in sync: copy something on either side and both clipboards show it at once.
  function initClipDemo() {
    var panel = document.querySelector('.feat-clip');
    if (!panel) return;
    var boards = Array.prototype.slice.call(panel.querySelectorAll('.sync-board'));
    var items = Array.prototype.slice.call(panel.querySelectorAll('.sync-item'));
    var mid = panel.querySelector('.sync-mid'), state = panel.querySelector('.sync-state');
    var CONTENT = [
      { html: '12 Rua Augusta, Lisbon', label: 'an address' },
      { html: '<span class="sync-photo" role="img" aria-label="Photo"></span>', label: 'a photo' },
      { html: 'usetraversal<wbr>.app', label: 'a link' },
      { html: '<code>git push origin main</code>', label: 'some code' }
    ];
    var timer = 0;

    function show(i, from) {
      clearTimeout(timer);
      var still = reduceMotion && reduceMotion.matches;
      items.forEach(function (b) {
        var on = Number(b.getAttribute('data-item')) === i;
        b.classList.toggle('is-on', on);
        b.setAttribute('aria-pressed', String(on));
      });
      boards.forEach(function (bd) {
        var src = bd.getAttribute('data-side') === from;
        var put = function () {
          bd.innerHTML = CONTENT[i].html;
          if (!still) { bd.classList.remove('is-new'); void bd.offsetWidth; bd.classList.add('is-new'); }
        };
        if (src || still) put(); else timer = setTimeout(put, 220);
      });
      if (!still && mid) { mid.classList.remove('is-pulse'); void mid.offsetWidth; mid.classList.add('is-pulse'); }
      if (state) state.textContent = 'In sync';
    }

    items.forEach(function (b) {
      b.addEventListener('click', function () {
        var i = Number(b.getAttribute('data-item'));
        show(i, i < 2 ? 'phone' : 'mac');
      });
    });

    show(0, 'phone');
  }


  syncDeviceMode();
  initActiveNav();
  if (!document.createElement('canvas').getContext('2d')) {
    root.classList.remove('motion');
    return;
  }
  root.classList.add('has-demos');
  initFilm();
  document.querySelectorAll('.loop-card').forEach(initLoopCard);
  initFpsDemo();
  initChromaDemo();
  initClipDemo();
})();
