export function createSnowGlobe(canvas, getState) {
  const ctx = canvas.getContext('2d');
  const buffer = document.createElement('canvas'); buffer.width=150; buffer.height=142;
  const paint=buffer.getContext('2d', {willReadFrequently:true});
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const palettes={midnight:{sky:'#192438',glass:'#a6cde5',tree:'#74e5ac',snow:'#eff7fc',base:'#a47f7b',accent:'#ffe2a4'},rose:{sky:'#493344',glass:'#f3c4d5',tree:'#81e5b0',snow:'#fff2f5',base:'#bd929c',accent:'#ffe2b4'},forest:{sky:'#1a3735',glass:'#b8e5d3',tree:'#72e5ab',snow:'#effcf2',base:'#b18e86',accent:'#ffe1a2'},lavender:{sky:'#373149',glass:'#d5c7f0',tree:'#81e5b0',snow:'#f7f1ff',base:'#ae99ab',accent:'#ffe4b8'}};
  const themeLights={midnight:['#ffe0a3','#b9ddff','#d6c8ff'],rose:['#ffe0b8','#ffb8d0','#f5d6ff'],forest:['#ffe0a3','#c4efce','#ffd1ba'],lavender:['#ffe4b8','#edc4ff','#c6e7ff']};
  let theme='midnight',energy=0,last=0,lastDraw=0, frameId=0, alive=true;
  let seed=1279;function random(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
  const flakes=Array.from({length:175},()=>({x:random()*2-1,y:random()*2-1,v:.001+random()*.002,vy:0,s:random()}));
  function poly(points,color){paint.fillStyle=color;paint.beginPath();points.forEach(([x,y],i)=>i?paint.lineTo(x,y):paint.moveTo(x,y));paint.closePath();paint.fill()}
  function ellipse(x,y,rx,ry,color){paint.fillStyle=color;paint.beginPath();paint.ellipse(x,y,rx,ry,0,0,Math.PI*2);paint.fill()}
  function fir(cx,top,scale,p){
    paint.fillStyle='#5b453a';paint.fillRect(cx-2*scale,top+33*scale,4*scale,9*scale);
    for(let i=0;i<5;i++){let y=top+i*5*scale,wide=(8+i*2.9)*scale;poly([[cx,y],[cx-wide,y+15*scale],[cx+wide,y+15*scale]],i%2?p.tree:'#43ad7f');
      for(let j=0;j<34;j++){let xx=cx+(random()-.5)*wide*1.8,yy=y+8*scale+random()*7*scale;if(Math.abs(xx-cx)<wide*(yy-y)/(15*scale)){paint.fillStyle=random()>.56?'#d6ffdf':'#a1f4c5';paint.fillRect(xx,yy,.7, .55)}}}
    for(let i=0;i<34;i++){let yy=top+9*scale+random()*30*scale,width=(yy-top)*.58;let xx=cx+(random()-.5)*width*1.7;paint.fillStyle=['#ffe18c','#ff8fab','#a4e8ff'][i%3];paint.fillRect(xx,yy,1.65,1.65)}
    paint.fillStyle='#ffe6a8';paint.fillRect(cx-.8,top-1,1.6,2);
  }
  function house(p){
    poly([[83,69],[102,59],[118,68],[118,91],[83,94]],'#c18f88');poly([[102,59],[118,68],[118,91],[102,94]],'#a77880');
    poly([[77,69],[96,54],[105,54],[123,68],[116,69],[99,59],[83,71]],'#c6d9e5');poly([[79,67],[96,54],[105,54],[122,67],[117,67],[99,58],[84,70]],'#faf3ef');
    paint.fillStyle='#9f7885';paint.fillRect(106,77,5,12);paint.fillStyle='#ffe5a5';paint.fillRect(88,73,6,6);paint.fillRect(98,71,5,6);paint.fillStyle='#ad8890';paint.fillRect(90.5,73,.8,6);paint.fillRect(88,75.5,6,.8);
    for(let i=0;i<80;i++){paint.fillStyle=random()>.5?'#fff4f4':'#c4dce5';paint.fillRect(83+random()*33,58+random()*7,.6,.5)}
  }
  function snowman(p){ellipse(76,80,9,9,p.snow);ellipse(76,69,6,6,'#f2f3eb');paint.fillStyle='#1a2937';paint.fillRect(72,67,1,1);paint.fillRect(78,67,1,1);poly([[76,70],[83,71],[76,72]],'#f4bb8f');paint.fillStyle='#ef9eb4';paint.fillRect(69,73,15,2);paint.fillRect(80,74,2,6);paint.fillStyle='#28364a';paint.fillRect(70,62,12,2);paint.fillRect(72,56,8,6)}
  function base(p){
    // A raised, symmetrical plinth with a narrow rim and rounded lower edge.
    ellipse(75,101,52,7,'#332b2a');
    poly([[24,101],[126,101],[120,113],[30,113]],p.base);
    ellipse(75,112,45,4,'#392e30');
    ellipse(75,110,46,1.3,'#bd9870');
    ellipse(75,100,51,3,'#a48267');
    ellipse(75,98,50,5,'#e1e8e7');
    for(let i=0;i<220;i++){let a=random()*Math.PI*2,r=Math.sqrt(random());paint.fillStyle=i%3===0?'#778b9a':'#eff5ee';paint.fillRect(75+Math.cos(a)*r*47,97+Math.sin(a)*r*4,.7,.5)}
  }
  function world(p, objects){
    paint.clearRect(0,0,150,142);
    // Paint a miniature scene to a tiny offscreen grid; the visible canvas is made entirely of text glyphs.
    base(p); paint.save();paint.beginPath();paint.ellipse(75,58,60,56,0,0,Math.PI*2);paint.clip();
    ellipse(75,94,48,7,'#a5bcc4');ellipse(75,92,45,5,'#c4d8d8');
    objects.forEach(item=>{
      paint.save();
      // Convert canvas coordinates to the offscreen character grid.
      const x=item.x/6,y=item.y/6;
      if(item.type==='tree') fir(x,y-52,1.2,p);
      if(item.type==='house'){paint.translate(x-100,y-94);house(p)}
      if(item.type==='snowman'){paint.translate(x-76,y-89);snowman(p)}
      if(item.type==='lamp'){
        paint.fillStyle='#dfc9ac';paint.fillRect(x-1,y-25,2,25);paint.fillRect(x-4,y-2,8,2);
        paint.fillStyle='#fff0b6';paint.fillRect(x-3,y-30,6,6);paint.fillStyle='#ac9399';paint.fillRect(x-4,y-31,8,2);
      }
      if(item.type==='candy'){
        paint.fillStyle='#f3eeee';paint.fillRect(x-1,y-23,3,23);paint.fillRect(x-7,y-28,8,4);paint.fillRect(x-8,y-25,3,5);
        paint.fillStyle='#ef91aa';for(let k=0;k<4;k++)paint.fillRect(x-1,y-20+k*5,3,2);
      }
      if(item.type==='star'){
        paint.fillStyle='#ffe6a5';paint.fillRect(x-1,y-22,2,14);paint.fillRect(x-6,y-18,12,3);paint.fillRect(x-4,y-20,8,8);
      }
      if(item.type==='penguin'){
        ellipse(x,y-13,7,11,'#687c97');ellipse(x,y-12,4.7,7,'#fff9f5');
        ellipse(x-2,y-18,1,1,'#f4f6ee');ellipse(x+2,y-18,1,1,'#f4f6ee');
        poly([[x-1,y-16],[x+4,y-15],[x-1,y-14]],'#f5c592');
        paint.fillStyle='#f3bc8a';paint.fillRect(x-5,y-3,4,2);paint.fillRect(x+1,y-3,4,2);
        paint.fillStyle='#eea0b8';paint.fillRect(x-5,y-11,10,2);paint.fillRect(x+3,y-10,2,5);
      }
      if(item.type==='gingerbread'){
        ellipse(x,y-19,4,4,'#dba788');poly([[x-4,y-15],[x+4,y-15],[x+5,y-6],[x+3,y-1],[x+1,y-1],[x,y-6],[x-2,y-1],[x-5,y-1]],'#dba788');
        paint.fillStyle='#dba788';paint.fillRect(x-9,y-14,18,3);
        paint.fillStyle='#f9e9cf';paint.fillRect(x-2,y-20,1,1);paint.fillRect(x+1,y-20,1,1);paint.fillRect(x-1,y-12,2,1);paint.fillRect(x-1,y-8,2,1);
      }
      if(item.type==='moon'){
        ellipse(x,y-16,7,7,'#ffeab0');ellipse(x+3,y-19,6,6,'#07110f');
      }
      if(item.type==='mitten'){
        ellipse(x,y-13,5,7,'#efa7bc');ellipse(x-5,y-12,3,3,'#efa7bc');
        paint.fillStyle='#fff4ef';paint.fillRect(x-5,y-7,10,3);paint.fillStyle='#ffe4b8';paint.fillRect(x-1,y-17,2,6);paint.fillRect(x-3,y-15,6,2);
      }
      if(item.type==='gift'){paint.fillStyle='#efa6b8';paint.fillRect(x-5,y-8,10,8);paint.fillStyle='#ffe3a7';paint.fillRect(x-1,y-8,2,8);paint.fillRect(x-5,y-6,10,1)}
      paint.restore();
    });
    paint.restore();
  }
  function text(ch,x,y,color,size=8){ctx.font=`600 ${size}px monospace`;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=color;ctx.fillText(ch,x,y)}
  function render(){
    const state=getState(); theme=state.theme; const p=palettes[theme];ctx.clearRect(0,0,900,850);seed=1279;world(p,state.objects);
    const pixels=paint.getImageData(0,0,150,142).data;const glyphs='.,:+*oO#@';
    const tint=[1,3,5].map(offset=>parseInt(p.glass.slice(offset,offset+2),16));
    for(let y=0;y<135;y++)for(let x=0;x<150;x++){const i=(y*150+x)*4;if(pixels[i+3]<80)continue;let v=(pixels[i]*.21+pixels[i+1]*.72+pixels[i+2]*.07)/255;let glyph=glyphs[Math.min(glyphs.length-1,Math.floor(v*glyphs.length))];text(glyph,x*6,y*6,`rgb(${Math.round(pixels[i]*.9+tint[0]*.1)},${Math.round(pixels[i+1]*.9+tint[1]*.1)},${Math.round(pixels[i+2]*.9+tint[2]*.1)})`,8)}
    // Circular glass is drawn with individual characters, including a subtle curved reflection.
    for(let i=0;i<300;i++){let a=i*Math.PI*2/300;let px=450+Math.cos(a)*360,py=348+Math.sin(a)*336;if(py>605)continue;text(i%5?'·':':',px,py,p.glass,i%3?7:9)}
    for(let i=0;i<60;i++){let a=3.0+i*.012;text('.',450+Math.cos(a)*341,348+Math.sin(a)*318,p.glass,7)}
    // Soft glints in the glass are also drawn with characters.
    text('+',207,189,p.glass,11); text('.',222,174,p.glass,8); text('+',698,231,p.glass,9);
    state.lights.forEach(path=>path.forEach((point,index)=>{
      text(index%3===0?'*':'.',point.x,point.y,themeLights[theme][index%3],index%3===0?13:10);
    }));
    if(state.snow)flakes.forEach(f=>{if((f.x*f.x+f.y*f.y)<.9&&f.y<.78)text(f.s>.8?'*':'.',450+f.x*345,348+f.y*322,p.snow,f.s>.8?8:6)});
    if(state.message.trim())text(state.message.trim(),450,686,p.accent,15);
  }
  function tick(t){
    if (!alive) return;
    const dt=Math.min(2,(t-(last||t))/16.67);last=t;
    if(!reduced&&getState().snow)flakes.forEach(f=>{
      f.vy=Math.min(0,f.vy+.0001*dt);
      f.y+=(f.v+f.vy)*dt;
      f.x+=Math.sin(f.y*8+f.s)*.001*dt;
      // Return flakes to the upper part of the glass after they settle.
      if(f.y>.78 || f.x*f.x+f.y*f.y>.88){
        f.x=(random()-.5)*1.3;f.y=-Math.sqrt(Math.max(0,.82-f.x*f.x));f.vy=0;
      }
    });
    energy*=.97;if(t-lastDraw>50){render();lastDraw=t}frameId=requestAnimationFrame(tick);
  }
  frameId=requestAnimationFrame(tick);
  return {render,shake(){
    energy=8;
    // Spread the burst over the globe, then let it drift down slowly.
    flakes.forEach(f=>{const angle=random()*Math.PI*2,radius=Math.sqrt(random())*.88;f.x=Math.cos(angle)*radius;f.y=Math.sin(angle)*radius;f.vy=reduced?0:-.001-random()*.003});
    render();
  },destroy(){alive=false;cancelAnimationFrame(frameId)}};
}
