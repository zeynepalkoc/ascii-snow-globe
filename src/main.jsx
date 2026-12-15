import React, { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { createSnowGlobe } from './renderer';
import './style.css';

const scenes = [{ id:'tree', icon:'♧', label:'Kış köyü' }, { id:'snowman', icon:'☃', label:'Kardan adam' }, { id:'house', icon:'⌂', label:'Dağ evi' }];
const themes = [{id:'midnight', label:'Gece mavisi', color:'#334e77'}, {id:'rose', label:'Gül kurusu', color:'#b67f96'}, {id:'forest', label:'Orman yeşili', color:'#4d7a70'}, {id:'lavender', label:'Lavanta', color:'#9188b5'}];
function App() {
  const [scene,setScene]=useState('tree'), [theme,setTheme]=useState('midnight'), [message,setMessage]=useState(''), [snow,setSnow]=useState(true), [status,setStatus]=useState('Küçük bir kış anısı, sadece sana özel.');
  const canvas=useRef(null), renderer=useRef(null), state=useRef({scene,theme,message,snow});
  state.current={scene,theme,message,snow};
  useEffect(()=>{renderer.current=createSnowGlobe(canvas.current,()=>state.current);return ()=>renderer.current?.destroy()},[]);
  useEffect(()=>{renderer.current?.render()},[scene,theme,message,snow]);
  function shake(){setSnow(true);renderer.current?.shake();setStatus('Karlar havalandı ❄')}
  function save(){renderer.current?.render();canvas.current.toBlob(blob=>{if(!blob){setStatus('Görsel indirilemedi, tekrar dene.');return}const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='ascii-kar-kurem.png';a.click();setTimeout(()=>URL.revokeObjectURL(url),10000);setStatus('Kar küren indiriliyor ✨')},'image/png')}
  return <><header><div className="brand"><span>✳</span> BİR KÜÇÜK KIŞ</div><small>KENDİ KÜÇÜK DÜNYAN</small></header><main className="layout"><div><div className="intro"><div><div className="eyebrow">BİRAZ KAR, BİRAZ HAYAL</div><h1>Kışını bir küreye<br/>sığdır.</h1><p className="lead">Sahneni seç, bir dilek bırak ve karın yağışını izle.</p></div></div><div className="scene"><canvas ref={canvas} id="globe" width="900" height="850" aria-label="Kişiselleştirilebilir kar küresi önizlemesi" onClick={shake}/></div><p className="hint">✳ &nbsp; Küreye dokunarak karları hareketlendirebilirsin.</p></div><aside className="editor"><h2>Senin kar küren</h2><p>Bir kış sahnesi seç ve küçük dünyanı kendine göre düzenle.</p><div className="section"><div className="section-label">01 &nbsp; Sahne <span>Birini seç</span></div><div className="choices">{scenes.map(item=><button key={item.id} type="button" className="choice" aria-pressed={scene===item.id} onClick={()=>setScene(item.id)}><b>{item.icon}</b>{item.label}</button>)}</div></div><div className="section"><div className="section-label">02 &nbsp; Gökyüzü <span>Renk seç</span></div><div className="themes">{themes.map(item=><button key={item.id} type="button" className="theme" aria-label={item.label} aria-pressed={theme===item.id} style={{background:item.color}} onClick={()=>setTheme(item.id)}/>)}</div></div><div className="section"><div className="section-label"><label htmlFor="message">03 &nbsp; Küçük bir not</label><span>İsteğe bağlı</span></div><input id="message" maxLength={32} type="text" placeholder="Mutlu yıllar ✨" autoComplete="off" value={message} onChange={e=>setMessage(e.target.value)}/></div><div className="section switch"><label htmlFor="snow">Kar yağsın</label><input type="checkbox" id="snow" checked={snow} onChange={e=>setSnow(e.target.checked)}/></div><div className="actions"><button type="button" className="shake" onClick={shake}>✳ &nbsp; Karıştır</button><button type="button" className="save" onClick={save}>Küremi indir &nbsp; ↓</button></div><p className="foot" role="status">{status}</p></aside></main></>;
}

createRoot(document.getElementById('root')).render(<App/>);
