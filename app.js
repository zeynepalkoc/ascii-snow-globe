(() => {
  'use strict';
  const canvas = document.querySelector('#globe');
  const ctx = canvas.getContext('2d');
  const message = document.querySelector('#message');
  const snow = document.querySelector('#snow');
  const status = document.querySelector('#status');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const palettes = {
    midnight: {glass:'#b8d8f1', sky:'#20354d', snow:'#f4fbff', tree:'#8bd2b0', accent:'#ffce85'},
    rose: {glass:'#ffdce6', sky:'#633f59', snow:'#fff2f3', tree:'#a7d5b4', accent:'#ffe1a0'},
    forest: {glass:'#c3e7d9', sky:'#21463f', snow:'#f1fff6', tree:'#92d4a4', accent:'#ffd58d'},
    lavender: {glass:'#e3dbff', sky:'#49405e', snow:'#fbf7ff', tree:'#afd7c0', accent:'#ffe2ae'}
  };
  let scene = 'tree', theme = 'midnight', energy = 0, last = 0;
  const flakes = Array.from({length:85}, () => ({x:Math.random()*570-285, y:Math.random()*570-285, speed:.3+Math.random()*.9, drift:Math.random()*6, char:Math.random()>.65?'*':'.'}));
  const sprites = {
    tree: [
      '              *              ',
      '             /+\\             ',
      '            /*o*\\            ',
      '           /+***+\\           ',
      '          /o**+**o\\          ',
      '         /****o****\\         ',
      '        /+**+***+**+\\        ',
      '       /*************\\       ',
      '      /o**+***o***+**o\\      ',
      '     /+****************+\\     ',
      '    /****o***+***o******\\    ',
      '   /*********************\\   ',
      '  /o***+***o***+***o***+*\\  ',
      ' /_________________________\\ ',
      '            |||||            ',
      '            |||||            '
    ],
    snowman: [
      '          _________          ',
      '         |#########|         ',
      '         |_________|         ',
      '       ____=======____       ',
      '          .-------.          ',
      '         /  o   o  \\         ',
      '        |     >     |        ',
      '         \\  .___  /         ',
      '          `-------\'          ',
      '        ===/===\\===         ',
      '     \\    /   o   \\    /    ',
      '      \\  |    o    |  /     ',
      '       \\ |    o    | /      ',
      '          \\       /          ',
      '           `-----\'           '
    ],
    house: [
      '                  ||         ',
      '                ~ ||         ',
      '          /\\     ||         ',
      '         /  \\    ||         ',
      '        /____\\___||         ',
      '       /  *  *  *  \\        ',
      '      /_____________\\       ',
      '      | []       [] |        ',
      '      | []       [] |        ',
      '      |     ____    |        ',
      '      |    |    |   |        ',
      '      |    |  o |   |        ',
      '      |____|____|___|        '
    ]
  };
  function drawText(text, x, y, color, size=14) {
    ctx.font = `600 ${size}px "Courier New", monospace`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = color;
    ctx.fillText(text, x, y);
  }
  function render(dt=0) {
    ctx.clearRect(0,0,canvas.width,canvas.height);
    const p=palettes[theme];
    // Every visible part of the globe, its scenery and snow is typeset from characters.
    for (let row=-22; row<=22; row++) {
      for (let col=-34; col<=34; col++) {
        const nx=col/34, ny=row/22, d=nx*nx+ny*ny;
        if (d<.91 && (col*17+row*31+5000)%13===0) drawText('.',450+col*9,365+row*13,p.sky,12);
        if(d>=.91 && d<=1.055) drawText((row+col)%4===0?'+':'.',450+col*9,365+row*13,p.glass,14);
      }
    }
    for (let row=0;row<3;row++) {
      const chars=['._'.repeat(31),'='.repeat(58),'_'.repeat(52)][row];
      drawText(chars,450,644+row*18,p.glass,14);
    }
    const sprite=sprites[scene], startY=scene==='house'?350:scene==='tree'?290:300;
    sprite.forEach((line,i)=> {
      const cell=9.6, left=450-(line.length-1)*cell/2;
      [...line].forEach((ch,j)=> {
        if(ch===' ')return;
        const accent='*o+>[]#'.includes(ch);
        const color=scene==='tree'?(accent?p.accent:p.tree):scene==='snowman'?(accent?p.accent:p.snow):(accent?p.accent:p.glass);
        drawText(ch,left+j*cell,startY+i*17,color,16);
      });
    });
    for(let row=0;row<3;row++) for(let col=-26;col<=26;col++) if((col+row*3)%3===0) drawText(row===1?'_':'.',450+col*10,573+row*9,p.snow,12);
    if(snow.checked) flakes.forEach(f=>{
      if(!reduced){f.y+=f.speed*dt*(1+energy*.6);f.x+=Math.sin(f.drift+f.y*.01)*.25*dt+energy*.14*dt;if(f.y>285){f.y=-285;f.x=Math.random()*570-285;}if(f.x>285)f.x=-285;}
      if((f.x/300)**2+(f.y/290)**2<.86)drawText(f.char,450+f.x,365+f.y,p.snow,13);
    });
    drawText(message.value.trim()||'BIR KUCUK KIS',450,711,p.accent,18);
    energy*=.97;
  }
  function frame(t) { const dt=Math.min(2,(t-(last||t))/16.67);last=t;render(dt);requestAnimationFrame(frame); }
  requestAnimationFrame(frame);
  document.querySelectorAll('[data-scene]').forEach(button=>button.addEventListener('click',()=>{scene=button.dataset.scene;document.querySelectorAll('[data-scene]').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));}));
  document.querySelectorAll('[data-theme]').forEach(button=>button.addEventListener('click',()=>{theme=button.dataset.theme;document.querySelectorAll('[data-theme]').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));}));
  function shake(){snow.checked=true;energy=8;if(reduced)flakes.forEach(f=>{f.x=Math.random()*570-285;f.y=Math.random()*570-285;});status.textContent='Karlar havalandı ❄';}
  document.querySelector('#shake').addEventListener('click',shake);canvas.addEventListener('click',shake);
  document.querySelector('#save').addEventListener('click',()=>{render();canvas.toBlob(blob=>{if(!blob){status.textContent='Görsel indirilemedi, tekrar dene.';return;}const url=URL.createObjectURL(blob),link=document.createElement('a');link.href=url;link.download='benim-ascii-kar-kurem.png';link.click();setTimeout(()=>URL.revokeObjectURL(url),10000);status.textContent='Kar küren indiriliyor ✨';},'image/png');});
})();
