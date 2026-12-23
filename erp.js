/* D’Baby Salva · ERP v2 — se carga desde admin.html y usa su sesión de Supabase (sb). */
(()=>{
const COMPRA='Compra de mercadería';
const E={sec:'resumen',per:'7d',mk:'venta',mes:new Date().toLocaleDateString('sv').slice(0,7),cart:[],q:'',pay:'Efectivo',V:[],S:[],P:[],L:[],W:[],po:null};
const m=n=>'S/ '+(+n||0).toLocaleString('es-PE',{minimumFractionDigits:2,maximumFractionDigits:2});
const h=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const sum=(a,f)=>a.reduce((t,x)=>t+f(x),0);
const today=()=>new Date().toLocaleDateString('sv');
const ago=n=>{const d=new Date();d.setDate(d.getDate()-n);return d.toLocaleDateString('sv')};
const PAYS=['Efectivo','Yape','Plin','Tarjeta'],PAYF=['Efectivo','Yape'];
const lbl=c=>({'Venta manual':'Venta en el puesto','Venta web':'Venta en la página'}[c]||c);
const chan=x=>x.s==='web'?'Venta en la página':((x.k==='ingreso'&&x.s!=='manual')||x.c==='Venta manual'||x.c==='Venta web')?'Venta en el puesto':x.c;
const sp=n=>{const a=String(n||'').split(' · '),l=a[a.length-1];return PAYS.includes(l)?[a.slice(0,-1).join(' · '),l]:[String(n||''),'']};
const vn=v=>v?(v.products?.name||'Producto')+' · '+v.size+' · '+v.color:'(eliminado)';
const css=document.createElement('style');
css.textContent=`.eseg{display:flex;gap:6px;overflow-x:auto;margin:6px 0 14px;scrollbar-width:none}.eseg button{border:1px solid var(--bd);background:#fff;border-radius:999px;padding:7px 14px;font-weight:600;white-space:nowrap}.eseg button[aria-pressed=true]{background:var(--sf);color:var(--pd);border-color:var(--pl)}.ek{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:12px}.ek div{background:var(--sf);border-radius:14px;padding:12px}.ek small{color:var(--mu)}.ek b{display:block;font-size:1.2rem;color:var(--pd)}.ek .hi{background:#EAF6ED}.ek .hi b{color:#3d7a4d}.etag{display:inline-block;border-radius:999px;padding:2px 10px;font-size:.8rem;font-weight:700}.eok{background:#EAF6ED;color:#4E8D5E}.ew{background:#FDF5E6;color:#9a6a1c}.ee{background:#FDECEC;color:#C85A5A}.eq{display:flex;align-items:center;gap:8px}.eq button{width:32px;height:32px;border-radius:9px;border:1px solid var(--bd);background:#fff;font-size:1.1rem}.e2{display:grid;grid-template-columns:1fr 1fr;gap:10px}.ebar{display:flex;gap:6px;margin:8px 0}.ecol{flex:1;text-align:center;font-size:.72rem;color:var(--mu)}.ebp{display:flex;align-items:flex-end;justify-content:center;gap:2px;height:100px}.ebp i{display:block;width:45%;border-radius:5px 5px 0 0;min-height:2px}dialog#edlg{border:0;border-radius:20px;padding:0;width:92%;max-width:440px;background:var(--bg,#FDFCFF);color:inherit}dialog#edlg::backdrop{background:rgba(38,33,56,.5)}#edlg label{display:block;margin:8px 0;font-size:.85rem}#edlg input,#edlg select,.ei{width:100%}.ev{cursor:pointer}.ecp{width:90px}`;
document.head.append(css);
const css2=document.createElement('style');
css2.textContent=`.enav{display:grid;grid-template-columns:repeat(5,1fr);gap:6px;margin:2px 0 16px}.enav button{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;border:1px solid var(--bd);background:#fff;border-radius:14px;padding:8px 2px;font-size:.72rem;font-weight:700;color:var(--mu);min-height:58px}.enav button span{font-size:1.25rem;line-height:1}.enav button[aria-pressed=true]{background:var(--sf);color:var(--pd);border-color:var(--pl);box-shadow:0 4px 12px rgba(74,63,122,.1)}
.eh{margin:0 0 12px}.eh h1{font-size:1.5rem;margin:0}.eh p{margin:2px 0 0;font-size:.9rem}
.eqa{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-bottom:14px}.eqa button{display:flex;flex-direction:column;align-items:center;gap:4px;border:0;border-radius:16px;padding:12px 4px;font-weight:700;font-size:.82rem;background:var(--sf);color:var(--pd)}.eqa button span{font-size:1.4rem}.eqa button.pri{background:linear-gradient(135deg,#9B90D7,#8E84C8);color:#fff;box-shadow:0 6px 16px rgba(74,63,122,.2)}
.ehero{border-radius:20px;padding:18px;margin-bottom:12px;background:linear-gradient(135deg,#EAF6ED,#F4FAEA);border:1px solid #cfe6d4}.ehero>small{color:#4E7A5B;font-weight:600}.ehero>b{display:block;font-size:2rem;color:#3d7a4d;font-family:Fredoka,system-ui,sans-serif}.ehero.neg{background:linear-gradient(135deg,#FDECEC,#FFF6F0);border-color:#f0c9c9}.ehero.neg>b{color:#C85A5A}.ehero.neg>small{color:#A43F3F}
.eeq{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin-top:12px}.eeq div{background:rgba(255,255,255,.75);border-radius:12px;padding:8px 4px;text-align:center}.eeq small{display:block;color:var(--mu);font-size:.7rem;font-weight:600}.eeq i{font-style:normal;font-weight:700;color:var(--pd);font-size:.92rem}
.esh{display:flex;justify-content:space-between;align-items:center;gap:10px;margin:22px 0 10px}.esh h2{margin:0;font-size:1.25rem}
.est{display:grid;gap:8px;margin-bottom:6px}.est div{display:flex;gap:10px;align-items:center;background:var(--sf);border-radius:14px;padding:10px 12px;font-size:.9rem}.est em{flex:none;width:26px;height:26px;border-radius:50%;background:var(--p);color:#fff;font-style:normal;font-weight:700;display:grid;place-items:center}
.emv{display:grid;grid-template-columns:40px 1fr auto;gap:10px;align-items:center}.emi{width:40px;height:40px;border-radius:50%;display:grid;place-items:center;font-size:1.2rem;font-weight:700}.emi.in{background:#EAF6ED;color:#4E8D5E}.emi.out{background:#FDECEC;color:#C85A5A}.ema{grid-column:1/-1;display:flex;gap:8px;justify-content:flex-end}.ema .ib{margin:0;padding:5px 14px;font-size:.85rem}
.mseg{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin:10px 0 6px}.mseg button{border:1px solid var(--bd);background:#fff;border-radius:14px;padding:10px 2px;font-weight:700;font-size:.8rem;display:flex;flex-direction:column;gap:2px;align-items:center}.mseg button span{font-size:1.3rem}.mseg button[aria-pressed=true]{background:var(--sf);border-color:var(--p);color:var(--pd)}
.efab{display:none;position:fixed;right:16px;bottom:calc(88px + env(safe-area-inset-bottom,0px));z-index:19;border:0;border-radius:999px;padding:14px 20px;font-weight:700;font-size:1rem;color:#fff;background:linear-gradient(135deg,#9B90D7,#8E84C8);box-shadow:0 10px 24px rgba(74,63,122,.35);align-items:center;gap:6px}.efab:active{transform:scale(.96)}body[data-tab=erp] .efab{display:flex}body[data-tab=erp] main{padding-bottom:calc(170px + env(safe-area-inset-bottom,0px))}`;
document.head.append(css2);
const css3=document.createElement('style');
css3.textContent=`.efab{width:56px;height:56px;padding:0!important;justify-content:center;font-size:1.7rem!important}body[data-tab=erp]:not([data-sec=resumen]):not([data-sec=cuentas]) .efab{display:none}
.ehero>b,.ek b,.eeq i,.emr>b{font-variant-numeric:tabular-nums}
.enx{background:#FFF8E8;border:1px solid #f0dfb5;border-radius:16px;padding:12px 14px;margin-bottom:12px}.enx p{margin:4px 0 8px}
.hn{display:block;font-size:.72rem;font-weight:400;color:var(--mu);margin-top:2px}.ev2{font-size:.65rem;color:var(--pd);min-height:14px;font-weight:700}
.edh{display:flex;justify-content:space-between;align-items:baseline;margin:16px 2px 6px;color:var(--mu);font-size:.85rem}.edh b{color:var(--pd);text-transform:capitalize;font-size:.95rem}
.emr{display:grid;grid-template-columns:36px 1fr auto;gap:10px;align-items:center;padding:10px 12px;margin-bottom:6px;cursor:pointer}.emr .emi{width:36px;height:36px;font-size:1rem}.emt b{display:block;overflow:hidden;text-overflow:ellipsis}.emt b::first-letter{text-transform:uppercase}.emt small{color:var(--mu)}`;
document.head.append(css3);
const css4=document.createElement('style');css4.textContent=`.emw{max-width:760px;margin:0 auto}.etag.el{background:#ECE9F7;color:#4A3F7A}.emr2{padding:0;margin-bottom:8px;overflow:hidden}.emh{display:grid;grid-template-columns:40px minmax(0,1fr) auto 44px;gap:10px;align-items:center;padding:12px;cursor:pointer}.emh .emi{width:40px;height:40px}.emt b{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.emt b::first-letter{text-transform:uppercase}.emt .etag{margin-top:4px;display:inline-block}.emt small{color:var(--mu)}.emamt{text-align:right;font-variant-numeric:tabular-nums;white-space:nowrap}.emamt b{display:block}.ech{display:block;font-style:normal;color:var(--mu);line-height:.8;transition:transform .2s var(--ease-out,ease)}.emr2.open .ech{transform:rotate(180deg)}.emk{border:0;background:none;width:44px;height:44px;margin:-6px -8px -6px 0;border-radius:50%;font-size:1.3rem;line-height:1;color:var(--mu);padding:0}.emk:active{background:var(--sf)}.emd{display:none;padding:2px 14px 12px 14px;border-top:1px dashed var(--bd)}.emr2.open .emd{display:block}.emd .rw{padding:5px 0;gap:12px}.emd .rw b{text-align:right}@media(min-width:760px){#eml{display:grid;grid-template-columns:1fr 1fr;gap:0 12px;align-items:start}#eml>.edh,#eml>.card.mu{grid-column:1/-1}}`;document.head.append(css4);
const xl=()=>window.XLSX?Promise.resolve(window.XLSX):new Promise((res,rej)=>{const t=document.createElement('script');t.src='https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js';t.onload=()=>res(window.XLSX);t.onerror=()=>rej(new Error('No cargó la librería de Excel'));document.head.append(t)});
const pg=async mk=>{let o=[],i=0;for(;;){const{data,error}=await mk().range(i,i+999);if(error)throw error;o=o.concat(data);if(data.length<1000)return o;i+=1000}};
const fab=document.createElement('button');fab.className='efab';fab.type='button';fab.dataset.e='newm';fab.setAttribute('aria-label','Registrar movimiento');fab.innerHTML='<span aria-hidden="true">＋</span>';fab.title='Registrar movimiento';document.body.append(fab);
const dg=document.createElement('dialog');dg.id='edlg';document.body.append(dg);
const open=x=>{dg.innerHTML='<div class="sh">'+x+'</div>';if(!dg.open)dg.showModal()};
const opts=(a,f,sel)=>a.map(x=>`<option value="${x.id}"${x.id===sel?' selected':''}>${h(f(x))}</option>`).join('');

async function load(){
 const r=await Promise.all([
  sb.from('product_variants').select('id,product_id,size,color,price,stock,cost,min_stock,products(name)'),
  sb.from('suppliers').select('*').order('name'),
  sb.from('purchases').select('*,suppliers(name),purchase_items(*)').order('created_at',{ascending:false}).limit(100),
  sb.from('ledger').select('*').order('entry_date',{ascending:false}).order('created_at',{ascending:false}).limit(1000),
  sb.from('orders').select('id,code,subtotal,total,status,created_at,order_items(variant_id,quantity)').in('status',['pagado','preparando','enviado','entregado']).order('created_at',{ascending:false}).limit(1000),
  sb.from('store_settings').select('erp_closed_at').eq('id',1).maybeSingle(),
  sb.from('categories').select('id,name').order('sort_order')]);
 const bad=r.slice(0,5).find(x=>x.error);if(bad)return bad.error;
 E.cut=r[5].data?.erp_closed_at||null;E.C=r[6]?.data||[];
 [E.V,E.S,E.P,E.L,E.W]=r.slice(0,5).map(x=>x.data);
 if(E.cut)E.W=E.W.filter(o=>o.created_at>E.cut);E.V.sort((a,b)=>vn(a).localeCompare(vn(b)));return null;
}
const vcost=id=>E.V.find(v=>v.id===id)?.cost||0;
const all=()=>[...E.L.map(l=>({d:l.entry_date,k:l.kind,c:l.category,a:+l.amount,x:+l.cost||0,n:l.note||'',s:l.source,id:l.id,sid:l.source_id})),
 ...E.W.map(o=>({d:o.created_at.slice(0,10),k:'ingreso',c:'Venta web',a:+o.subtotal,x:sum(o.order_items||[],i=>i.quantity*vcost(i.variant_id)),n:o.code||'',s:'web',id:o.id}))];
const ent=f=>all().filter(x=>f(x.d)).sort((a,b)=>b.d.localeCompare(a.d));
const calc=e=>{const i=e.filter(x=>x.k==='ingreso'),v=sum(i,x=>x.a),c=sum(i,x=>x.x),g=sum(e.filter(x=>x.k==='gasto'&&x.c!==COMPRA),x=>x.a);
 return{v,c,b:v-c,g,n:v-c-g,comp:sum(e.filter(x=>x.c===COMPRA),x=>x.a)}};
const stag=v=>v.stock<=0?'<span class="etag ee">Agotado</span>':v.stock<=v.min_stock?`<span class="etag ew">Pocas: ${v.stock}</span>`:`<span class="etag eok">${v.stock}</span>`;
const bars=o=>{const mx=Math.max(1,...Object.values(o));return Object.entries(o).map(([n,a])=>`<div style="margin:8px 0"><div class="rw"><span>${h(n)}</span><b>${m(a)}</b></div><div style="height:8px;border-radius:9px;background:#B8B0E2;width:${Math.max(2,a/mx*100)}%"></div></div>`).join('')||'<p class="mu">Sin datos en este periodo.</p>'};

const SEC=[['resumen','📊','Resumen','Cómo va tu negocio'],['cuentas','🧾','Movimientos','Todo lo que entra y sale'],['compras','🚚','Compras','Pedidos a tus proveedores'],['inventario','📦','Prendas','Stock, costos y precios'],['ventas','🛒','Vender','Toca una prenda para venderla']];
function draw(){
 const s=SEC.find(x=>x[0]===E.sec)||SEC[0];
 $('#v').innerHTML='<div class="enav">'+SEC.map(([k,i,n])=>k==='ventas'?'<button data-e="newm" aria-label="Nuevo movimiento"><span></span></button>':`<button data-e="sec" data-k="${k}" aria-pressed="${E.sec===k}"><span>${i}</span>${n}</button>`).join('')+`</div><div class="eh"><h1>${s[2]}</h1><p class="mu">${s[3]}</p></div><div id="es"></div>`;
 document.body.dataset.sec=E.sec;X[E.sec]();
}
async function reload(sec){const e=await load();if(e)return toast(e.message,1);if(sec)E.sec=sec;draw()}
const X={};

const payCard=()=>{const t=today(),o={};
 ent(d=>d===t).filter(x=>x.k==='ingreso'&&(x.s==='web'||x.s==='venta'||x.c==='Venta manual')).forEach(x=>{const py=x.s==='web'?'Yape':(sp(x.n)[1]||'Sin indicar');o[py]=(o[py]||0)+x.a});
 const ks=[...PAYF,...Object.keys(o).filter(k=>!PAYF.includes(k))];
 return `<div class="esh"><h2>💵 Entró hoy</h2></div><div class="card">${ks.map(k=>`<div class="rw" style="margin:6px 0"><span>${k==='Efectivo'?'💵':k==='Yape'?'📱':'•'} ${h(k)}</span><b>${m(o[k]||0)}</b></div>`).join('')}<p class="mu" style="margin:8px 0 0;font-size:.78rem">Solo ventas de hoy. Las de la página cuentan como Yape.</p></div>`};
const restock=low=>{if(!low.length)return'';
 const rs=sold(d=>d>=ago(13)),u=v=>sum(rs.filter(r=>same(ck(r.n),ck(vn(v)))),r=>r.q),
  L=low.map(v=>({v,u:u(v)})).sort((a,b)=>b.u-a.u||a.v.stock-b.v.stock);
 return `<div class="esh"><h2>🔁 Conviene reponer</h2></div><div class="card ev" data-e="sec" data-k="inventario">${L.slice(0,4).map(({v,u})=>`<div class="rw" style="margin:8px 0"><span>${h(vn(v))}<small class="mu" style="display:block">${u?`Vendiste ${u} en 14 días`:'Sin ventas recientes'}</small></span>${stag(v)}</div>`).join('')}<p class="mu" style="margin:8px 0 0;font-size:.78rem">${low.length>4?`${low.length-4} más · `:''}Toca para ver en Prendas.</p></div>`};

X.resumen=()=>{
 const t=today(),a=ent(()=>true),k=calc(a.filter(x=>x.d===t)),
  bd=[...Array(7)].map((_,i)=>ago(6-i)).map(d=>({d,...calc(a.filter(x=>x.d===d))})),mx=Math.max(1,...bd.map(x=>x.v)),
  low=E.V.filter(v=>v.stock<=v.min_stock),nocost=E.V.filter(v=>v.stock>0&&!(v.cost>0)).length,
  cur=sum(bd,x=>x.v),pw=calc(a.filter(x=>x.d>=ago(13)&&x.d<=ago(7))).v,best=bd.reduce((p,c)=>c.v>p.v?c:p),
  wd=d=>new Date(d+'T12:00').toLocaleDateString('es-PE',{weekday:'long'}),
  ins=cur?(best.v?`Tu mejor día fue el <b>${wd(best.d)}</b> con ${m(best.v)}. `:'')+(pw?(cur>=pw?'↑ ':'↓ ')+Math.abs(Math.round((cur-pw)/pw*100))+'% frente a la semana anterior.':''):'Todavía no hay ventas esta semana. Registra una y aquí verás tu avance.',
  neg=k.n<0;
 $('#es').innerHTML=`<div class="eqa"><button class="pri" data-e="sec" data-k="ventas"><span>🛒</span>Vender</button><button data-e="newm" data-k="gasto"><span>💸</span>Anotar gasto</button><button data-e="sec" data-k="compras"><span>🚚</span>Reponer</button></div>`+
 `<div class="ehero${neg?' neg':''}"><small>Ganancia neta · hoy</small><b>${m(k.n)}</b><div class="eeq"><div><small>Vendiste</small><i>${m(k.v)}</i></div><div><small>− Costo prendas</small><i>${m(k.c)}</i></div><div><small>− Gastos</small><i>${m(k.g)}</i></div></div></div>`+
 `<div class="ek"><div><small>💰 Vendiste esta semana</small><b>${m(cur)}</b><small>${pw?(cur>=pw?'↑ ':'↓ ')+Math.abs(Math.round((cur-pw)/pw*100))+'% '+(cur>=pw?'más':'menos')+' que la semana pasada':'Aún no hay semana pasada para comparar'}</small></div><div class="hi"><small>🌱 Te quedó de ganancia</small><b>${m(sum(bd,x=>x.b))}</b><small>Lo vendido menos lo que costaron las prendas. Aún sin gastos.</small></div></div><h2>Cada día de esta semana</h2><div class="card"><div class="ebar">${bd.map(x=>`<div class="ecol"><div class="ev2">${x.v?Math.round(x.v):''}</div><div class="ebp"><i style="height:${x.v/mx*100}px;background:#8E84C8"></i><i style="height:${Math.max(0,x.b)/mx*100}px;background:#9ec04a"></i></div>${new Date(x.d+'T12:00').toLocaleDateString('es-PE',{weekday:'short'})}</div>`).join('')}</div><div class="mu"><span style="color:#8E84C8">■</span> Lo que vendiste · <span style="color:#9ec04a">■</span> Lo que ganaste<br>El número de arriba es lo vendido ese día, en soles.</div><p style="margin:8px 0 0">${ins}</p></div>`+
 `<div class="esh"><h2>📈 Lo que más sale</h2></div><div class="card">${rankH(rank(d=>d>=ago(6)),5)}</div>`+payCard()+restock(low)+
 (nocost?`<div class="alert">⚠️ ${nocost} prenda(s) con stock no tienen <b>costo</b>: la ganancia sale inflada.<br><button class="btn s" style="margin-top:8px" data-e="nocost">Cargar costos ahora</button></div>`:'')+
 '<p class="mu" style="text-align:center;font-size:.7rem;margin-top:18px">Versión 19-dic · i</p>';
};

X.ventas=()=>{
 $('#es').innerHTML='<input id="eq" class="ei" placeholder="Buscar prenda, talla o color…" value="'+h(E.q)+'"><div id="el" style="margin-top:10px"></div><h2>Carrito</h2><div id="ec"></div>';
 $('#eq').oninput=e=>{E.q=e.target.value;vlist()};vlist();vcart();
 if(!E.img)sb.from('product_images').select('product_id,url,sort_order').order('sort_order').then(({data})=>{if(!data)return;E.img={};data.forEach(x=>E.img[x.product_id]??=x.url);if($('#el'))vlist()});
};
function vlist(){
 const q=nk(E.q),G=new Map();
 E.V.filter(v=>v.stock>0&&nk(vn(v)).includes(q)).forEach(v=>{if(!G.has(v.product_id))G.set(v.product_id,[]);G.get(v.product_id).push(v)});
 const all=[...G],top=all.slice(0,30);
 $('#el').innerHTML=top.map(([pid,vs])=>{const n=vs[0].products?.name||'Producto',img=E.img?.[pid],
  one=vs.every(v=>+v.price===+vs[0].price);
  return `<div class="card vp"><div class="vph">${img?`<img src="${h(img)}" alt="" loading="lazy">`:'<i>👕</i>'}<div><b>${h(n)}</b><div class="mu">${one?m(vs[0].price):'Precio según talla'}</div></div></div><div class="vps">${vs.map(v=>{const c=E.cart.find(x=>x.id===v.id);
   return `<button type="button" data-e="add" data-id="${v.id}" class="${c?'on':''}"><b>${h(v.size)} · ${h(v.color)}</b><small>${one?'':m(v.price)+' · '}${c?c.q+' de '+v.stock+' en carrito':'quedan '+v.stock}</small></button>`}).join('')}</div></div>`}).join('')
  +(all.length>top.length?'<p class="mu">Hay más prendas: escribe en el buscador.</p>':'')||'<p class="mu">Sin resultados.</p>';
}
function vcart(){
 const tot=sum(E.cart,c=>c.q*c.p),gan=sum(E.cart,c=>c.q*(c.p-vcost(c.id)));
 $('#ec').innerHTML=E.cart.length?E.cart.map(c=>{const v=E.V.find(x=>x.id===c.id);return `<div class="card rw"><div><b>${h(vn(v))}</b><div class="mu">Precio <input class="ecp" type="number" step="0.01" min="0" data-id="${c.id}" value="${c.p}"></div></div><div class="eq"><button data-e="qty" data-id="${c.id}" data-d="-1">−</button><b>${c.q}</b><button data-e="qty" data-id="${c.id}" data-d="1">+</button></div></div>`}).join('')+
  `<label>Forma de pago<select id="epay">${PAYF.map(p=>`<option${p===E.pay?' selected':''}>${p}</option>`).join('')}</select></label><div class="mu" style="margin-bottom:8px">Ganancia estimada: <b>${m(gan)}</b></div><button class="btn" style="width:100%" data-e="sell">Cobrar ${m(tot)}</button><button type="button" class="vercar" onclick="document.getElementById('ec').scrollIntoView({behavior:'smooth'})">Ver carrito (${sum(E.cart,c=>c.q)}) · ${m(tot)}</button>`:'<div class="card mu">Toca una prenda para agregarla. Puedes cambiar el precio si negocias.</div>';
}

X.inventario=()=>{
 const ag=E.V.filter(v=>v.stock<=0).length,po=E.V.filter(v=>v.stock>0&&v.stock<=v.min_stock).length;
 $('#es').innerHTML=`<div class="eseg">${[['todos','📦 '+E.V.length+' prendas'],['pocas','⚠️ '+po+' con pocas'],['agotadas','⛔ '+ag+' agotadas'],['nocost','💲 '+E.V.filter(v=>v.stock>0&&!(v.cost>0)).length+' sin costo']].map(([k,n])=>`<button data-e="inf" data-k="${k}" aria-pressed="${(E.f||'todos')===k}">${n}</button>`).join('')}</div><button class="btn s" data-e="invadd" style="margin:0 0 8px">➕ Agregar prenda</button><p class="mu" style="margin:6px 0 10px">Toca una prenda o usa ✏️ Editar y 🗑 Eliminar.</p>`+'<input id="eq" class="ei" placeholder="Buscar…" value="'+h(E.q)+'"><div id="el" style="margin-top:10px"></div>';
 const f=()=>{$('#el').innerHTML=E.V.filter(v=>vn(v).toLowerCase().includes(E.q.toLowerCase())&&({pocas:v.stock>0&&v.stock<=v.min_stock,agotadas:v.stock<=0,nocost:v.stock>0&&!(v.cost>0)}[E.f]??true)).map(v=>`<div class="card ev" data-e="inv" data-id="${v.id}"><div class="rw"><div><b>${h(vn(v))}</b><div class="mu">Venta ${m(v.price)} · ${v.cost>0?'Costo '+m(v.cost):'<b style="color:#9a6a1c">Falta costo</b>'} · Mín. ${v.min_stock}</div></div>${stag(v)}</div><div class="rw" style="justify-content:flex-start;gap:8px;margin-top:10px"><button class="btn ghost s" data-e="inv" data-id="${v.id}">✏️ Editar</button><button class="btn danger s" data-e="invdel" data-id="${v.id}">🗑 Eliminar</button></div></div>`).join('')||'<p class="mu">Aún no hay prendas. Usa ➕ Agregar prenda o la pestaña Productos.</p>'};
 $('#eq').oninput=e=>{E.q=e.target.value;f()};f();
};

X.compras=()=>{
 $('#es').innerHTML=`<div class="est"><div><em>1</em><span>Agrega a tu <b>casero</b> o proveedor</span></div><div><em>2</em><span>Cuando compres, anota <b>qué prendas</b> y a qué <b>precio por mayor</b></span></div><div><em>3</em><span>Al guardar, el <b>stock sube solo</b> y el gasto queda en Cuentas</span></div></div>`+
 `<div class="esh"><h2>Compras de mercadería</h2><button class="btn s" data-e="newp">+ Nueva compra</button></div>`+
 (()=>{const mk=today().slice(0,7),mc=E.P.filter(p=>p.status==='recibida'&&String(p.created_at).startsWith(mk));
  return `<div class="card"><div class="rw"><span>Compraste este mes</span><b>${m(sum(mc,p=>+p.total||0))}</b></div><div class="mu">${mc.length} compra(s) · ${sum(mc.flatMap(p=>p.purchase_items||[]),i=>i.qty)} prendas</div></div>`})()+
 (E.P.map(p=>`<div class="card"><div class="rw"><b>${h(p.suppliers?.name||'Sin proveedor')}</b><span class="etag ${p.status==='recibida'?'eok':p.status==='cancelada'?'ee':'ew'}">${p.status==='recibida'?'comprada':p.status==='pendiente'?'por recibir':p.status}</span></div><div class="mu">${p.created_at.slice(0,10)} · ${m(p.total)}</div>`+
  p.purchase_items.map(i=>`<div class="mu">• ${i.qty} × ${h(vn(E.V.find(v=>v.id===i.variant_id)))} @ ${m(i.unit_cost)}</div>`).join('')+
  (p.status==='pendiente'?`<div class="rw" style="margin-top:10px"><button class="btn s" data-e="recv" data-id="${p.id}">Recibir</button><button class="ib" data-e="cancp" data-id="${p.id}">Cancelar</button></div>`:p.status==='cancelada'?`<div class="rw" style="margin-top:10px"><span></span><button class="ib" data-e="purdel" data-id="${p.id}" style="color:#C85A5A">🗑 Eliminar</button></div>`:'')+'</div>').join('')||'<div class="card mu">Aún no hay compras.</div>')+
 `<div class="esh"><h2>Proveedores</h2><button class="btn s" data-e="newsup">+ Proveedor</button></div>`+
 (E.S.map(s=>{const a=(u,t)=>{const x=URLN(u);return x?`<a class="btn s ghost" href="${h(x)}" target="_blank" rel="noopener noreferrer" style="flex:0 0 auto;display:inline-flex;align-items:center;text-decoration:none">${t}</a>`:''},ln=a(s.maps_url,'📍 Mapa')+a(s.link,'🔗 Enlace');
  return `<div class="card"><div class="rw"><b>${h(s.name)}</b><button class="ib" data-e="supe" data-id="${h(s.id)}" aria-label="Editar proveedor">✏️</button></div>${s.phone?`<div class="mu">${h(s.phone)}</div>`:''}<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px">${ln||'<span class="mu" style="font-size:.8rem">Sin enlaces · toca ✏️ para agregarlos</span>'}</div></div>`}).join('')||'<div class="card mu">Agrega tu primer proveedor.</div>');
};

const closeCard=()=>`<button class="btn ghost" style="width:100%;margin-top:18px" data-e="dlx">⬇️ Descargar Excel (no borra nada)</button><div class="card" style="margin-top:14px;border-color:#f0c9c9"><h2 style="margin:0 0 6px">🧹 Cerrar la semana</h2><p class="mu" style="margin:0 0 12px">Descarga todo en Excel y después borra tus ventas, gastos y compras para empezar de nuevo. Tus prendas y su stock se quedan igual.</p>${E.cut?`<p class="mu" style="font-size:.8rem;margin:0 0 12px">Último cierre: ${new Date(E.cut).toLocaleDateString('es-PE',{weekday:'long',day:'numeric',month:'short'})}</p>`:''}<button class="btn" style="width:100%;background:#C85A5A" data-e="closew">Exportar y empezar de nuevo</button></div>`;
const ORIG={manual:'Anotado a mano',venta:'Registrado en Vender',web:'Tienda web',compra:'Compra recibida'};
const mdesc=x=>{const out=x.k==='gasto',man=x.c==='Venta manual',[pr,py]=sp(x.n),
 ti=man?(pr||'Venta en el puesto'):(x.s==='web'?'Pedido '+(x.n||'web'):lbl(x.c)),
 gan=x.k==='ingreso'&&(x.x>0||x.c.startsWith('Venta')),
 tag=out?['Gasto','ee']:x.s==='web'?['Venta web','el']:(gan||x.s==='venta')?['Venta puesto','eok']:['Ingreso','el'],
 sub=man?(py||''):(chan(x)!==x.c?chan(x)+(x.n&&x.s!=='web'?' · '+x.n:''):(x.n||'')),
 det=[['Fecha',new Date(x.d+'T12:00').toLocaleDateString('es-PE',{weekday:'long',day:'numeric',month:'long',year:'numeric'})],['Tipo',out?'Gasto':'Ingreso'],['Categoría',lbl(x.c)]];
 if(py)det.push(['Forma de pago',py]);
 const dt=man?pr:x.n;if(dt)det.push(['Detalle',dt]);
 if(x.k==='ingreso'&&x.x>0)det.push(['Costo de prendas',m(x.x)]);
 if(gan)det.push(['Ganancia',m(x.a-x.x)]);
 det.push(['Origen',ORIG[x.s]||'Automático']);
 return{out,ti,tag,sub,det,gan}};
const mrowH=x=>{const d=mdesc(x);
 return `<div class="card emr2" data-key="${h(x.id)}"><div class="emh" data-e="mtog"><div class="emi ${d.out?'out':'in'}" aria-hidden="true">${d.out?'↓':'↑'}</div><div class="emt"><b>${h(d.ti)}</b><span class="etag ${d.tag[1]}">${d.tag[0]}</span>${d.sub?` <small>${h(d.sub)}</small>`:''}</div><div class="emamt"><b style="color:${d.out?'#C85A5A':'#4E8D5E'}">${d.out?'−':'+'}${m(x.a)}</b><i class="ech" aria-hidden="true">⌄</i></div><button type="button" class="emk" aria-label="Más opciones" data-e="mmenu" data-id="${h(x.id)}" data-s="${h(x.s)}" data-sid="${h(x.sid||'')}" data-t="${h(d.ti)}">⋮</button></div><div class="emd">${d.det.map(([a,b])=>`<div class="rw"><span class="mu">${a}</span><b>${h(b)}</b></div>`).join('')}</div></div>`};
function mlist(){
 const mf=E.mf||'todos',q=(E.mq||'').trim().toLowerCase(),
  e=ent(d=>d.startsWith(E.mes)).filter(x=>(mf==='todos'||x.k===mf)&&(!q||[mdesc(x).ti,mdesc(x).sub,x.c,x.n,x.a].join(' ').toLowerCase().includes(q)));
 if(!e.length){$('#eml').innerHTML=`<div class="card mu">${q?'No encontré movimientos con esa búsqueda.':'Sin movimientos para mostrar. Toca <b>＋</b> para anotar uno.'}</div>`;return}
 const g={};e.forEach(x=>(g[x.d]=g[x.d]||[]).push(x));
 $('#eml').innerHTML=Object.keys(g).sort().reverse().map(d=>{const L=g[d],net=sum(L,x=>x.k==='gasto'?-x.a:x.a),
  lab=d===today()?'Hoy':d===ago(1)?'Ayer':new Date(d+'T12:00').toLocaleDateString('es-PE',{weekday:'long',day:'numeric',month:'short'});
  return `<div class="edh"><b>${lab}</b><span>${L.length} mov. · ${net<0?'−':''}${m(Math.abs(net))}</span></div>`+L.map(mrowH).join('')}).join('');
}
X.cuentas=()=>{
 const mf=E.mf||'todos',e0=ent(d=>d.startsWith(E.mes)),k=calc(e0),neg=k.n<0,
  ms=[...new Set([E.mes,...all().map(x=>x.d.slice(0,7))])].sort().reverse();
 $('#es').innerHTML=`<div class="emw"><select id="emes" class="ei" aria-label="Mes">${ms.map(x=>`<option${x===E.mes?' selected':''}>${x}</option>`).join('')}</select>
 <div class="ehero${neg?' neg':''}" style="margin-top:12px"><small>Ganancia neta del mes${E.cut?' · desde el cierre del '+new Date(E.cut).toLocaleDateString('es-PE',{day:'numeric',month:'short'}):''}</small><b>${m(k.n)}</b><div class="eeq"><div><small>Vendiste</small><i>${m(k.v)}</i></div><div><small>− Costo prendas</small><i>${m(k.c)}</i></div><div><small>− Gastos</small><i>${m(k.g)}</i></div></div></div>
 <div class="ek"><div><small>Ganancia bruta</small><b>${m(k.b)}</b></div><div><small>Compras de mercadería</small><b>${m(k.comp)}</b></div></div>
 <div class="esh"><h2>Movimientos</h2><button class="btn s ghost" data-e="dlx">⬇️ Excel</button></div>
 <input id="emq" class="ei" type="search" placeholder="Buscar por prenda, nota o categoría" value="${h(E.mq||'')}" style="margin-bottom:10px">
 <div class="eseg">${[['todos','Todos'],['ingreso','↑ Ingresos'],['gasto','↓ Gastos']].map(([f,n])=>`<button data-e="mf" data-k="${f}" aria-pressed="${mf===f}">${n}</button>`).join('')}</div>
 <div id="eml"></div>${closeCard()}</div>`;
 $('#emes').onchange=ev=>{E.mes=ev.target.value;X.cuentas()};
 $('#emq').oninput=ev=>{E.mq=ev.target.value;mlist()};
 mlist();
};

/* ── Análisis de prendas y autocompletado que aprende ── */
const nk=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/\s+/g,' ').trim();
const pq=(s,lead)=>{s=String(s||'').trim();let r;if(r=s.match(/^(.*?)\s*×\s*(\d+)$/))return{n:r[1].trim(),q:+r[2]||1};if(lead&&(r=s.match(/^(\d+)\s*[×x]\s*(.+)$/i)))return{n:r[2].trim(),q:+r[1]||1};return{n:s,q:1}};
const MEM='dbs_ac_v1';
const mem=()=>{try{return JSON.parse(localStorage.getItem(MEM))||{}}catch(e){return{}}};
const learn=(sec,name,o)=>{try{const M=mem(),k=nk(name);if(!k)return;M[sec]=M[sec]||{};const e=M[sec][k]||{c:0};M[sec][k]={...e,...o,n:String(name).trim(),c:(e.c||0)+1,t:today()};localStorage.setItem(MEM,JSON.stringify(M))}catch(e){}};
function sug(sec){
 const M=mem()[sec]||{},led={};
 E.L.filter(l=>l.source==='manual'&&(sec==='v'?l.category==='Venta manual':(l.category!=='Venta manual'&&l.kind===(sec==='g'?'gasto':'ingreso')))).forEach(l=>{
  let n,e;if(sec==='v'){const r=pq(sp(l.note)[0]);if(!r.n)return;n=r.n;e={p:+((+l.amount||0)/r.q).toFixed(2),x:+((+l.cost||0)/r.q).toFixed(2)}}else{n=l.category;e={a:+l.amount}}
  const k=nk(n);if(!k)return;
  if(!led[k])led[k]={k,n,c:1,t:l.entry_date,...e};else led[k].c++});
 const o={};
 new Set([...Object.keys(M),...Object.keys(led)]).forEach(k=>{const a=M[k],b=led[k];
  const base=!b?{...a}:!a?{...b}:((a.t||'')>=(b.t||'')?{...b,...a}:{...a,...b});
  o[k]={...base,k,c:Math.max(a?.c||0,b?.c||0)}});
 return Object.values(o).sort((x,y)=>y.c-x.c||String(x.n).localeCompare(y.n));
}
const DEFCAT=['Alquiler del puesto','Pasajes','Almuerzo','Bolsas y empaques','Limpieza','Luz','Publicidad','Sueldos','Otros'];
function sold(f){
 const o=[];
 E.L.filter(l=>l.kind==='ingreso'&&((l.source==='manual'&&l.category==='Venta manual')||l.source==='venta')&&f(l.entry_date)).forEach(l=>{
  const r=pq(sp(l.note)[0],l.source==='venta');if(!r.n)return;
  o.push({n:r.n,k:nk(r.n),q:r.q,a:+l.amount||0,x:+l.cost||0,d:l.entry_date,s:'puesto'})});
 E.W.filter(w=>f(w.created_at.slice(0,10))).forEach(w=>(w.order_items||[]).forEach(i=>{
  const v=E.V.find(x=>x.id===i.variant_id);if(!v)return;const n=vn(v);
  o.push({n,k:nk(n),q:i.quantity,a:i.quantity*(+v.price||0),x:i.quantity*(+v.cost||0),d:w.created_at.slice(0,10),s:'web'})}));
 return o}
const ck=s=>nk(s).replace(/[^a-z0-9]/g,'');
const ALK='dbs_alias_v1';
const alias=()=>{try{return JSON.parse(localStorage.getItem(ALK))||{}}catch(e){return{}}};
const lev=(a,b)=>{const d=[...Array(b.length+1).keys()];for(let i=1;i<=a.length;i++){let p=d[0];d[0]=i;for(let j=1;j<=b.length;j++){const t=d[j];d[j]=Math.min(d[j]+1,d[j-1]+1,p+(a[i-1]===b[j-1]?0:1));p=t}}return d[b.length]};
const same=(a,b)=>{if(a===b)return true;const s=a.length<=b.length?a:b,l=s===a?b:a;
 if(s.length>=10&&l.startsWith(s))return true;
 if(s.length>=8&&Math.abs(a.length-b.length)<=1&&lev(a,b)<=1)return true;return false};
function groups(f){
 const al=alias(),G=[],rows={};
 sold(f).forEach(x=>{const r=rows[x.k]=rows[x.k]||{n:x.n,k:x.k,q:0,a:0,x:0,t:0};r.q+=x.q;r.a+=x.a;r.x+=x.x;r.t++});
 Object.values(rows).sort((a,b)=>b.q-a.q).forEach(r=>{
  const nm=al[r.k]||r.n,c=ck(nm);let g=G.find(y=>same(y.c,c));
  if(!g){g={n:nm,c,q:0,a:0,x:0,t:0,ks:[]};G.push(g)}
  g.q+=r.q;g.a+=r.a;g.x+=r.x;g.t+=r.t;g.ks.push(r.k)});
 const of={};G.forEach(g=>g.ks.forEach(k=>of[k]=g.n));
 return{list:G.sort((a,b)=>b.q-a.q||b.a-a.a),of}}
const rank=f=>groups(f).list;
const rankH=(r,n=8)=>{E.rk=r;if(!r.length)return'<p class="mu" style="margin:0">Aún no hay ventas con nombre de prenda en los últimos 7 días.</p>';const mx=Math.max(1,...r.map(x=>x.q));
 return r.slice(0,n).map((x,i)=>`<div class="ev" data-e="rkm" data-i="${i}" style="margin:8px 0"><div class="rw"><span>${i+1}. ${h(x.n)}</span><b>${x.q} u.</b></div><div style="height:8px;border-radius:9px;background:#B8B0E2;width:${Math.max(3,x.q/mx*100)}%"></div></div>`).join('')
 +'<p class="mu" style="margin:10px 0 0;font-size:.78rem">Últimos 7 días, puesto y página; el detalle completo va en el Excel. Toca una prenda para unirla con otra si es la misma escrita distinto.'+(Object.keys(alias()).length?' <u data-e="rkx" style="cursor:pointer">Deshacer uniones</u>':'')+'</p>'};
const autofill=t=>{
 if(t.id==='mn'&&E.mk==='venta'){const e=sug('v').find(s=>s.k===nk(t.value));if(!e)return;
  const p=$('#mp'),x=$('#mx');
  if(p&&e.p&&(!p.value||p.dataset.au)){p.value=e.p;p.dataset.au=1}
  if(x&&e.x&&(!x.value||x.dataset.au)){x.value=e.x;x.dataset.au=1}
  p&&p.dispatchEvent(new Event('input',{bubbles:true}))}
 else if(t.id==='mc'&&E.mk!=='venta'){const e=sug(E.mk==='gasto'?'g':'i').find(s=>s.k===nk(t.value)),a=$('#ma');
  if(e&&e.a&&a&&(!a.value||a.dataset.au)){a.value=e.a;a.dataset.au=1}}
 if(['mp','mx','ma'].includes(t.id)&&t.isTrusted)delete t.dataset.au};

async function exportXlsx(until){
 const X0=await xl();
 const[V,L,P,W]=await Promise.all([
  pg(()=>sb.from('product_variants').select('id,product_id,size,color,price,stock,cost,min_stock,products(name)').order('id')),
  pg(()=>sb.from('ledger').select('*').lte('created_at',until).order('created_at')),
  pg(()=>sb.from('purchases').select('*,suppliers(name),purchase_items(*)').lte('created_at',until).order('created_at')),
  pg(()=>{let q=sb.from('orders').select('id,code,subtotal,total,status,created_at,order_items(variant_id,quantity)').in('status',['pagado','preparando','enviado','entregado']).lte('created_at',until).order('created_at');return E.cut?q.gt('created_at',E.cut):q})]);
 V.sort((a,b)=>vn(a).localeCompare(vn(b)));E.V=V;E.L=L;E.P=P;E.W=W;
 const a=all().sort((x,y)=>x.d.localeCompare(y.d)),k=calc(a),desde=E.cut?E.cut.slice(0,10):(a[0]?.d||today());
 const sh=(rows,w)=>{const ws=X0.utils.aoa_to_sheet(rows);ws['!cols']=w.map(c=>({wch:c}));return ws};
 const wb=X0.utils.book_new();
 X0.utils.book_append_sheet(wb,sh([['D’Baby Salva · Cierre de semana'],['Desde',desde],['Hasta',today()],[],['Vendiste',k.v],['Costo de prendas',k.c],['Ganancia bruta',k.b],['Gastos',k.g],['Ganancia neta',k.n],['Compras de mercadería (referencia)',k.comp]],[34,16]),'Resumen');
 X0.utils.book_append_sheet(wb,sh([['Fecha','Tipo','Categoría','Canal','Detalle','Forma de pago','Monto','Costo','Ganancia']].concat(a.map(x=>{const[d,py]=sp(x.n);return[x.d,x.k==='gasto'?'Gasto':'Ingreso',x.c,chan(x),d,py,x.a,x.k==='ingreso'?x.x:'',x.k==='ingreso'?x.a-x.x:'']})),[12,10,24,22,32,14,12,12,12]),'Movimientos');
 const GR=groups(()=>true),R=GR.list,tu=sum(R,x=>x.q)||1;
 X0.utils.book_append_sheet(wb,sh([['Puesto','Prenda','Unidades','Veces vendida','Ventas S/','Costo S/','Ganancia S/','% de unidades']].concat(R.map((x,i)=>[i+1,x.n,x.q,x.t,+x.a.toFixed(2),+x.x.toFixed(2),+(x.a-x.x).toFixed(2),+(x.q/tu*100).toFixed(1)])).concat([[],['Nota: en ventas de la página el monto usa el precio actual de la prenda × unidades.']]),[8,40,10,13,12,12,12,14]),'Más vendidas');
 X0.utils.book_append_sheet(wb,sh([['Fecha','Prenda','Unidades','Monto S/','Costo S/','Canal']].concat(sold(()=>true).sort((p,q)=>p.d.localeCompare(q.d)).map(x=>[x.d,GR.of[x.k]||x.n,x.q,+x.a.toFixed(2),+x.x.toFixed(2),x.s==='web'?'Página':'Puesto'])),[12,40,10,12,12,10]),'Ventas por prenda');
 const cl=[['Fecha','Proveedor','Estado','Total','Detalle']];
 P.forEach(p=>cl.push([p.created_at.slice(0,10),p.suppliers?.name||'',p.status,+p.total,(p.purchase_items||[]).map(i=>i.qty+' × '+vn(V.find(v=>v.id===i.variant_id))+' @ '+m(i.unit_cost)).join(' | ')]));
 X0.utils.book_append_sheet(wb,sh(cl,[12,22,12,12,60]),'Compras');
 X0.utils.book_append_sheet(wb,sh([['Prenda','Stock','Costo','Precio de venta','Stock mínimo']].concat(V.map(v=>[vn(v),v.stock,+v.cost||0,+v.price||0,v.min_stock])),[40,10,10,14,14]),'Stock actual');
 X0.writeFile(wb,'DBabySalva-'+today()+'.xlsx');
}

function mform(){
 const k=E.mk,sel=(v,n)=>`<option value="${v}"${k===v?' selected':''}>${n}</option>`;
 const hint={venta:'Venta hecha en el puesto de una prenda que no está en tu inventario (no baja stock). Si la prenda sí está cargada, usa «Vender».',gasto:'Lo que gastas para atender el puesto: pasajes, almuerzo, bolsas…',ingreso:'Dinero que entra y no es una venta: aporte, préstamo, etc.'}[k];
 open(`<h2>Nuevo movimiento</h2><div class="mseg">${[['venta','🛍️','Venta'],['gasto','💸','Gasto'],['ingreso','➕','Otro ingreso']].map(([v,i,n])=>`<button type="button" data-e="mk" data-k="${v}" aria-pressed="${k===v}"><span>${i}</span>${n}</button>`).join('')}</div><p class="mu" style="margin:0 0 6px;font-size:.85rem">${hint}</p>`+
 (k==='venta'?`<label>Producto vendido<input id="mn" list="mnl" autocomplete="off" placeholder="Ej. Body 6-9 m lila"></label><datalist id="mnl">${sug('v').slice(0,60).map(x=>`<option value="${h(x.n)}">`).join('')}</datalist><div class="e2"><label>Vendí a (S/)<input id="mp" type="number" step="0.01" min="0" inputmode="decimal"></label><label>Me costó (S/)<input id="mx" type="number" step="0.01" min="0" inputmode="decimal"></label></div><label>Cantidad<input id="mq" type="number" min="1" value="1"></label><label>Forma de pago<select id="mpay">${PAYF.map(p=>`<option>${p}</option>`).join('')}</select></label><div class="card" id="mprev">Ganancia: S/ 0.00</div>`
 :`<label>Categoría<input id="mc" list="mcl" autocomplete="off" placeholder="${k==='gasto'?'Pasaje, almuerzo, bolsas…':'Ej. Préstamo, aporte'}"></label><datalist id="mcl">${(()=>{const L=sug(k==='gasto'?'g':'i').map(x=>x.n),S=new Set(L.map(nk));return[...L,...(k==='gasto'?DEFCAT.filter(x=>!S.has(nk(x))):[])].map(x=>`<option value="${h(x)}">`).join('')})()}</datalist><label>Monto (S/)<input id="ma" type="number" step="0.01" min="0" inputmode="decimal"></label><label>Nota<input id="mn"></label>`)+
 `<label>Fecha<input id="md" type="date" value="${today()}"></label><div class="rw"><button class="btn ghost" onclick="edlg.close()">Cancelar</button><button class="btn" data-e="savem">Guardar</button></div>`);
}
const PNEW='__new';
function pst(){
 const d=E.po.d,PR=[],seen={};
 E.V.forEach(v=>{if(v.product_id&&!seen[v.product_id]){seen[v.product_id]=v.products?.name||'Producto';PR.push({id:v.product_id,n:seen[v.product_id]})}});
 PR.sort((a,b)=>a.n.localeCompare(b.n));
 d.prod=(d.prod===PNEW||seen[d.prod])?d.prod:(PR[0]?.id||PNEW);
 const isN=d.prod===PNEW,VV=isN?[]:E.V.filter(v=>v.product_id===d.prod),SZ=[...new Set(VV.map(v=>v.size))],CL=[...new Set(VV.map(v=>v.color))];
 d.size=isN?PNEW:(d.size===PNEW||SZ.includes(d.size)?d.size:(SZ[0]||PNEW));
 d.color=isN?PNEW:(d.color===PNEW||CL.includes(d.color)?d.color:(CL[0]||PNEW));
 const sv=d.size===PNEW?String(d.sn||'').trim():d.size,cv=d.color===PNEW?String(d.cn||'').trim():d.color,
  ex=isN||!sv||!cv?null:VV.find(v=>nk(v.size)===nk(sv)&&nk(v.color)===nk(cv));
 return{PR,isN,SZ,CL,sv,cv,ex,pn:isN?String(d.pn||'').trim():(seen[d.prod]||'')}}
function pod(){
 const p=E.po,d=p.d,t=pst(),opt=(a,sel)=>a.map(x=>`<option value="${h(x)}"${x===sel?' selected':''}>${h(x)}</option>`).join(''),
  nm=l=>l.v?vn(E.V.find(v=>v.id===l.v)):`${l.nw.pname} · ${l.nw.size} · ${l.nw.color} (nuevo)`;
 open(`<h2>Nueva compra</h2><label>Proveedor<select id="ps">${opts(E.S,s=>s.name,p.s)||'<option value="">(crea un proveedor primero)</option>'}</select></label>`+
 p.l.map((l,i)=>`<div class="rw"><span>${l.q} × ${h(nm(l))} · ${m(l.c)} c/u</span><button class="ib" data-e="pdel" data-i="${i}">×</button></div>`).join('')+
 `<label>Producto<select id="pprod">${t.PR.map(x=>`<option value="${h(x.id)}"${x.id===d.prod?' selected':''}>${h(x.n)}</option>`).join('')}<option value="${PNEW}"${t.isN?' selected':''}>➕ Producto nuevo…</option></select></label>`+
 (t.isN?`<label>Nombre del producto<input id="pn" value="${h(d.pn||'')}" placeholder="Ej. Baby Sanrio"></label><label>Categoría<select id="pcat">${E.C.map(c=>`<option value="${h(c.id)}"${String(c.id)===String(d.pcat)?' selected':''}>${h(c.name)}</option>`).join('')}</select></label>`
  :`<label>Talla<select id="psz">${opt(t.SZ,d.size)}<option value="${PNEW}"${d.size===PNEW?' selected':''}>➕ Talla nueva…</option></select></label>`)+
 (d.size===PNEW?`<label>${t.isN?'Talla':'Talla nueva'}<input id="sn" value="${h(d.sn||'')}" placeholder="Ej. 4 o 6-9 m"></label>`:'')+
 (t.isN?'':`<label>Color<select id="pcl">${opt(t.CL,d.color)}<option value="${PNEW}"${d.color===PNEW?' selected':''}>➕ Color nuevo…</option></select></label>`)+
 (d.color===PNEW?`<label>${t.isN?'Color':'Color nuevo'}<input id="cn" value="${h(d.cn||'')}" placeholder="Ej. Blanco y rosa"></label>`:'')+
 (t.ex?`<div class="mu" style="font-size:.85rem;margin:2px 0 8px">Ya la tienes: stock ${t.ex.stock} · venta ${m(t.ex.price)}${+t.ex.cost>0?' · último costo '+m(t.ex.cost):''}</div>`
  :`<label>Precio de venta (S/)<input id="pr" type="number" step="0.01" min="0" inputmode="decimal" value="${h(d.pr||'')}"></label><div class="mu" style="font-size:.8rem;margin:-2px 0 8px">Es una prenda o talla nueva: se crea con stock 0 y el stock sube al recibir el pedido.</div>`)+
 `<div class="e2"><label>Cantidad<input id="pq" type="number" min="1" value="${h(d.q||1)}"></label><label>Precio por mayor (c/u)<input id="pc" type="number" step="0.01" min="0" inputmode="decimal" value="${h(d.c??'')}"></label></div><button class="btn s" data-e="pline">+ Agregar a la compra</button><label style="display:flex;align-items:center;gap:10px;margin:16px 0 4px"><input type="checkbox" id="prc" style="width:auto;min-height:0"${p.rc===false?'':' checked'}><span>Ya compré y me llevé la mercadería</span></label><div class="mu" style="font-size:.8rem;margin:0 0 10px">Marcado: el stock sube y el gasto se anota ahora. Sin marcar: queda pendiente hasta que toques Recibir.</div><div class="rw"><button class="btn ghost" onclick="edlg.close()">Cancelar</button><button class="btn" data-e="psave">Guardar compra · ${m(sum(p.l,l=>l.q*l.c))}</button></div>`);
}
const URLN=u=>{u=String(u||'').trim();if(!u)return null;if(!/^https?:\/\//i.test(u))u='https://'+u;try{const x=new URL(u);return/^https?:$/.test(x.protocol)&&x.hostname.includes('.')?x.href:null}catch(e){return null}};
function supForm(s){
 open(`<h2>${s?'Editar proveedor':'Nuevo proveedor'}</h2><label>Nombre<input id="sn" value="${h(s?.name||'')}"></label><label>Teléfono<input id="sp" type="tel" value="${h(s?.phone||'')}"></label><label>Ubicación en Google Maps<input id="sm" type="url" inputmode="url" autocomplete="off" placeholder="Pega aquí el enlace de Maps" value="${h(s?.maps_url||'')}"></label><label>Otro enlace<input id="sl" type="url" inputmode="url" autocomplete="off" placeholder="Instagram, catálogo, página web…" value="${h(s?.link||'')}"></label><p class="mu" style="font-size:.8rem;margin:0 0 6px">Puedes dejarlos vacíos y agregarlos después tocando ✏️ en el proveedor.</p><div class="rw"><button class="btn ghost" onclick="edlg.close()">Cancelar</button><button class="btn" data-e="sups" data-id="${h(s?.id||'')}">Guardar</button></div>${s?`<button class="ib" style="width:100%;margin-top:12px;color:#C85A5A" data-e="supd" data-id="${h(s.id)}">🗑 Eliminar proveedor</button>`:''}`)}
const keepS=()=>{if(!E.po||!$('#ps'))return;const d=E.po.d,g=i=>$('#'+i)?.value;E.po.s=g('ps');
 ['pprod:prod','psz:size','pcl:color','pn:pn','pcat:pcat','sn:sn','cn:cn','pr:pr','pq:q'].forEach(x=>{const[i,k]=x.split(':');if($('#'+i))d[k]=g(i)});
 if($('#pc')){if(g('pc')!==String(d.c??''))d.ca=false;d.c=g('pc')}
 if($('#prc'))E.po.rc=$('#prc').checked};

const A={
 mtog:b=>{const c=b.closest('.emr2');c.classList.toggle('open')},
 mmenu:b=>{const s=b.dataset.s,id=b.dataset.id,sid=b.dataset.sid,
  body=s==='manual'?`<button class="btn" data-e="editm" data-id="${id}">✏️ Editar</button><button class="btn ghost" style="color:#C85A5A" data-e="delm" data-id="${id}">🗑 Borrar</button>`:s==='venta'?`<p class="mu" style="margin:0">Anular devuelve las prendas al stock y quita la venta de Movimientos.</p><button class="btn" style="background:#C85A5A" data-e="void" data-id="${sid}">Anular venta</button>`:s==='web'?'<p class="mu" style="margin:0">Las ventas de la tienda web se gestionan en Pedidos.</p>':'<p class="mu" style="margin:0">Este movimiento se creó solo al recibir una compra y no se edita aquí.</p>';
  open(`<h2>${h(b.dataset.t)}</h2><div style="display:grid;gap:10px">${body}<button class="btn ghost" onclick="edlg.close()">Cerrar</button></div>`)},
 rkm:b=>{const i=+b.dataset.i,g=E.rk?.[i];if(!g)return;
  open(`<h2>Unir «${h(g.n)}»</h2><p class="mu" style="margin:0 0 8px">Si es la misma prenda escrita distinto, únela con la otra para que se cuente junta.</p><label>Unir con<select id="rkt">${E.rk.map((x,j)=>j===i?'':`<option value="${j}">${h(x.n)} · ${x.q} u.</option>`).join('')}</select></label><div class="rw"><button class="btn ghost" onclick="edlg.close()">Cancelar</button><button class="btn" data-e="rku" data-i="${i}">Unir</button></div>`)},
 rku:b=>{const g=E.rk?.[+b.dataset.i],t=E.rk?.[+($('#rkt')?.value)];if(!g||!t)return toast('Elige con cuál unirla.',1);
  const a0=alias();g.ks.forEach(k=>a0[k]=t.n);try{localStorage.setItem(ALK,JSON.stringify(a0))}catch(e){}
  dg.close();toast('Unidas ✓');draw()},
 rkx:()=>{try{localStorage.removeItem(ALK)}catch(e){}toast('Uniones deshechas');draw()},
 dlx:async b=>{const t=b.textContent;b.disabled=true;b.textContent='Preparando…';try{await exportXlsx(new Date().toISOString());toast('Excel descargado ✓ No se borró nada')}catch(e){toast('No se pudo crear el Excel.',1)}b.disabled=false;b.textContent=t},
 closew:()=>open(`<h2>Cerrar la semana</h2><p style="margin:0 0 8px">1. Se descarga un Excel con todo.<br>2. Se borran tus movimientos, ventas del puesto y compras ya recibidas.<br>3. El stock y los costos de tus prendas no cambian.</p><p class="mu" style="font-size:.85rem">Los pedidos a proveedores que aún no recibes se conservan.</p><label>Escribe <b>BORRAR</b> para confirmar<input id="cw" autocomplete="off" autocapitalize="characters"></label><div class="rw"><button class="btn ghost" onclick="edlg.close()">Cancelar</button><button class="btn" style="background:#C85A5A" data-e="closew2">Descargar y borrar</button></div>`),
 closew2:async b=>{
  if($('#cw').value.trim().toUpperCase()!=='BORRAR')return toast('Escribe BORRAR para confirmar.',1);
  b.disabled=true;b.textContent='Preparando…';
  const until=new Date().toISOString();
  try{await exportXlsx(until)}catch(e){b.disabled=false;b.textContent='Descargar y borrar';return toast('No se pudo crear el Excel, no se borró nada.',1)}
  E.cu=until;
  open(`<h2>¿Se descargó el Excel?</h2><p style="margin:0 0 8px">Abre tu carpeta de <b>Descargas</b> y busca <b>DBabySalva-${today()}.xlsx</b>. Ábrelo y confirma que ves tus ventas.</p><p class="mu" style="font-size:.85rem">Si no aparece, no borres nada: vuelve a intentarlo.</p><div class="rw"><button class="btn ghost" onclick="edlg.close()">No lo veo, cancelar</button><button class="btn" style="background:#C85A5A" data-e="closew3">Sí, ya lo vi · borrar</button></div>`)},
 closew3:async b=>{
  b.disabled=true;b.textContent='Borrando…';
  const r=await ok(sb.rpc('erp_close_week',{p_until:E.cu}),'Semana cerrada ✓ Todo en cero');
  if(r){dg.close();E.mes=today().slice(0,7);reload()}else{b.disabled=false;b.textContent='Sí, ya lo vi · borrar'}},
 sec:b=>{E.sec=b.dataset.k;E.q='';E.f='todos';draw()},
 inf:b=>{E.f=b.dataset.k;X.inventario()},
 nocost:()=>{E.sec='inventario';E.f='nocost';E.q='';draw()},
 mrow:b=>{const s=b.dataset.s;if(s==='manual')return A.editm({dataset:{id:b.dataset.id}});if(s==='venta')return A.void({dataset:{id:b.dataset.sid}});toast('Las ventas de la tienda web se gestionan en Pedidos.')},
 per:b=>{E.per=b.dataset.k;draw()},
 add:b=>{const v=E.V.find(x=>x.id===b.dataset.id),c=E.cart.find(x=>x.id===v.id);if(c){if(c.q>=v.stock)return toast('Ya está en tu carrito: solo hay '+v.stock,1);c.q++}else E.cart.push({id:v.id,q:1,p:+v.price});vcart();vlist();toast('Agregado al carrito')},
 qty:b=>{const c=E.cart.find(x=>x.id===b.dataset.id),v=E.V.find(x=>x.id===c.id);c.q=Math.min(v.stock,c.q+(+b.dataset.d));if(c.q<=0)E.cart=E.cart.filter(x=>x!==c);vcart();vlist()},
 sell:async()=>{E.pay=$('#epay').value;const r=await ok(sb.rpc('erp_register_sale',{p_items:E.cart.map(c=>({variant_id:c.id,qty:c.q,price:c.p})),p_payment:E.pay}),'Venta registrada ✓');if(r){E.cart=[];reload()}},
 inv:b=>{const v=E.V.find(x=>x.id===b.dataset.id);if(!v)return;open(`<h2>Editar prenda</h2><p class="mu" style="margin:-4px 0 10px">${h(v.products?.name||'Producto')}</p><div class="e2"><label>Talla<input id="iz" value="${h(v.size)}"></label><label>Color<input id="ik" value="${h(v.color)}"></label></div><div class="e2"><label>Precio de venta (S/)<input id="ip" type="number" step="0.01" min="0" inputmode="decimal" value="${v.price}"></label><label>Costo (S/)<input id="ic" type="number" step="0.01" min="0" inputmode="decimal" value="${v.cost}"></label></div><div class="e2"><label>Stock<input id="is" type="number" min="0" inputmode="numeric" value="${v.stock}"></label><label>Stock mínimo<input id="im" type="number" min="0" inputmode="numeric" value="${v.min_stock}"></label></div><div class="rw"><button class="btn ghost" onclick="edlg.close()">Cancelar</button><button class="btn" data-e="invs" data-id="${v.id}">Guardar</button></div>`)},
 invs:async b=>{const v=E.V.find(x=>x.id===b.dataset.id);if(!v)return;
  const size=$('#iz').value.trim(),color=$('#ik').value.trim(),price=+$('#ip').value;
  if(!size)return toast('Escribe la talla.',1);if(!color)return toast('Escribe el color.',1);if(!(price>0))return toast('Escribe el precio de venta.',1);
  if(E.V.some(x=>x.id!==v.id&&x.product_id===v.product_id&&nk(x.size)===nk(size)&&nk(x.color)===nk(color)))return toast('Ya existe esa talla y color en este producto.',1);
  const row={size,color,price,stock:Math.max(0,parseInt($('#is').value)||0),cost:Math.max(0,+$('#ic').value||0),min_stock:Math.max(0,parseInt($('#im').value)||0)};
  if(nk(color)!==nk(v.color)&&typeof hexOf==='function')row.color_hex=hexOf(color);
  if(await ok(sb.from('product_variants').update(row).eq('id',v.id),'Guardado')){dg.close();reload()}},
 invdel:async b=>{const v=E.V.find(x=>x.id===b.dataset.id);if(!v)return;
  if(!await ask('¿Eliminar esta prenda?',`«${h(vn(v))}» se quita del inventario y de la tienda${v.stock>0?` (tiene ${v.stock} en stock)`:''}. Los pedidos anteriores se conservan.`,'Sí, eliminar'))return;
  const r=await sb.from('product_variants').delete().eq('id',v.id).select('id');
  if(r.error)return toast(r.error.code==='23503'?'Esta prenda ya tiene compras o ventas registradas y no se puede eliminar. Déjala en stock 0 con ✏️ Editar.':r.error.message,1);
  if(!r.data?.length)return toast('No se pudo eliminar. Revisa tus permisos.',1);
  toast('Prenda eliminada');reload()},
 invadd:async()=>{
  let PR=[...new Map(E.V.map(v=>[v.product_id,v.products?.name||'Producto'])).entries()].map(([id,n])=>({id,n}));
  const pr=await sb.from('products').select('id,name').order('name');if(!pr.error&&pr.data)PR=pr.data.map(p=>({id:p.id,n:p.name}));
  PR.sort((a,b)=>a.n.localeCompare(b.n));
  open(`<h2>Agregar prenda</h2><label>Producto<select id="ap" onchange="document.getElementById('anw').hidden=this.value!=='${PNEW}'">${PR.map(x=>`<option value="${h(x.id)}">${h(x.n)}</option>`).join('')}<option value="${PNEW}"${PR.length?'':' selected'}>➕ Producto nuevo…</option></select></label>`+
  `<div id="anw"${PR.length?' hidden':''}><label>Nombre del producto<input id="apn" placeholder="Ej. Baby Sanrio"></label><label>Categoría<select id="apc">${E.C.map(c=>`<option value="${h(c.id)}">${h(c.name)}</option>`).join('')}</select></label></div>`+
  `<div class="e2"><label>Talla<input id="az" placeholder="Ej. 4 o 6-9 m"></label><label>Color<input id="ak" placeholder="Ej. Blanco y rosa"></label></div><div class="e2"><label>Precio de venta (S/)<input id="aprc" type="number" step="0.01" min="0" inputmode="decimal"></label><label>Costo (S/)<input id="aco" type="number" step="0.01" min="0" inputmode="decimal"></label></div><div class="e2"><label>Cantidad en stock<input id="ast" type="number" min="0" inputmode="numeric" value="1"></label><label>Stock mínimo<input id="amn" type="number" min="0" inputmode="numeric" value="1"></label></div><div class="mu" style="font-size:.8rem;margin:0 0 8px">Si la compraste a un proveedor y quieres que cuente como gasto, mejor regístrala en <b>Compras</b>.</div><div class="rw"><button class="btn ghost" onclick="edlg.close()">Cancelar</button><button class="btn" data-e="invaddsave">Guardar</button></div>`)},
 invaddsave:async()=>{
  const sel=$('#ap').value,isN=sel===PNEW,size=$('#az').value.trim(),color=$('#ak').value.trim(),price=+$('#aprc').value,pn=isN?$('#apn').value.trim():'';
  if(isN&&!pn)return toast('Escribe el nombre del producto.',1);
  if(isN&&E.V.some(v=>nk(v.products?.name)===nk(pn)))return toast('Ese producto ya existe: elígelo en la lista.',1);
  if(isN&&!$('#apc').value)return toast('Primero crea una categoría en la pestaña Categorías.',1);
  if(!size)return toast('Escribe la talla.',1);if(!color)return toast('Escribe el color.',1);if(!(price>0))return toast('Escribe el precio de venta.',1);
  if(!isN&&E.V.some(v=>v.product_id===sel&&nk(v.size)===nk(size)&&nk(v.color)===nk(color)))return toast('Ya existe esa talla y color: edítala con ✏️ Editar.',1);
  let pid=sel;
  if(isN){const sg=typeof slug==='function'?slug(pn):nk(pn).replace(/\s+/g,'-')+'-'+Math.random().toString(36).slice(2,5);
   const r=await ok(sb.from('products').insert({name:pn,slug:sg,category_id:$('#apc').value,is_active:false}).select('id').single());if(!r)return;pid=r.data.id}
  const r2=await ok(sb.from('product_variants').insert({product_id:pid,size,color,color_hex:(typeof hexOf==='function'?hexOf(color):'#dddddd'),price,cost:Math.max(0,+$('#aco').value||0),stock:Math.max(0,parseInt($('#ast').value)||0),min_stock:Math.max(0,parseInt($('#amn').value)||0)}),isN?'Prenda agregada. Para mostrarla en la tienda actívala en Productos.':'Prenda agregada');
  if(r2){dg.close();reload()}},
 newp:()=>{E.po={s:E.S[0]?.id||'',l:[],d:{q:1,c:''}};pod()},
 pline:()=>{keepS();const d=E.po.d,t=pst(),q=parseInt(d.q),c=+d.c;
  if(!(q>0))return toast('Escribe la cantidad.',1);
  if(!(c>0))return toast('Escribe el precio por mayor.',1);
  let line;
  if(t.ex)line={v:t.ex.id,q,c};
  else{
   if(t.isN&&!t.pn)return toast('Escribe el nombre del producto.',1);
   if(t.isN&&t.PR.some(x=>nk(x.n)===nk(t.pn)))return toast('Ese producto ya existe: elígelo en la lista.',1);
   if(t.isN&&!(d.pcat||E.C[0]?.id))return toast('Primero crea una categoría en la pestaña Categorías.',1);
   if(!t.sv)return toast('Escribe la talla.',1);
   if(!t.cv)return toast('Escribe el color.',1);
   if(!(+d.pr>0))return toast('Escribe el precio de venta.',1);
   line={q,c,nw:{pid:t.isN?null:d.prod,pname:t.pn,size:t.sv,color:t.cv,price:+d.pr,cat:d.pcat||E.C[0]?.id}}}
  E.po.l.push(line);d.q=1;d.c='';d.ca=false;d.sn='';pod()},
 pdel:b=>{keepS();E.po.l.splice(+b.dataset.i,1);pod()},
 psave:async()=>{keepS();const p=E.po;if(!p.s||!p.l.length)return toast('Elige proveedor y agrega productos.',1);
  const mp={},mv={};p.l.forEach(l=>{if(l.nw?.pid)mp[nk(l.nw.pname)]=l.nw.pid});
  for(const l of p.l){if(l.v)continue;const n=l.nw;let pid=n.pid||mp[nk(n.pname)];
   if(!pid){const r=await ok(sb.from('products').insert({name:n.pname,slug:(typeof slug==='function'?slug(n.pname):nk(n.pname).replace(/\s+/g,'-')+'-'+Math.random().toString(36).slice(2,5)),category_id:n.cat,is_active:false}).select('id').single());if(!r)return;pid=r.data.id}
   n.pid=pid;mp[nk(n.pname)]=pid;
   const key=pid+'|'+nk(n.size)+'|'+nk(n.color);
   if(!mv[key]){const r=await ok(sb.from('product_variants').insert({product_id:pid,size:n.size,color:n.color,color_hex:(typeof hexOf==='function'?hexOf(n.color):'#dddddd'),price:n.price,stock:0,cost:l.c}).select('id').single());if(!r)return;mv[key]=r.data.id}
   l.v=mv[key]}
  const r=await ok(sb.from('purchases').insert({supplier_id:p.s,total:sum(p.l,l=>l.q*l.c)}).select('id').single());if(!r)return;
  if(!await ok(sb.from('purchase_items').insert(p.l.map(l=>({purchase_id:r.data.id,variant_id:l.v,qty:l.q,unit_cost:l.c})))))return;
  if(p.rc!==false)await ok(sb.rpc('erp_receive_purchase',{p_id:r.data.id}),'Compra guardada ✓ El stock ya subió');
  else toast('Guardado como pendiente. Toca Recibir cuando te lo entreguen.');
  dg.close();reload()},
 purdel:async b=>{const id=b.dataset.id;
  if(!await ask('¿Eliminar esta compra cancelada?','Se borra del historial. No cambia tu stock ni tus cuentas.','Sí, eliminar'))return;
  const del=()=>sb.from('purchases').delete().eq('id',id).eq('status','cancelada').select('id');
  let r=await del();
  if(r.error&&r.error.code==='23503'){const a=await sb.from('purchase_items').delete().eq('purchase_id',id).select('id');if(a.error)return toast(a.error.message,1);r=await del()}
  if(r.error)return toast('No se pudo eliminar: faltan permisos en Supabase (ejecuta el SQL de permisos).',1);
  if(!r.data?.length)return toast('No se pudo eliminar: faltan permisos en Supabase (ejecuta el SQL de permisos).',1);
  toast('Compra eliminada');reload()},
 recv:async b=>{if(await ask('¿Marcar como recibido?','Sube el stock de cada prenda, actualiza el costo y registra el gasto en Cuentas.','Sí, recibir')&&await ok(sb.rpc('erp_receive_purchase',{p_id:b.dataset.id}),'Stock actualizado ✓'))reload()},
 cancp:async b=>{if(await ask('¿Cancelar el pedido?','No cambia el stock ni las cuentas.','Sí, cancelar')&&await ok(sb.from('purchases').update({status:'cancelada'}).eq('id',b.dataset.id).eq('status','pendiente'),'Pedido cancelado'))reload()},
 newsup:()=>supForm(),
 supe:b=>{const x=E.S.find(z=>String(z.id)===b.dataset.id);if(x)supForm(x)},
 sups:async b=>{const n=$('#sn').value.trim();if(!n)return toast('Escribe un nombre.',1);
  const mr=$('#sm').value.trim(),lr=$('#sl').value.trim(),mu=URLN(mr),lu=URLN(lr);
  if((mr&&!mu)||(lr&&!lu))return toast('Revisa el enlace: tiene que ser una dirección web válida.',1);
  const id=b.dataset.id,old=id?E.S.find(z=>String(z.id)===id):null,row={name:n,phone:$('#sp').value.trim()||null};
  if(mu||old?.maps_url)row.maps_url=mu;if(lu||old?.link)row.link=lu;
  const r=await(id?sb.from('suppliers').update(row).eq('id',id).select('id'):sb.from('suppliers').insert(row));
  if(r.error)return toast(/maps_url|'link'|schema cache/i.test(r.error.message)?'Falta activar los enlaces en Supabase: ejecuta el SQL una sola vez.':r.error.message,1);
  if(id&&!r.data?.length)return toast('No se pudo guardar: faltan permisos en Supabase (ejecuta el SQL de permisos).',1);
  toast(id?'Proveedor actualizado ✓':'Proveedor agregado');dg.close();reload()},
 supd:async b=>{const id=b.dataset.id;dg.close();
  if(!await ask('¿Eliminar este proveedor?','Si ya tiene pedidos registrados no se podrá eliminar.','Sí, eliminar'))return;
  const r=await sb.from('suppliers').delete().eq('id',id).select('id');
  if(r.error)return toast(r.error.code==='23503'?'Este proveedor ya tiene pedidos, por eso no se puede eliminar.':r.error.message,1);
  if(!r.data?.length)return toast('No se pudo eliminar: faltan permisos en Supabase (ejecuta el SQL de permisos).',1);
  toast('Proveedor eliminado');reload()},
 newm:b=>{E.mk=b?.dataset?.k||'venta';mform()},
 mk:b=>{E.mk=b.dataset.k;mform()},
 mf:b=>{E.mf=b.dataset.k;X.cuentas()},
 savem:async()=>{
  const k=E.mk;let row,LR=null;
  if(k==='venta'){const p=+$('#mp').value,q=parseInt($('#mq').value)||1,x=+$('#mx').value||0;if(!(p>0))return toast('Escribe a cuánto vendiste.',1);
   const nm0=$('#mn').value.trim(),hit=nm0&&sug('v').find(z=>ck(z.n)===ck(nm0)),nm=hit?hit.n:nm0;LR=['v',nm,{p,x}];row={kind:'ingreso',category:'Venta manual',amount:p*q,cost:x*q,note:[nm&&(q>1?nm+' ×'+q:nm),$('#mpay').value].filter(Boolean).join(' · ')||null}}
  else{const a=+$('#ma').value,c=$('#mc').value.trim();if(!(a>0)||!c)return toast('Completa categoría y monto.',1);LR=[k==='gasto'?'g':'i',c,{a}];row={kind:k,category:c,amount:a,note:$('#mn').value.trim()||null}}
  row.entry_date=$('#md').value||today();
  if(await ok(sb.from('ledger').insert(row),'Guardado ✓')){if(LR&&LR[1])learn(LR[0],LR[1],LR[2]);dg.close();reload()}},
 editm:b=>{const l=E.L.find(x=>x.id===b.dataset.id),sale=l.category==='Venta manual',[pr,py]=sp(l.note);
  const foot=`<label>Fecha<input id="ed" type="date" value="${l.entry_date}"></label><div class="rw"><button class="btn ghost" onclick="edlg.close()">Cancelar</button><button class="btn" data-e="savee" data-id="${l.id}">Guardar</button></div><button class="ib" style="width:100%;margin-top:12px;color:#C85A5A" data-e="delm" data-id="${l.id}">🗑 Borrar este movimiento</button>`;
  open((sale?`<h2>Editar venta en el puesto</h2><input type="hidden" id="ek" value="ingreso"><input type="hidden" id="ec2" value="Venta manual"><label>Producto<input id="en" value="${h(pr)}"></label><div class="e2"><label>Cobré (S/)<input id="ea" type="number" step="0.01" min="0" inputmode="decimal" value="${l.amount}"></label><label>Me costó (S/)<input id="ex" type="number" step="0.01" min="0" inputmode="decimal" value="${l.cost||0}"></label></div><label>Forma de pago<select id="ep"><option value=""${py?'':' selected'}>—</option>${[...PAYF,...(py&&!PAYF.includes(py)?[py]:[])].map(p=>`<option${p===py?' selected':''}>${p}</option>`).join('')}</select></label>`
  :`<h2>Editar movimiento</h2><label>Tipo<select id="ek"><option value="ingreso"${l.kind==='ingreso'?' selected':''}>Ingreso</option><option value="gasto"${l.kind==='gasto'?' selected':''}>Gasto</option></select></label><label>Categoría<input id="ec2" value="${h(l.category)}"></label><div class="e2"><label>Monto (S/)<input id="ea" type="number" step="0.01" min="0" inputmode="decimal" value="${l.amount}"></label><label>Me costó (S/)<input id="ex" type="number" step="0.01" min="0" inputmode="decimal" value="${l.cost||0}"></label></div><div class="mu">El costo solo cuenta en ventas, para calcular la ganancia.</div><label>Nota<input id="en" value="${h(l.note||'')}"></label>`)+foot)},
 savee:async b=>{const k=$('#ek').value,a=+$('#ea').value,c=$('#ec2').value.trim();if(!(a>0)||!c)return toast('Completa categoría y monto.',1);
  if(await ok(sb.from('ledger').update({kind:k,category:c,amount:a,cost:k==='ingreso'?(+$('#ex').value||0):0,note:[$('#en').value.trim(),$('#ep')?.value].filter(Boolean).join(' · ')||null,entry_date:$('#ed').value||today()}).eq('id',b.dataset.id).eq('source','manual'),'Cambios guardados ✓')){dg.close();reload()}},
 void:async b=>{dg.close();if(await ask('¿Anular la venta?','Devuelve las prendas al stock y la quita de Cuentas.','Sí, anular')&&await ok(sb.rpc('erp_void_sale',{p_sale:b.dataset.id}),'Venta anulada'))reload()},
 delm:async b=>{dg.close();if(await ask('¿Borrar el movimiento?','Solo se borran los que registraste a mano.','Sí, borrar')&&await ok(sb.from('ledger').delete().eq('id',b.dataset.id).eq('source','manual'),'Borrado'))reload()}
};
document.addEventListener('click',ev=>{const b=ev.target.closest('[data-e]');if(b&&(dg.contains(b)||b.classList.contains('efab')||$('#v')?.contains(b)))A[b.dataset.e]?.(b)});
document.addEventListener('change',ev=>{const t=ev.target;
 if(['pprod','psz','pcl'].includes(t.id)&&E.po&&$('#ps')){keepS();const d=E.po.d;
  if(t.id==='pprod'){d.size='';d.color='';d.sn='';d.cn='';d.pr=''}
  const q=pst();if(q.ex&&+q.ex.cost>0&&(d.c===''||d.c==null||d.ca)){d.c=q.ex.cost;d.ca=true}
  pod()}
 if(t.id==='mk'){E.mk=t.value;mform()}
 if(t.classList?.contains('ecp')){const c=E.cart.find(x=>x.id===t.dataset.id);if(c){c.p=+t.value||0;vcart()}}});
document.addEventListener('input',ev=>{autofill(ev.target);if(['mp','mx','mq'].includes(ev.target.id)){const p=+$('#mp').value||0,c=+$('#mx').value||0,q=parseInt($('#mq').value)||1;$('#mprev').innerHTML=`Vendes ${m(p*q)} · Ganancia <b>${m((p-c)*q)}</b>`}});

window.ERP_TABS=[['erp','Negocio','<rect x="3" y="3" width="18" height="18" rx="3"/><path d="M7 15l3-4 3 3 4-6"/>']];
window.ERP={erp:async()=>{
 const v=$('#v');v.innerHTML='<p class="mu">Cargando ERP…</p>';
 const e=await load();
 if(e){v.innerHTML=`<div class="card"><h2>No se pudo cargar el ERP</h2><p class="mu">Revisa que ejecutaste supabase-erp.sql y supabase-erp-2.sql en Supabase → SQL Editor.</p><p class="mu">${h(e.message)}</p></div>`;return}
 draw();
}};
})();
