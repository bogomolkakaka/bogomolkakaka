/* Список идёт в порядке исходных SVG. В ссылке на открытку остаётся её
   постоянный номер. На странице мы перемешиваем только расположение. */
const cards20 = (() => {
  const titles = [
    'Дед Мороз с мешком','Дед Мороз с венком','Йети с ёлкой','Зелёный ёлочный шар',
    'Звёздочка','Конфета','Верхом на козе','Леденец','Подарки','Овечка',
    'Снежный ангел','Гирлянда','Снеговик','Телевизор','Сиреневый ёлочный шар',
    'Бутерброд с икрой','Оливье','В свитере с ёлкой','Сноуборд','Снежный шар'
  ];
  const colors = 'wwllppddwwllllppppll';
  const id = n => String(n+1).padStart(2,'0');
  function cost(a) {
    let v=0;
    for(const rows of [4,5]){
      const cols=20/rows;
      const at=(x,y)=>((x+cols)%cols)*rows+((y+rows)%rows);
      for(let i=0;i<20;i++) {
        const col=(i/rows)|0,row=i%rows,color=colors[a[i]];
        if(colors[a[at(col,row+1)]]===color)v+=6;
        if(colors[a[at(col+1,row)]]===color)v+=6;
        if(colors[a[at(col+1,row+(col%2?1:-1))]]===color)v+=3;
      }
    }
    for(let i=0;i<20;i++)if(colors[a[i]]===colors[a[(i+1)%20]])v+=9;
    return v;
  }
  function shuffled() {
    const nums=Array.from({length:20},(_,i)=>i);
    for(let i=19;i>0;i--){
      const j=Math.floor(Math.random()*(i+1));
      [nums[i],nums[j]]=[nums[j],nums[i]];
    }
    let score=cost(nums), best=score, order=nums.slice();
    for(let n=0;n<1600;n++) {
      const i=Math.floor(Math.random()*20),j=Math.floor(Math.random()*20);
      if(colors[nums[i]]===colors[nums[j]]) continue;
      [nums[i],nums[j]]=[nums[j],nums[i]];
      const next=cost(nums);
      if (next<best) { best=next; order=nums.slice(); }
      if(next<=score || Math.random()<Math.exp((score-next)/(5*(1-n/1600)))) score=next;
      else [nums[i],nums[j]]=[nums[j],nums[i]];
    }
    return order.map(n=>[id(n),'s'+id(n)]);
  }

  return {titles,shuffled,colors};
})();

(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const gallery = $('gallery'), view = $('view'), front = $('front'), swipe = $('swipe');
  const deck = cards20.shuffled().map(([id]) => id);
  const photo = id => 'sam-card-' + id + '.svg';
  const thumb = id => 'sam-card-' + id + '.webp';
  const titleOf = id => cards20.titles[Number(id)-1];
  const wrap = (v,m) => ((v % m) + m) % m;
  const isReduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const snow=document.querySelector('.snow');
  for(let i=0;i<Math.min(110,Math.max(46,innerWidth/14));i++){
    const f=document.createElement('span');
    f.style.cssText='--x:'+Math.random()*100+'%;--y:'+Math.random()*100+'%;--size:'+(1.6+Math.random()*3.2)+'px;--duration:'+(9+Math.random()*11)+'s;--delay:'+(-Math.random()*18)+'s';
    snow.append(f);
  }
  const tiles = deck.map((id,i)=>{
    const el = document.createElement('button');
    el.type='button'; el.dataset.index=i; el.setAttribute('aria-label',titleOf(id));
    const img = document.createElement('img');
    img.src=thumb(id); img.alt=''; img.draggable=false; img.decoding='async';
    el.append(img); gallery.append(el);
    // Keep layouts regular enough to read while making each card feel hand-placed.
    return {el,id,tilt:Math.random()*5-2.5,dx:(Math.random()-.5)*.045,dy:(Math.random()-.5)*.04};
  });

  let offsetX=0,offsetY=0,pitchX=0,pitchY=0,cols=4,rows=5,vx=0,vy=0,animation=0;
  let cardW=0,cardH=0, current=0, drag=null, afterDrag=0;
  let coverVisible=true;
  const cover=$('cover'), home=$('home'), choose=$('choose');
  // The cover and the free canvas reuse the same 20 illustrations in the same order.
  function frameCards(){
    const w=gallery.clientWidth, h=gallery.clientHeight, landscape=w>=h;
    const headline=cover.querySelector('h1').getBoundingClientRect();
    const cta=choose.getBoundingClientRect();
    const edge=landscape?Math.min(h*.10,w*.07):Math.min(h*.070,w*.14);
    const topLimit=headline.top-edge, bottomStart=headline.bottom+edge;
    const slots=[];
    const put=(x,y,size,angle)=>{
      if(x+size*.6<0||x-size*.6>w||y+size*.72<0||y-size*.72>h)return;
      slots.push({x,y,size,angle});
    };
    if(!landscape){
      const count=w/h<.64?3:4;
      const step=w/(count-.24);
      const size=step*.86;
      const cell=size*4/3, gap=step*.125;
      for(let c=0;c<count;c++){
        const x=w/2+(c-(count-1)/2)*step;
        const stagger=[.14,.005,.23,.04][c]*cell;
        const y=topLimit-cell/2-stagger;
        put(x,y,size,[-6,4,-4,5][c]);
        put(x,y-cell-gap,size,[4,-5,5,-4][c]);
      }
      const floor=cta.top-Math.max(13,h*.021);
      const lowSize=Math.min(size,(floor-bottomStart)*.78);
      const spread=Math.max(0,(floor-bottomStart-lowSize*1.333)*.55);
      for(let c=0;c<count;c++){
        const x=w/2+(c-(count-1)/2)*step;
        const y=(bottomStart+floor)/2+[-.6,.75,-.9,.65][c]*spread;
        put(x,y,lowSize,[4,-4,6,-5][c]);
      }
    } else {
      const count=Math.max(5,Math.min(9,Math.round(w/(h*.27))));
      const step=w/(count-.17),size=step*.86,cell=size*4/3;
      for(let c=0;c<count;c++) {
        const x=w/2+(c-(count-1)/2)*step;
        const stagger=[.10,.04,.16,0,.12,.02,.15,.06,.12][c]*cell;
        const y=Math.min(topLimit-cell/2,cell*.41)-stagger;
        put(x,y,size,[-5,4,-3,3,-4,4,-3,3,-4][c]);
      }
      const free=cta.left-Math.min(32,.034*w);
      const n=Math.max(1,Math.min(4,Math.round(free/step)));
      const stepLow=free/n;
      const bottomSize=Math.min(size*1.04,stepLow*.89);
      for(let c=0;c<n;c++){
        const x=(c+.43)*stepLow;
        const y=Math.max(bottomStart+bottomSize*2/3,h-bottomSize*.54);
        put(x,y+bottomSize*(c%2?.1:0),bottomSize,c%2?-4:4);
        put(w-x,y+bottomSize*(c%2?.01:.13),bottomSize,c%2?3:-4);
      }
      const sideSize=Math.min(size,(w-headline.width)*.39,h*.287);
      const outside=Math.min(step*.34,(w-headline.width)*.18);
      put(outside,h*.5,sideSize,5);
      put(w-outside,h*.5,sideSize,-5);
    }
    // Choose different paper colors for adjoining positions without changing the deck.
    const available=tiles.map((_,i)=>i), selected=new Map();
    const paper=i=>cards20.colors[Number(deck[i])-1];
    for(const slot of slots){
      const neighbors=[...selected].filter(([,p])=>Math.abs(p.x-slot.x)<(p.size+slot.size)*.74&&Math.abs(p.y-slot.y)<(p.size+slot.size)*.89);
      const index=available.findIndex(i=>neighbors.every(([j])=>paper(j)!==paper(i)));
      selected.set(available.splice(Math.max(0,index),1)[0],slot);
    }
    tiles.forEach(({el},i)=>{
      const s=selected.get(i);
      el.hidden=!s;
      if(!s)return;
      el.style.width=s.size+'px';el.style.height=s.size*4/3+'px';
      el.style.transform='translate3d('+(s.x-s.size/2)+'px,'+(s.y-s.size*2/3)+'px,0) rotate('+s.angle+'deg)';
    });
  }
  function showGallery(animate=true) {
    if(!coverVisible)return;
    const old=tiles.map(t=>t.el.hidden?null:{position:t.el.style.transform,width:parseFloat(t.el.style.width)});
    coverVisible=false;cover.hidden=true;home.hidden=false;
    tiles.forEach(({el})=>{el.hidden=false;el.style.width='';el.style.height='';});
    paint();
    if(animate&&!isReduced){
      tiles.forEach(({el},i)=>{
        if(old[i])el.animate([{transform:old[i].position+' scale('+old[i].width/cardW+')',transformOrigin:'0 0'},{transform:el.style.transform,transformOrigin:'0 0'}],{duration:420,easing:'cubic-bezier(.2,.8,.25,1)'});
        else el.animate([{opacity:0,scale:.82},{opacity:1,scale:1}],{duration:330,easing:'ease-out'});
      });
    }
  }
  function toCover(){
    stop();coverVisible=true;home.hidden=true;cover.hidden=false;
    tiles.forEach(t=>t.el.getAnimations().forEach(a=>a.cancel()));frameCards();
    choose.focus({preventScroll:true});
  }
  choose.onclick=()=>{showGallery();home.focus({preventScroll:true});};
  home.onclick=toCover;
  function paint() {
    if(coverVisible){frameCards();return;}
    const totalX=cols*pitchX,totalY=rows*pitchY;
    for(let i=0;i<tiles.length;i++) {
      const t=tiles[i], c=Math.floor(i/rows),r=i%rows;
      const x=wrap(c*pitchX+(pitchX-cardW)/2+offsetX+t.dx*pitchX+pitchX,totalX)-pitchX;
      const y=wrap(r*pitchY+((c&1)?pitchY*.35:0)+(pitchY-cardH)/2+offsetY+t.dy*pitchY+pitchY,totalY)-pitchY;
      t.el.style.transform='translate3d('+x+'px,'+y+'px,0) rotate('+t.tilt+'deg)';
    }
  }
  function stop() { if(animation) cancelAnimationFrame(animation); animation=0; vx=0;vy=0; }
  function resize() {
    stop();
    const w=gallery.clientWidth, h=gallery.clientHeight, portrait=w<h;
    const oldX=pitchX,oldY=pitchY;
    cols=portrait?4:5;rows=20/cols;
    pitchX=Math.max(w/(portrait?2.55:4.1), w/(cols-1), h/((rows-1)*1.36));
    pitchY=pitchX*1.36;
    cardW=pitchX*.89;cardH=cardW*4/3;
    gallery.style.setProperty('--w',cardW+'px');gallery.style.setProperty('--h',cardH+'px');
    offsetX=oldX?offsetX*pitchX/oldX:-pitchX*.19;
    offsetY=oldY?offsetY*pitchY/oldY:-pitchY*.19;
    paint();
  }
  function move(dx,dy) { if(coverVisible)showGallery(false);offsetX=wrap(offsetX+dx,cols*pitchX);offsetY=wrap(offsetY+dy,rows*pitchY);paint(); }
  function drift(){
    if(isReduced || Math.hypot(vx,vy)<.3){stop();return;}
    move(vx,vy);vx*=.91;vy*=.91;animation=requestAnimationFrame(drift);
  }
  gallery.addEventListener('pointerdown', e=>{
    if(!e.isPrimary || (e.pointerType==='mouse' && e.button!==0))return;
    stop();
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,lastX:e.clientX,lastY:e.clientY,lastT:performance.now(),index:e.target.closest('button')?.dataset.index,moved:false};
    gallery.setPointerCapture(e.pointerId);
  });
  gallery.addEventListener('pointermove',e=>{
    if(!drag||drag.id!==e.pointerId)return;
    const dx=e.clientX-drag.lastX,dy=e.clientY-drag.lastY,t=performance.now(),dt=Math.max(8,t-drag.lastT);
    if(!drag.moved && Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>6) {
      drag.moved=true;gallery.classList.add('moving');
    }
    if(drag.moved) {
      move(dx,dy);vx=(vx*.35+dx/dt*16*.65);vy=(vy*.35+dy/dt*16*.65);
      vx=Math.max(-28,Math.min(28,vx));vy=Math.max(-28,Math.min(28,vy));
    }
    drag.lastX=e.clientX;drag.lastY=e.clientY;drag.lastT=t;
  });
  function end(e,cancel=false) {
    if(!drag||e.pointerId!==drag.id)return;
    const d=drag;drag=null;gallery.classList.remove('moving');
    if(gallery.hasPointerCapture(e.pointerId))gallery.releasePointerCapture(e.pointerId);
    afterDrag=performance.now();
    if(cancel){stop();return;}
    if(d.moved){if(performance.now()-d.lastT>95)stop();else drift();}
    else if(d.index!==undefined)open(Number(d.index));
  }
  gallery.addEventListener('pointerup',e=>end(e));
  gallery.addEventListener('pointercancel',e=>end(e,true));
  gallery.addEventListener('lostpointercapture',e=>{ if(drag?.id===e.pointerId)end(e,true); });
  gallery.addEventListener('click',e=>{
    const button=e.target.closest('button');
    if(button&&e.detail===0&&performance.now()-afterDrag>350)open(+button.dataset.index);
  });
  gallery.addEventListener('wheel',e=>{
    e.preventDefault();stop();move(-e.deltaX,-e.deltaY);
  },{passive:false});
  window.addEventListener('resize',resize,{passive:true});resize();
  document.fonts.ready.then(()=>{if(coverVisible)frameCards();});
  function screen(id) {
    ['browse','editor','result'].forEach(s=>$(s).hidden=s!==id);
    $(id).scrollTop=0;
  }
  function setCard(i) {
    current=wrap(i,deck.length);
    const id=deck[current];
    front.alt=titleOf(id);
    front.src=thumb(id);
    const full=new Image();full.src=photo(id);
    full.decode().then(()=>{if(deck[current]===id)front.src=full.src;}).catch(()=>{});
    Array.from(swipe.querySelectorAll('.under')).forEach((el,k)=>el.src=thumb(deck[wrap(current+k+1,deck.length)]));
    $('position').textContent=(current+1)+' / '+deck.length;
  }
  function open(i){
    stop();showGallery(false);setCard(i);screen('browse');
    if(!view.open){view.showModal();$('close').focus({preventScroll:true});}
  }
  $('prev').onclick=()=>setCard(current-1);
  $('next').onclick=()=>setCard(current+1);
  $('close').onclick=()=>view.close();
  $('done').onclick=()=>view.close();
  view.addEventListener('close',()=>tiles[current].el.focus({preventScroll:true}));
  document.addEventListener('keydown',e=>{
    if(!view.open&&!coverVisible&&e.key==='Escape'){toCover();return;}
    if(view.open&&!$('browse').hidden) {
      if(e.key==='ArrowRight'){e.preventDefault();setCard(current+1);}
      if(e.key==='ArrowLeft'){e.preventDefault();setCard(current-1);}
    } else if(!view.open && ['ArrowRight','ArrowLeft','ArrowUp','ArrowDown'].includes(e.key)) {
      e.preventDefault();stop();
      move((e.key==='ArrowRight'?-1:e.key==='ArrowLeft'?1:0)*pitchX,(e.key==='ArrowDown'?-1:e.key==='ArrowUp'?1:0)*pitchY);
    }
  });
  let flip=null;
  swipe.addEventListener('pointerdown',e=>{
    if(!e.isPrimary)return;
    flip={id:e.pointerId,x:e.clientX,y:e.clientY};swipe.setPointerCapture(e.pointerId);
    front.classList.add('dragging');
  });
  swipe.addEventListener('pointermove',e=>{
    if(!flip||e.pointerId!==flip.id)return;
    const n=e.clientX-flip.x;
    front.style.transform='translateX('+n*.8+'px) rotate('+n*.038+'deg)';
  });
  function release(e,cancel) {
    if(!flip||e.pointerId!==flip.id)return;
    const n=e.clientX-flip.x;
    flip=null;front.classList.remove('dragging');front.style.transform='';
    if(!cancel&&Math.abs(n)>45)setCard(current+(n<0?1:-1));
  }
  swipe.addEventListener('pointerup',e=>release(e,false));
  swipe.addEventListener('pointercancel',e=>release(e,true));
  const fields=['title','message','from'].map($);
  const form=$('editor').querySelector('form');
  let resultFile=null, resultUrl=null;
  $('sign').onclick=()=>{
    $('small').src=thumb(deck[current]);screen('editor');$('editor-status').hidden=true;
  };
  $('back').onclick=()=>screen('browse');
  $('edit').onclick=()=>screen('editor');
  $('clear').onclick=()=>{form.reset();$('length').textContent='0 / 200'};
  $('message').oninput=()=>$('length').textContent=$('message').value.length+' / 200';
  function loadImage(src){return new Promise((resolve,reject)=>{
    const i=new Image();i.onload=()=>resolve(i);i.onerror=reject;i.src=src;
  });}
  function lines(ctx,str,max) {
    return str.split('\n').flatMap(p=>{
      let line='',out=[];
      for(let word of p.split(/\s+/)) {
        if(!word)continue;
        if(ctx.measureText(line+(line?' ':'')+word).width<=max){line+=(line?' ':'')+word;continue;}
        if(line)out.push(line);
        line='';
        for(const c of word) {
          if(line&&ctx.measureText(line+c).width>max){out.push(line);line='';}
          line+=c;
        }
      }
      out.push(line);return out;
    });
  }
  async function compose(id,[heading,message,signature]) {
    const im=await loadImage(photo(id));
    await Promise.allSettled([document.fonts.load('700 53px Unbounded'),document.fonts.load('42px Onest'),document.fonts.load('48px Hand')]);
    const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d');
    const hasText=!!(heading||message||signature),w=1080;
    ctx.font='700 53px Unbounded, Arial';const a=heading?lines(ctx,heading,900):[];
    ctx.font='42px Onest, Arial';const b=message?lines(ctx,message,900):[];
    ctx.font='48px Hand, Shantell, Arial';const c=signature?lines(ctx,signature,900):[];
    const panel=hasText?Math.max(300,130+a.length*70+b.length*56+c.length*63+(a.length&&b.length?28:0)+(c.length&&(a.length||b.length)?30:0)):0;
    canvas.width=w;canvas.height=1440+panel;
    ctx.drawImage(im,0,0,w,1440);
    if(hasText){
      ctx.fillStyle='#F7DEFB';ctx.fillRect(0,1440,w,panel);
      ctx.fillStyle='#2A1C4A';ctx.textAlign='center';ctx.textBaseline='top';
      let y=1500;
      function write(text,font,step) {ctx.font=font;for(const line of text){ctx.fillText(line,540,y);y+=step;}}
      write(a,'700 53px Unbounded, Arial',70);
      if(a.length&&b.length)y+=28;
      write(b,'42px Onest, Arial',56);
      if(c.length&&(a.length||b.length))y+=30;
      write(c,'48px Hand, Shantell, Arial',63);
    }
    return await new Promise((resolve,reject)=>{
      canvas.toBlob(b=>b?resolve(b):reject(new Error('PNG')), 'image/png');
    });
  }
  form.addEventListener('submit',async e=>{
    e.preventDefault();
    const submit=form.querySelector('button[type=submit]');
    if(submit.disabled)return;
    submit.disabled=true;submit.textContent='готовим…';$('editor-status').hidden=true;
    try{
      const data=await compose(deck[current],fields.map(f=>f.value.trim()));
      resultFile=new File([data],'samozvanec-'+deck[current]+'.png',{type:'image/png'});
      if(resultUrl)URL.revokeObjectURL(resultUrl);resultUrl=URL.createObjectURL(resultFile);
      $('render').src=resultUrl;$('download').href=resultUrl;$('download').download=resultFile.name;
      $('send').hidden=!(navigator.share&&navigator.canShare?.({files:[resultFile]}));
      $('status').textContent='';
      if(view.open&&!$('editor').hidden)screen('result');
    }catch(err){
      $('editor-status').hidden=false;$('editor-status').textContent='Не удалось подготовить картинку. Попробуй ещё раз.';
    }finally{submit.textContent='посмотреть открытку';submit.disabled=false;}
  });
  $('send').onclick=async()=>{
    if(!resultFile)return;
    try{await navigator.share({files:[resultFile],title:'Новогодняя открытка'});}
    catch(e){if(e.name!=='AbortError')$('status').textContent='Не получилось поделиться. Можно скачать картинку.';}
  };
})();
