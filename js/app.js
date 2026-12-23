(()=>{
const $=s=>document.querySelector(s),dlg=$('#dlg'),body=$('#body');
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const money=n=>'S/ '+(+n).toFixed(2);
let P=[],CATS=[],SET={},cat='all',sb,cart=[],order=null,sel={},sess=null;
try{sess=localStorage.getItem('dbs_sess')}catch(e){}
const setSess=t=>{sess=t;try{t?localStorage.setItem('dbs_sess',t):localStorage.removeItem('dbs_sess')}catch(e){}};
const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
try{cart=JSON.parse(localStorage.getItem('dbs_cart2'))||[]}catch(e){}
const save=()=>{try{localStorage.setItem('dbs_cart2',JSON.stringify(cart))}catch(e){}$('#count').textContent=cart.reduce((a,i)=>a+i.q,0)};
const total=()=>cart.reduce((a,i)=>a+i.p*i.q,0);
const show=h=>{body.innerHTML=h;if(!dlg.open)dlg.showModal()};
const pic=(u,n,c='')=>`<img class="${c}" src="${esc(u||'assets/bunny.webp')}" alt="${esc(u?n:'Foto pendiente: '+n)}" loading="lazy" onerror="this.onerror=null;this.src='assets/bunny.webp'">`;
async function load(){
  try{
    sb=supabase.createClient(CONFIG.url,CONFIG.key);
    const r=await Promise.all([
      sb.from('categories').select('id,name').eq('is_active',true).order('sort_order'),
      sb.from('products').select('id,name,description,category_id,product_variants(id,size,color,color_hex,price,stock,is_active),product_images(url,sort_order)').eq('is_active',true).order('created_at',{ascending:false}),
      sb.from('store_settings').select('whatsapp,yape_number,yape_holder').eq('id',1).single()]);
    r.forEach(x=>{if(x.error)throw x.error});
    CATS=r[0].data;SET=r[2].data;
    P=r[1].data.map(x=>{const v=x.product_variants.filter(y=>y.is_active);return{...x,v,price:Math.min(...v.map(y=>+y.price)),imgs:x.product_images.sort((a,b)=>a.sort_order-b.sort_order).map(i=>i.url)}}).filter(x=>x.v.length);
    if(SET.whatsapp)$('#wa').href='https://wa.me/'+SET.whatsapp.replace(/\D/g,'');
    $('#cats').innerHTML=[{id:'all',name:'Todo'},...CATS].map(c=>`<button data-cat="${esc(c.id)}" aria-pressed="${c.id==='all'}">${esc(c.name)}</button>`).join('');
    $('#size').innerHTML='<option value="">Todas</option>'+[...new Set(P.flatMap(p=>p.v.map(v=>v.size)))].map(s=>`<option>${esc(s)}</option>`).join('');
    grid();
  }catch(e){console.warn(e);$('#grid').innerHTML='<p>No pudimos cargar el catálogo. Revisa tu conexión y vuelve a intentar.</p><button data-act="retry">Reintentar</button>'}
}
function grid(){
  const q=$('#q').value.toLowerCase(),s=$('#size').value,o=$('#sort').value;
  const l=P.filter(p=>(cat==='all'||String(p.category_id)===cat)&&p.name.toLowerCase().includes(q)&&(!s||p.v.some(v=>v.size===s&&v.stock>0)));
  if(o!=='new')l.sort((a,b)=>o==='asc'?a.price-b.price:b.price-a.price);
  $('#grid').innerHTML=l.map(p=>`<button class="card" data-p="${esc(p.id)}"><figure>${pic(p.imgs[0],p.name)}</figure><h3>${esc(p.name)}</h3><span>${p.v.some(v=>v.stock>0)?money(p.price):'Agotado'}</span></button>`).join('')||'<p>No hay prendas con esos filtros. Prueba otra talla o categoría.</p>';
  if(window.gsap&&!still)gsap.from('#grid .card',{y:24,opacity:0,stagger:.05,clearProps:'all'});
  window.ScrollTrigger&&ScrollTrigger.refresh();
}
function product(p){
  show(`<div id="photo">${pic(p.imgs[0],p.name,'photo')}</div><div class="row">${p.imgs.length>1?p.imgs.map(u=>`<button data-img="${esc(u)}" aria-label="Ver foto">${pic(u,p.name)}</button>`).join(''):''}</div>
  <h2>${esc(p.name)}</h2><p>${esc(p.description)}</p>
  <div id="pick"></div>
  <label>Cantidad<input id="qty" type="number" min="1" value="1"></label><button class="btn" data-add="${esc(p.id)}" ${p.v.some(v=>v.stock>0)?'':'disabled'}>Agregar a la bolsa</button>`);
  pick(p);
}
function pick(p,color,size){
  const av=p.v.filter(v=>v.stock>0),v=p.v.find(x=>x.color===color&&x.size===size&&x.stock>0)||av.find(x=>x.color===color)||av[0]||p.v[0];sel={p,v};
  const chip=(k,val,on,off,hex)=>`<button data-${k}="${esc(val)}" aria-pressed="${on}" ${off?'disabled':''}>${hex?`<i style="background:${esc(hex)}"></i>`:''}${esc(val)}</button>`;
  $('#pick').innerHTML=`<p>Color</p><div class="row">${[...new Set(p.v.map(x=>x.color))].map(c=>chip('color',c,c===v.color,!av.some(x=>x.color===c),p.v.find(x=>x.color===c).color_hex||'#ddd')).join('')}</div><p>Talla</p><div class="row">${p.v.filter(x=>x.color===v.color).map(x=>chip('size',x.size,x.id===v.id,!x.stock)).join('')}</div><p class="msg">${money(v.price)}, ${v.stock?v.stock+' disponibles':'agotado'}</p>`;
}
const ST={pendiente_pago:'Esperando tu pago',comprobante_recibido:'Pago en revisión',pagado:'Pago confirmado',preparando:'Preparando',enviado:'En camino',entregado:'Entregado',cancelado:'Cancelado'};
let mine=[];
function login(){show(`<h2>Ingresar</h2><p>Usa el celular y la clave de tu pedido.</p><form id="lg"><label>Celular<input name="phone" inputmode="tel" required></label><label>Clave<input name="pw" type="password" required></label><button class="btn">Ingresar</button><p class="msg" role="alert"></p></form>`)}
async function orders(){
  if(!sb)return show('<p>Sin conexión. Vuelve a intentar.</p>');
  if(!sess)return login();
  show('<p>Cargando tus pedidos…</p>');
  const {data,error}=await sb.rpc('my_orders',{p_session:sess});
  if(error)return show('<p>No pudimos cargar tus pedidos. Vuelve a intentar.</p>');
  if(data===null){setSess(null);return login()}
  mine=data;
  show(`<h2>Mis pedidos</h2>${data.map((o,k)=>`<article><h3>${esc(o.code)}: ${ST[o.status]||esc(o.status)}</h3><p>${new Date(o.created_at).toLocaleDateString('es-PE')}, ${money(o.total)}</p><ul>${o.items.map(x=>`<li>${esc(x.qty)} × ${esc(x.name)}, ${esc(x.size)} ${esc(x.color)}</li>`).join('')}</ul>${o.status==='pendiente_pago'?`${o.proof_status==='rechazado'?`<p class="msg">Comprobante rechazado. ${esc(o.proof_note)}</p>`:''}<button class="btn" data-pay="${k}">Subir comprobante</button>`:''}</article>`).join('')||'<p>Aún no tienes pedidos.</p>'}<button data-act="logout">Cerrar sesión</button>`);
}
function bag(){
  show(`<h2>Tu bolsa</h2>${cart.length?cart.map((i,k)=>`<div class="row"><b>${esc(i.n)}</b> ${esc(i.d)} ${money(i.p*i.q)}<button data-q="${k},-1" aria-label="Quitar uno">−</button>${i.q}<button data-q="${k},1" aria-label="Sumar uno" ${i.q>=i.max?'disabled':''}>+</button><button data-del="${k}">Eliminar</button></div>`).join('')+`<h3>Total en prendas: ${money(total())}</h3><p>No incluye flete.</p><button class="btn" data-act="checkout">Continuar al pago</button>`:'<p>Tu bolsa está vacía. Elige una prenda de la colección.</p>'}`);
}
function checkout(){
  const f=(n,l,x='')=>`<label>${l}<input name="${n}" required ${x}></label>`;
  show(`<h2>Datos de envío</h2><form id="co">${f('name','Nombre completo','maxlength="120"')}${f('phone','Celular','inputmode="tel" pattern="[0-9+ ]{7,15}"')}<label>Correo (opcional)<input name="email" type="email"></label>${f('dni','DNI o RUC','pattern="[0-9]{8}([0-9]{3})?"')}${f('dept','Departamento')}${f('city','Ciudad')}${f('agency','Agencia Shalom de destino','maxlength="200"')}
  ${sess?'':f('pw','Clave para seguir tu pedido (mínimo 6)','type="password" minlength="6"')}
  <label><input type="checkbox" required style="width:auto;min-height:0"> Acepto los <a href="terminos.html" target="_blank">términos</a> y la <a href="privacidad.html" target="_blank">privacidad</a></label><button class="btn">Crear pedido</button><p class="msg" role="alert"></p></form>`);
}
function pay(){
  show(`<h2>Pedido ${esc(order.code)}</h2><p>Paga <b>${money(order.total)}</b> por Yape o Plin al <b>${esc(SET.yape_number)}</b> (${esc(SET.yape_holder)}).</p><form id="proof"><label>Foto del comprobante<input name="file" type="file" accept="image/*" required></label><button class="btn">Enviar comprobante</button><p class="msg" role="alert"></p></form>`);
}
document.addEventListener('click',e=>{
  const t=e.target.closest('button,nav a');if(!t)return;const d=t.dataset;
  if(t.id==='menu'){t.setAttribute('aria-expanded',$('#nav').classList.toggle('open'))}
  else if(t.matches('nav a'))$('#nav').classList.remove('open');
  else if(t.matches('.x'))dlg.close();
  else if(t.id==='openCart')order?pay():bag();
  else if(d.cat){cat=d.cat;document.querySelectorAll('[data-cat]').forEach(b=>b.setAttribute('aria-pressed',b===t));grid()}
  else if(d.p)product(P.find(p=>String(p.id)===d.p));
  else if(d.img)$('#photo').innerHTML=pic(d.img,'Foto del producto','photo');
  else if(d.add){const {p,v}=sel;if(!v||!v.stock)return;
    let i=cart.find(x=>x.vid===v.id);if(!i)cart.push(i={vid:v.id,n:p.name,d:v.size+' '+v.color,p:+v.price,q:0});
    i.max=v.stock;i.q=Math.min(v.stock,i.q+Math.max(1,Math.floor(+$('#qty').value)||1));save();bag();const t=$('#toast');t.textContent='Agregado a la bolsa';setTimeout(()=>t.textContent='',2500);if(window.gsap&&!still)gsap.fromTo('#openCart',{scale:1.25},{scale:1})}
  else if(d.color)pick(sel.p,d.color,sel.v.size);
  else if(d.size)pick(sel.p,sel.v.color,d.size);
  else if(t.id==='acct'){$('#nav').classList.remove('open');orders()}
  else if(d.pay){const o=mine[d.pay];order={id:o.id,code:o.code,token:o.token,total:o.total};pay()}
  else if(d.act==='logout'){sb.rpc('customer_logout',{p_session:sess});setSess(null);dlg.close()}
  else if(d.q){const [k,n]=d.q.split(',').map(Number);cart[k].q+=n;if(cart[k].q<1)cart.splice(k,1);save();bag()}
  else if(d.del){cart.splice(+d.del,1);save();bag()}
  else if(d.act==='checkout')checkout();
  else if(d.act==='retry')load();
});
['q','size','sort'].forEach(id=>$('#'+id).addEventListener('input',grid));
document.addEventListener('submit',async e=>{
  e.preventDefault();const form=e.target,btn=form.querySelector('.btn'),msg=form.querySelector('.msg');btn.disabled=true;msg.textContent='Enviando…';
  try{
    const f=Object.fromEntries(new FormData(form));
    if(form.id==='lg'){
      const r=await sb.rpc('customer_login',{p_phone:f.phone,p_password:f.pw});if(r.error)throw r.error;if(!r.data)throw new Error('celular o clave incorrectos');
      setSess(r.data);await orders();
    }else if(form.id==='co'){
      if(!sess){const r=await sb.rpc('customer_signup',{p_phone:f.phone,p_name:f.name.trim(),p_email:f.email||null,p_password:f.pw});if(r.error)throw r.error;if(!r.data)throw new Error('ese celular ya tiene cuenta con otra clave');setSess(r.data)}
      const {data,error}=await sb.rpc('create_order',{p_items:cart.map(i=>({variant_id:i.vid,qty:i.q})),p_name:f.name.trim(),p_phone:f.phone.trim(),p_email:f.email||null,p_dni:f.dni.trim(),p_dept:f.dept.trim(),p_city:f.city.trim(),p_agency:f.agency.trim()});
      if(error)throw error;const r=data[0];order={id:r.order_id,code:r.order_code,token:r.access_token,total:r.total};await sb.rpc('link_order',{p_order_token:order.token,p_session:sess});cart=[];save();pay();
    }else{
      const file=f.file,path=`${order.id}/${Date.now()}.${(file.name.split('.').pop()||'jpg').toLowerCase().replace(/[^a-z0-9]/g,'')}`;
      let r=await sb.storage.from('payment-proofs').upload(path,file,{contentType:file.type});if(r.error)throw r.error;
      r=await sb.rpc('attach_payment_proof',{p_token:order.token,p_file_path:path});if(r.error)throw r.error;
      show(`<h2>Comprobante recibido</h2><p>Revisaremos el pago del pedido ${esc(order.code)}.</p>`);order=null;
    }
  }catch(err){msg.textContent='No se pudo enviar: '+err.message;btn.disabled=false}
});
save();load();
})();
