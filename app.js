(() => {
  'use strict';
  const canvas = document.querySelector('#globe'), ctx = canvas.getContext('2d');
  const buffer = document.createElement('canvas'); buffer.width=150; buffer.height=142;
  const paint=buffer.getContext('2d', {willReadFrequently:true});
  const message=document.querySelector('#message'), snow=document.querySelector('#snow'), status=document.querySelector('#status');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const palettes={midnight:{sky:'#192438',glass:'#7196ad',tree:'#3d7f68',snow:'#cfdae5',base:'#6f5040',accent:'#e9ba6d'},rose:{sky:'#493344',glass:'#bd91a8',tree:'#548976',snow:'#ecdee3',base:'#805c55',accent:'#f0c392'},forest:{sky:'#1a3735',glass:'#8ab6aa',tree:'#4c9473',snow:'#d6e7dc',base:'#745844',accent:'#e4c078'},lavender:{sky:'#373149',glass:'#a99bc7',tree:'#6b967d',snow:'#e4e0ec',base:'#74636a',accent:'#eccc90'}};
  let scene='tree',theme='midnight',energy=0,last=0,lastDraw=0;
  let seed=1279;function random(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
  const flakes=Array.from({length:175},()=>({x:random()*2-1,y:random()*2-1,v:.001+random()*.002,s:random()}));
  function poly(points,color){paint.fillStyle=color;paint.beginPath();points.forEach(([x,y],i)=>i?paint.lineTo(x,y):paint.moveTo(x,y));paint.closePath();paint.fill()}
  function ellipse(x,y,rx,ry,color){paint.fillStyle=color;paint.beginPath();paint.ellipse(x,y,rx,ry,0,0,Math.PI*2);paint.fill()}
  function fir(cx,top,scale,p){
    paint.fillStyle='#5b453a';paint.fillRect(cx-2*scale,top+33*scale,4*scale,9*scale);
    for(let i=0;i<5;i++){let y=top+i*5*scale,wide=(8+i*2.9)*scale;poly([[cx,y],[cx-wide,y+15*scale],[cx+wide,y+15*scale]],i%2?p.tree:'#204e42');
      for(let j=0;j<34;j++){let xx=cx+(random()-.5)*wide*1.8,yy=y+8*scale+random()*7*scale;if(Math.abs(xx-cx)<wide*(yy-y)/(15*scale)){paint.fillStyle=random()>.56?'#a9cbb6':'#70a18b';paint.fillRect(xx,yy,.7, .55)}}}
    for(let i=0;i<30;i++){let yy=top+9*scale+random()*30*scale,width=(yy-top)*.58;let xx=cx+(random()-.5)*width*1.7;paint.fillStyle=['#edb46c','#d86672','#b9dcd1'][i%3];paint.fillRect(xx,yy,1.1,1.1)}
    paint.fillStyle='#f3d489';paint.fillRect(cx-.8,top-1,1.6,2);
  }
  function house(p){
    poly([[83,69],[102,59],[118,68],[118,91],[83,94]],'#67473f');poly([[102,59],[118,68],[118,91],[102,94]],'#483638');
    poly([[77,69],[96,54],[105,54],[123,68],[116,69],[99,59],[83,71]],'#a8bac3');poly([[79,67],[96,54],[105,54],[122,67],[117,67],[99,58],[84,70]],'#e4e8e5');
    paint.fillStyle='#855b4c';paint.fillRect(106,77,5,12);paint.fillStyle='#f6d08b';paint.fillRect(88,73,6,6);paint.fillRect(98,71,5,6);paint.fillStyle='#78564e';paint.fillRect(90.5,73,.8,6);paint.fillRect(88,75.5,6,.8);
    for(let i=0;i<80;i++){paint.fillStyle=random()>.5?'#dbe4e5':'#8ea4ae';paint.fillRect(83+random()*33,58+random()*7,.6,.5)}
  }
  function snowman(p){ellipse(76,80,9,9,p.snow);ellipse(76,69,6,6,'#f2f3eb');paint.fillStyle='#1a2937';paint.fillRect(72,67,1,1);paint.fillRect(78,67,1,1);poly([[76,70],[83,71],[76,72]],'#e9a26d');paint.fillStyle='#9a4f55';paint.fillRect(69,73,15,2);paint.fillRect(80,74,2,6);paint.fillStyle='#28364a';paint.fillRect(70,62,12,2);paint.fillRect(72,56,8,6)}
  function base(p){ellipse(75,104,53,8,'#342a2b');poly([[27,104],[123,104],[120,116],[30,116]],p.base);ellipse(75,116,46,5,'#332c30');ellipse(75,113,46,2,'#9a785b');ellipse(75,102,52,6,'#d2d8d6');for(let i=0;i<220;i++){let a=random()*Math.PI*2,r=Math.sqrt(random());paint.fillStyle=i%3===0?'#778b9a':'#eff5ee';paint.fillRect(75+Math.cos(a)*r*48,101+Math.sin(a)*r*5,.7,.5)}}
  function world(p){
    paint.clearRect(0,0,150,142);
    // Paint a miniature scene to a tiny offscreen grid; the visible canvas is made entirely of text glyphs.
    base(p); paint.save();paint.beginPath();paint.arc(75,58,54,0,Math.PI*2);paint.clip();
    ellipse(75,99,48,8,'#c5d1d6');ellipse(75,97,45,5,'#e7eeee');
    if(scene==='tree'){house(p);fir(63,43,1.35,p);fir(38,68,.45,p)}
    if(scene==='snowman'){house(p);fir(48,55,.9,p);snowman(p)}
    if(scene==='house'){fir(39,53,.9,p);house(p);fir(125,71,.42,p)}
    paint.restore();
  }
  function text(ch,x,y,color,size=8){ctx.font=`${size}px monospace`;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=color;ctx.fillText(ch,x,y)}
  function render(){
    const p=palettes[theme];ctx.clearRect(0,0,900,850);seed=1279;world(p);
    const pixels=paint.getImageData(0,0,150,142).data;const glyphs='.,:+*oO#@';
    for(let y=0;y<135;y++)for(let x=0;x<150;x++){const i=(y*150+x)*4;if(pixels[i+3]<80)continue;let v=(pixels[i]*.21+pixels[i+1]*.72+pixels[i+2]*.07)/255;let glyph=glyphs[Math.min(glyphs.length-1,Math.floor(v*glyphs.length))];text(glyph,x*6,y*6,`rgb(${pixels[i]},${pixels[i+1]},${pixels[i+2]})`,7)}
    // Circular glass is drawn with individual characters, including a subtle curved reflection.
    for(let i=0;i<300;i++){let a=i*Math.PI*2/300;let px=450+Math.cos(a)*324,py=348+Math.sin(a)*324;if(py>628)continue;text(i%5?'·':':',px,py,p.glass,i%3?7:9)}
    for(let i=0;i<60;i++){let a=3.0+i*.012;text('.',450+Math.cos(a)*307,348+Math.sin(a)*307,p.glass,7)}
    if(snow.checked)flakes.forEach(f=>{if((f.x*f.x+f.y*f.y)<.9&&f.y<.78)text(f.s>.8?'*':'.',450+f.x*315,348+f.y*315,p.snow,f.s>.8?8:6)});
    if(message.value.trim())text(message.value.trim(),450,732,p.accent,15);
  }
  function tick(t){let dt=Math.min(2,(t-(last||t))/16.67);last=t;if(!reduced&&snow.checked)flakes.forEach(f=>{f.y+=f.v*dt*(1+energy*.5);f.x+=Math.sin(f.y*8+f.s)*.0007*dt+energy*.00035*dt;if(f.y>1){f.y=-1;f.x=random()*2-1}if(f.x>1)f.x=-1});energy*=.97;if(t-lastDraw>50||reduced){render();lastDraw=t}requestAnimationFrame(tick)}
  requestAnimationFrame(tick);
  document.querySelectorAll('[data-scene]').forEach(b=>b.addEventListener('click',()=>{scene=b.dataset.scene;document.querySelectorAll('[data-scene]').forEach(o=>o.setAttribute('aria-pressed',String(o===b)));render()}));
  document.querySelectorAll('[data-theme]').forEach(b=>b.addEventListener('click',()=>{theme=b.dataset.theme;document.querySelectorAll('[data-theme]').forEach(o=>o.setAttribute('aria-pressed',String(o===b)));render()}));
  function shake(){snow.checked=true;energy=8;if(reduced)flakes.forEach(f=>{f.x=random()*2-1;f.y=random()*2-1});status.textContent='Karlar havalandı ❄';render()}
  document.querySelector('#shake').addEventListener('click',shake);canvas.addEventListener('click',shake);message.addEventListener('input',()=>render());snow.addEventListener('change',()=>render());
  document.querySelector('#save').addEventListener('click',()=>{render();canvas.toBlob(blob=>{if(!blob){status.textContent='Görsel indirilemedi, tekrar dene.';return}const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='ascii-kar-kurem.png';a.click();setTimeout(()=>URL.revokeObjectURL(url),10000);status.textContent='Kar küren indiriliyor ✨'},'image/png')});
})();
