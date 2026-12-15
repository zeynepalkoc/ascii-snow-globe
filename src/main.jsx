import React, { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { createSnowGlobe } from './renderer';
import './style.css';

const tools=[{id:'move',icon:'↖',label:'Taşı'},{id:'tree',icon:'♧',label:'Ağaç'},{id:'house',icon:'⌂',label:'Ev'},{id:'snowman',icon:'☃',label:'Kardan adam'},{id:'gift',icon:'▣',label:'Hediye'},{id:'lamp',icon:'♙',label:'Fener'},{id:'candy',icon:'∫',label:'Şeker'},{id:'star',icon:'☆',label:'Yıldız'},{id:'penguin',icon:'♟',label:'Penguen'},{id:'gingerbread',icon:'♟',label:'Kurabiye'},{id:'moon',icon:'☾',label:'Ay'},{id:'mitten',icon:'♧',label:'Eldiven'},{id:'light',icon:'✧',label:'Işık çiz'}];
const themes=[{id:'midnight',label:'Gece',color:'#304663'},{id:'rose',label:'Pembe',color:'#af7892'},{id:'forest',label:'Orman',color:'#568878'},{id:'lavender',label:'Lavanta',color:'#9e93bb'}];
function App(){
  const [objects,setObjects]=useState([]),[lights,setLights]=useState([]),[tool,setTool]=useState('move'),[theme,setTheme]=useState('midnight'),[message,setMessage]=useState(''),[snow,setSnow]=useState(true),[status,setStatus]=useState('Bir süs seç, sonra kürenin içine dokun.');
  const canvas=useRef(null),renderer=useRef(null),state=useRef(null),gesture=useRef(null);state.current={objects,lights,theme,message,snow};
  useEffect(()=>{renderer.current=createSnowGlobe(canvas.current,()=>state.current);return()=>renderer.current?.destroy()},[]);
  useEffect(()=>{renderer.current?.render()},[objects,lights,theme,message,snow]);
  function point(e){const r=canvas.current.getBoundingClientRect();return {x:(e.clientX-r.left)*900/r.width,y:(e.clientY-r.top)*850/r.height}}
  function inside(p){return ((p.x-450)/305)**2+((p.y-348)/305)**2<.86 && p.y<545 && p.y>150}
  function down(e){const p=point(e);if(!inside(p)){setStatus('Süsleri cam kürenin içine yerleştirebilirsin.');return}canvas.current.setPointerCapture(e.pointerId);
    if(tool==='move'){let index=-1;for(let i=objects.length-1;i>=0;i--)if(Math.hypot(objects[i].x-p.x,objects[i].y-60-p.y)<110){index=i;break}if(index>=0){gesture.current={type:'move',index,dx:objects[index].x-p.x,dy:objects[index].y-p.y};setStatus('Süsü sürükleyerek taşı.') }else setStatus('Taşımak için bir süsün üzerine dokun.');return}
    if(tool==='light'){setLights(v=>[...v,[p]]);gesture.current={type:'light'};setStatus('Işıkları çizerek yerleştir.');return}
    const item={type:tool,x:p.x,y:Math.min(540,p.y+45)};setObjects(v=>[...v,item]);gesture.current=null;setStatus('Yerleştirildi! Taşı aracını seçerek yerini değiştirebilirsin.');
  }
  function move(e){if(!gesture.current)return;const p=point(e);if(!inside(p))return;if(gesture.current.type==='move'){const {index,dx,dy}=gesture.current;setObjects(v=>v.map((o,i)=>i===index?{...o,x:p.x+dx,y:Math.min(540,p.y+dy)}:o))}else setLights(v=>v.map((path,i)=>i===v.length-1&&Math.hypot(path.at(-1).x-p.x,path.at(-1).y-p.y)>9?[...path,p]:path))}
  function end(){gesture.current=null}
  function shake(){setSnow(true);renderer.current?.shake();setStatus('Karlar kürenin içinde uçuşuyor ❄')}
  function save(){renderer.current?.render();canvas.current.toBlob(blob=>{if(!blob){setStatus('Görsel indirilemedi.');return}const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='ascii-kar-kurem.png';a.click();setTimeout(()=>URL.revokeObjectURL(url),10000);setStatus('Kar küren indiriliyor ✨')},'image/png')}
  function clear(){setObjects([]);setLights([]);setStatus('Küren temizlendi. Yeni bir sahne oluşturabilirsin.')}
  return <main className="studio"><header><div><span className="mark">✳</span> <strong>BİR KÜÇÜK KIŞ</strong></div><span className="subtitle">KENDİ KAR KÜRENİ OLUŞTUR</span><button className="header-button" onClick={save}>↓ <span>İndir</span></button></header><section className="workspace"><div className="guide"><span>01 / KENDİ DÜNYAN</span><h1>Biraz kar, biraz hayal.</h1><p>{status}</p></div><canvas ref={canvas} width="900" height="850" aria-label="Kar küresi. Bir araç seçip kürenin içine tıkla." onPointerDown={down} onPointerMove={move} onPointerUp={end} onPointerCancel={end}/><div className="bottom"><div className="toolbar" role="toolbar" aria-label="Kar küresi araçları">{tools.map(t=><button key={t.id} type="button" className="tool" aria-pressed={tool===t.id} onClick={()=>{setTool(t.id);setStatus(t.id==='move'?'Taşımak istediğin süsü sürükle.':t.id==='light'?'Kürenin içine dokunup sürükleyerek ışık çiz.':`${t.label} seçildi. Kürenin içine dokun.`)}} title={t.label}><span>{t.icon}</span><small>{t.label}</small></button>)}<span className="divider"/><button className="tool shake" type="button" onClick={shake} title="Kar küresini salla"><span>↝</span><small>Salla</small></button><button className="tool" type="button" onClick={clear} title="Küreyi temizle"><span>↺</span><small>Temizle</small></button></div><div className="settings"><div className="colors" aria-label="Renk teması">{themes.map(t=><button key={t.id} type="button" aria-label={t.label} aria-pressed={theme===t.id} onClick={()=>setTheme(t.id)} style={{'--swatch':t.color}}/>)}</div><input maxLength={32} value={message} onChange={e=>setMessage(e.target.value)} placeholder="Bir not ekle..." aria-label="Küreye not ekle"/></div></div></section></main>
}
createRoot(document.getElementById('root')).render(<App/>);
