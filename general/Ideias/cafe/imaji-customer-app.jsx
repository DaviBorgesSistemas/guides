import { useState, useEffect, useRef } from "react";

/* ─── PALETTE & TOKENS ──────────────────────────────────────────── */
const T = {
  bg:      "#0C0804",
  surface: "#160F09",
  card:    "#1E1410",
  border:  "#2E1E12",
  amber:   "#D4884A",
  amberL:  "#F0A86A",
  amberD:  "#8B4E1A",
  cream:   "#F5E6D3",
  muted:   "#8B6A4E",
  faint:   "#4A3020",
  green:   "#4ADE80",
  red:     "#F87171",
};

/* ─── MENU DATA ─────────────────────────────────────────────────── */
const categories = ["All","Hot","Cold","Food","Sweets"];
const menu = [
  { id:1,  name:"Caramel Macchiato",  cat:"Hot",    price:6.50, cal:210, emoji:"☕", desc:"Espresso, steamed milk, rich caramel drizzle",     popular:true,  time:"3 min" },
  { id:2,  name:"Flat White",         cat:"Hot",    price:5.00, cal:180, emoji:"☕", desc:"Double ristretto, silky microfoam",                 popular:false, time:"3 min" },
  { id:3,  name:"Matcha Latte",       cat:"Hot",    price:5.80, cal:160, emoji:"🍵", desc:"Ceremonial grade matcha, oat milk, honey",          popular:true,  time:"4 min" },
  { id:4,  name:"Cappuccino",         cat:"Hot",    price:4.80, cal:140, emoji:"☕", desc:"Bold espresso, equal parts milk and foam",          popular:false, time:"3 min" },
  { id:5,  name:"Cold Brew",          cat:"Cold",   price:4.50, cal:10,  emoji:"🧊", desc:"Steeped 18 hours, smooth & chocolatey",            popular:true,  time:"1 min" },
  { id:6,  name:"Vanilla Frappé",     cat:"Cold",   price:6.20, cal:310, emoji:"🥤", desc:"Blended espresso, vanilla bean, whipped cream",    popular:false, time:"4 min" },
  { id:7,  name:"Espresso Tonic",     cat:"Cold",   price:4.90, cal:60,  emoji:"🍋", desc:"Single origin espresso over sparkling tonic",      popular:true,  time:"2 min" },
  { id:8,  name:"Iced Matcha",        cat:"Cold",   price:5.50, cal:130, emoji:"🍵", desc:"Matcha, coconut milk, served over ice",            popular:false, time:"3 min" },
  { id:9,  name:"Butter Croissant",   cat:"Food",   price:3.80, cal:280, emoji:"🥐", desc:"Flaky, golden, baked fresh each morning",          popular:true,  time:"1 min" },
  { id:10, name:"Avocado Toast",      cat:"Food",   price:8.50, cal:340, emoji:"🥑", desc:"Sourdough, smashed avo, chilli flakes, lemon",     popular:false, time:"5 min" },
  { id:11, name:"Banana Bread",       cat:"Sweets", price:4.20, cal:390, emoji:"🍌", desc:"Warm slice, walnuts, brown sugar crust",            popular:false, time:"1 min" },
  { id:12, name:"Choco Lava Cake",    cat:"Sweets", price:6.00, cal:460, emoji:"🍫", desc:"Warm dark chocolate cake, molten centre",          popular:true,  time:"6 min" },
];

/* ─── HELPERS ───────────────────────────────────────────────────── */
const fmt = (n) => `R$ ${n.toFixed(2).replace(".",",")}`;
const total = (cart) => cart.reduce((s, i) => s + i.price * i.qty, 0);
const count = (cart) => cart.reduce((s, i) => s + i.qty, 0);

function useCart() {
  const [cart, setCart] = useState([]);
  const add = (item) => setCart(c => {
    const ex = c.find(x => x.id === item.id);
    return ex ? c.map(x => x.id===item.id ? {...x, qty:x.qty+1} : x) : [...c, {...item, qty:1}];
  });
  const remove = (id) => setCart(c => {
    const ex = c.find(x => x.id === id);
    if (!ex) return c;
    return ex.qty <= 1 ? c.filter(x => x.id !== id) : c.map(x => x.id===id ? {...x, qty:x.qty-1} : x);
  });
  const clear = () => setCart([]);
  const qty = (id) => cart.find(x => x.id===id)?.qty ?? 0;
  return { cart, add, remove, clear, qty };
}

/* ─── SPRING ANIMATION HOOK ─────────────────────────────────────── */
function useBounce(trigger) {
  const [bounce, setBounce] = useState(false);
  useEffect(() => {
    if (!trigger) return;
    setBounce(true);
    const t = setTimeout(() => setBounce(false), 350);
    return () => clearTimeout(t);
  }, [trigger]);
  return bounce;
}

/* ─── SCREENS ────────────────────────────────────────────────────── */

/* Splash */
function SplashScreen({ onDone }) {
  const [pct, setPct] = useState(0);
  useEffect(() => {
    const iv = setInterval(() => setPct(p => { if(p >= 100){ clearInterval(iv); setTimeout(onDone, 300); return 100; } return p + 4; }), 40);
    return () => clearInterval(iv);
  }, []);
  return (
    <div style={{ display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", height:"100%", background: T.bg, gap:24 }}>
      <div style={{ position:"relative", animation:"logoIn 0.8s cubic-bezier(0.34,1.56,0.64,1) both" }}>
        <div style={{ width:80, height:80, borderRadius:24, background:`linear-gradient(135deg,${T.amber},${T.amberD})`, display:"flex", alignItems:"center", justifyContent:"center", fontSize:40, boxShadow:`0 0 60px ${T.amber}44` }}>☕</div>
      </div>
      <div style={{ textAlign:"center" }}>
        <div style={{ fontFamily:"'Playfair Display',serif", fontSize:30, fontWeight:700, color:T.cream, letterSpacing:"-0.02em" }}>Imaji</div>
        <div style={{ fontSize:11, color:T.muted, letterSpacing:"0.25em", textTransform:"uppercase", marginTop:2 }}>Coffee Co.</div>
      </div>
      <div style={{ width:120, height:3, background:T.card, borderRadius:4, overflow:"hidden", marginTop:16 }}>
        <div style={{ height:"100%", width:`${pct}%`, background:`linear-gradient(90deg,${T.amber},${T.amberL})`, borderRadius:4, transition:"width 0.04s linear" }}/>
      </div>
    </div>
  );
}

/* Home / Menu */
function HomeScreen({ cartObj, onOpenCart, onOpenDetail }) {
  const [cat, setCat] = useState("All");
  const { cart, add, qty } = cartObj;
  const cartCount = count(cart);
  const filtered = cat === "All" ? menu : menu.filter(m => m.cat === cat);
  const popular = menu.filter(m => m.popular);
  const bounceBag = useBounce(cartCount);

  return (
    <div style={{ height:"100%", overflowY:"auto", background:T.bg }}>
      {/* Hero header */}
      <div style={{ background:`linear-gradient(175deg,#2A1408 0%,${T.bg} 70%)`, padding:"48px 20px 20px", position:"relative", overflow:"hidden" }}>
        {/* Ambient circles */}
        <div style={{ position:"absolute", top:-60, right:-60, width:200, height:200, borderRadius:"50%", background:`radial-gradient(circle,${T.amber}18 0%,transparent 70%)`, pointerEvents:"none" }}/>
        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start" }}>
          <div>
            <div style={{ fontSize:13, color:T.muted, marginBottom:4 }}>☀️ Bom dia!</div>
            <div style={{ fontFamily:"'Playfair Display',serif", fontSize:26, fontWeight:700, color:T.cream, lineHeight:1.2 }}>O que vamos<br/>tomar hoje?</div>
          </div>
          <button onClick={onOpenCart} style={{ position:"relative", width:46, height:46, borderRadius:14, background:T.card, border:`1px solid ${T.border}`, cursor:"pointer", display:"flex", alignItems:"center", justifyContent:"center", fontSize:20, transform: bounceBag?"scale(1.25)":"scale(1)", transition:"transform 0.35s cubic-bezier(0.34,1.56,0.64,1)" }}>
            🛒
            {cartCount > 0 && (
              <div style={{ position:"absolute", top:-5, right:-5, width:18, height:18, borderRadius:"50%", background:T.amber, display:"flex", alignItems:"center", justifyContent:"center", fontSize:10, fontWeight:700, color:"#fff" }}>{cartCount}</div>
            )}
          </button>
        </div>

        {/* Table number */}
        <div style={{ marginTop:18, display:"inline-flex", alignItems:"center", gap:8, background:T.card, border:`1px solid ${T.border}`, borderRadius:20, padding:"6px 14px" }}>
          <div style={{ width:7, height:7, borderRadius:"50%", background:T.green, animation:"pulse 2s infinite" }}/>
          <span style={{ fontSize:12, color:T.muted }}>Mesa <span style={{ color:T.cream, fontWeight:600 }}>07</span></span>
        </div>
      </div>

      <div style={{ padding:"0 20px" }}>
        {/* Popular */}
        <div style={{ marginBottom:22 }}>
          <div style={{ fontSize:13, color:T.muted, fontWeight:600, letterSpacing:"0.08em", textTransform:"uppercase", marginBottom:14 }}>⭐ Mais Pedidos</div>
          <div style={{ display:"flex", gap:12, overflowX:"auto", paddingBottom:6, marginLeft:-20, paddingLeft:20, marginRight:-20, paddingRight:20 }}>
            {popular.map(item => {
              const q = qty(item.id);
              return (
                <div key={item.id} onClick={()=>onOpenDetail(item)} style={{ flexShrink:0, width:145, background:T.card, border:`1px solid ${T.border}`, borderRadius:18, padding:"14px 14px 12px", cursor:"pointer", position:"relative" }}>
                  <div style={{ fontSize:36, textAlign:"center", marginBottom:8 }}>{item.emoji}</div>
                  <div style={{ fontSize:12, fontWeight:700, color:T.cream, marginBottom:2, lineHeight:1.3 }}>{item.name}</div>
                  <div style={{ fontSize:11, color:T.muted, marginBottom:10 }}>{item.time}</div>
                  <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center" }}>
                    <div style={{ fontSize:13, fontWeight:700, color:T.amber }}>{fmt(item.price)}</div>
                    <button onClick={e=>{e.stopPropagation();add(item);}} style={{ width:26, height:26, borderRadius:8, background:`linear-gradient(135deg,${T.amber},${T.amberD})`, border:"none", color:"#fff", fontSize:16, cursor:"pointer", display:"flex", alignItems:"center", justifyContent:"center", fontWeight:700 }}>+</button>
                  </div>
                  {q > 0 && <div style={{ position:"absolute", top:10, right:10, width:16, height:16, borderRadius:"50%", background:T.amber, fontSize:9, fontWeight:700, color:"#fff", display:"flex", alignItems:"center", justifyContent:"center" }}>{q}</div>}
                </div>
              );
            })}
          </div>
        </div>

        {/* Category filter */}
        <div style={{ display:"flex", gap:8, marginBottom:16, overflowX:"auto", paddingBottom:4, marginLeft:-20, paddingLeft:20, marginRight:-20, paddingRight:20 }}>
          {categories.map(c => (
            <button key={c} onClick={()=>setCat(c)} style={{ flexShrink:0, padding:"7px 16px", borderRadius:20, border:"none", background: cat===c ? T.amber : T.card, color: cat===c ? "#fff" : T.muted, cursor:"pointer", fontSize:12, fontWeight: cat===c?700:400, transition:"all 0.15s" }}>{c}</button>
          ))}
        </div>

        {/* Grid */}
        <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:12, paddingBottom:100 }}>
          {filtered.map(item => {
            const q = qty(item.id);
            return (
              <div key={item.id} onClick={()=>onOpenDetail(item)} style={{ background:T.card, border:`1px solid ${T.border}`, borderRadius:18, padding:"16px 14px 12px", cursor:"pointer", position:"relative", transition:"transform 0.15s", active:{transform:"scale(0.97)"} }}>
                <div style={{ fontSize:34, textAlign:"center", marginBottom:8 }}>{item.emoji}</div>
                <div style={{ fontSize:12, fontWeight:700, color:T.cream, marginBottom:3, lineHeight:1.3 }}>{item.name}</div>
                <div style={{ fontSize:10, color:T.faint, marginBottom:10, lineHeight:1.4 }}>{item.desc.substring(0,42)}…</div>
                <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center" }}>
                  <div style={{ fontSize:13, fontWeight:700, color:T.amber }}>{fmt(item.price)}</div>
                  <button onClick={e=>{e.stopPropagation();add(item);}} style={{ width:28, height:28, borderRadius:9, background:`linear-gradient(135deg,${T.amber},${T.amberD})`, border:"none", color:"#fff", fontSize:17, cursor:"pointer", display:"flex", alignItems:"center", justifyContent:"center", fontWeight:700, boxShadow:`0 4px 12px ${T.amber}55` }}>+</button>
                </div>
                {q > 0 && <div style={{ position:"absolute", top:10, right:10, width:18, height:18, borderRadius:"50%", background:T.amber, fontSize:9, fontWeight:700, color:"#fff", display:"flex", alignItems:"center", justifyContent:"center" }}>{q}</div>}
              </div>
            );
          })}
        </div>
      </div>

      {/* Floating cart button */}
      {cartCount > 0 && (
        <button onClick={onOpenCart} style={{ position:"fixed", bottom:24, left:"50%", transform:"translateX(-50%)", background:`linear-gradient(135deg,${T.amber},${T.amberD})`, border:"none", borderRadius:18, padding:"14px 28px", cursor:"pointer", display:"flex", alignItems:"center", gap:12, boxShadow:`0 8px 30px ${T.amber}55`, zIndex:50, animation:"slideUp 0.3s cubic-bezier(0.34,1.56,0.64,1)" }}>
          <div style={{ width:24, height:24, borderRadius:8, background:"rgba(0,0,0,0.25)", display:"flex", alignItems:"center", justifyContent:"center", fontSize:13, fontWeight:700, color:"#fff" }}>{cartCount}</div>
          <span style={{ fontSize:14, fontWeight:700, color:"#fff" }}>Ver Carrinho</span>
          <span style={{ fontSize:14, fontWeight:700, color:"rgba(255,255,255,0.8)" }}>{fmt(total(cart))}</span>
        </button>
      )}
    </div>
  );
}

/* Item Detail Sheet */
function DetailSheet({ item, cartObj, onClose }) {
  const { add, remove, qty } = cartObj;
  const q = qty(item.id);
  const [note, setNote] = useState("");

  return (
    <div style={{ position:"absolute", inset:0, zIndex:80, display:"flex", flexDirection:"column", justifyContent:"flex-end" }}>
      <div onClick={onClose} style={{ position:"absolute", inset:0, background:"rgba(0,0,0,0.6)", backdropFilter:"blur(4px)" }}/>
      <div style={{ position:"relative", background:T.surface, borderRadius:"24px 24px 0 0", padding:"0 0 32px", animation:"sheetUp 0.35s cubic-bezier(0.34,1.2,0.64,1)" }}>
        {/* Drag handle */}
        <div style={{ display:"flex", justifyContent:"center", padding:"12px 0 0" }}>
          <div style={{ width:36, height:4, borderRadius:2, background:T.border }}/>
        </div>
        {/* Emoji hero */}
        <div style={{ textAlign:"center", fontSize:72, padding:"16px 0 8px", lineHeight:1 }}>{item.emoji}</div>

        <div style={{ padding:"0 24px" }}>
          <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:6 }}>
            <div style={{ fontFamily:"'Playfair Display',serif", fontSize:22, fontWeight:700, color:T.cream, flex:1, lineHeight:1.2 }}>{item.name}</div>
            <div style={{ fontSize:20, fontWeight:700, color:T.amber, marginLeft:12 }}>{fmt(item.price)}</div>
          </div>

          <div style={{ display:"flex", gap:10, marginBottom:16 }}>
            <div style={{ fontSize:11, color:T.muted, background:T.card, borderRadius:20, padding:"4px 10px" }}>⏱ {item.time}</div>
            <div style={{ fontSize:11, color:T.muted, background:T.card, borderRadius:20, padding:"4px 10px" }}>🔥 {item.cal} kcal</div>
            {item.popular && <div style={{ fontSize:11, color:T.amber, background:T.amberD+"33", borderRadius:20, padding:"4px 10px" }}>⭐ Popular</div>}
          </div>

          <div style={{ fontSize:13, color:T.muted, lineHeight:1.6, marginBottom:18 }}>{item.desc}</div>

          {/* Note */}
          <div style={{ marginBottom:22 }}>
            <div style={{ fontSize:11, color:T.faint, marginBottom:8, textTransform:"uppercase", letterSpacing:"0.08em" }}>Observações</div>
            <textarea value={note} onChange={e=>setNote(e.target.value)} placeholder="Ex: sem açúcar, leite vegetal…" style={{ width:"100%", background:T.card, border:`1px solid ${T.border}`, borderRadius:12, padding:"12px 14px", color:T.cream, fontSize:13, resize:"none", height:72, fontFamily:"'DM Sans',sans-serif", outline:"none" }}/>
          </div>

          {/* Qty + Add */}
          <div style={{ display:"flex", gap:12, alignItems:"center" }}>
            <div style={{ display:"flex", alignItems:"center", gap:0, background:T.card, border:`1px solid ${T.border}`, borderRadius:14, overflow:"hidden" }}>
              <button onClick={()=>remove(item.id)} style={{ width:42, height:42, border:"none", background:"transparent", color:T.amber, fontSize:20, cursor:"pointer", display:"flex", alignItems:"center", justifyContent:"center" }}>−</button>
              <div style={{ width:32, textAlign:"center", fontSize:15, fontWeight:700, color:T.cream }}>{q}</div>
              <button onClick={()=>add(item)} style={{ width:42, height:42, border:"none", background:"transparent", color:T.amber, fontSize:20, cursor:"pointer", display:"flex", alignItems:"center", justifyContent:"center" }}>+</button>
            </div>
            <button onClick={()=>{add(item);onClose();}} style={{ flex:1, height:48, borderRadius:14, border:"none", background:`linear-gradient(135deg,${T.amber},${T.amberD})`, color:"#fff", fontSize:14, fontWeight:700, cursor:"pointer", boxShadow:`0 6px 20px ${T.amber}44` }}>
              Adicionar · {fmt(item.price * (q+1))}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

/* Cart Screen */
function CartScreen({ cartObj, onBack, onCheckout }) {
  const { cart, add, remove } = cartObj;
  const sub = total(cart);
  const fee = 1.00;
  const tot = sub + fee;

  if (cart.length === 0) return (
    <div style={{ height:"100%", background:T.bg, display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", padding:32, gap:16 }}>
      <div style={{ fontSize:64 }}>🛒</div>
      <div style={{ fontFamily:"'Playfair Display',serif", fontSize:20, color:T.cream, textAlign:"center" }}>Carrinho vazio</div>
      <div style={{ fontSize:13, color:T.muted, textAlign:"center" }}>Adicione itens do cardápio para continuar</div>
      <button onClick={onBack} style={{ marginTop:8, padding:"12px 28px", borderRadius:14, border:"none", background:`linear-gradient(135deg,${T.amber},${T.amberD})`, color:"#fff", fontSize:14, fontWeight:700, cursor:"pointer" }}>Ver Cardápio</button>
    </div>
  );

  return (
    <div style={{ height:"100%", display:"flex", flexDirection:"column", background:T.bg }}>
      {/* Header */}
      <div style={{ padding:"48px 20px 16px", background:`linear-gradient(175deg,#2A1408 0%,${T.bg} 80%)` }}>
        <div style={{ display:"flex", alignItems:"center", gap:14 }}>
          <button onClick={onBack} style={{ width:38, height:38, borderRadius:11, background:T.card, border:`1px solid ${T.border}`, cursor:"pointer", fontSize:18, display:"flex", alignItems:"center", justifyContent:"center" }}>←</button>
          <div style={{ fontFamily:"'Playfair Display',serif", fontSize:22, fontWeight:700, color:T.cream }}>Meu Pedido</div>
        </div>
      </div>

      {/* Items */}
      <div style={{ flex:1, overflowY:"auto", padding:"0 20px" }}>
        {cart.map((item,i) => (
          <div key={item.id} style={{ display:"flex", alignItems:"center", gap:14, padding:"14px 0", borderBottom:`1px solid ${T.border}`, animation:`fadeUp 0.3s ease ${i*0.05}s both` }}>
            <div style={{ width:48, height:48, borderRadius:14, background:T.card, display:"flex", alignItems:"center", justifyContent:"center", fontSize:26, flexShrink:0 }}>{item.emoji}</div>
            <div style={{ flex:1, minWidth:0 }}>
              <div style={{ fontSize:14, fontWeight:600, color:T.cream, marginBottom:2 }}>{item.name}</div>
              <div style={{ fontSize:12, color:T.amber, fontWeight:700 }}>{fmt(item.price)}</div>
            </div>
            <div style={{ display:"flex", alignItems:"center", gap:0, background:T.card, border:`1px solid ${T.border}`, borderRadius:12 }}>
              <button onClick={()=>remove(item.id)} style={{ width:34, height:34, border:"none", background:"transparent", color:T.amber, fontSize:18, cursor:"pointer" }}>−</button>
              <div style={{ width:24, textAlign:"center", fontSize:13, fontWeight:700, color:T.cream }}>{item.qty}</div>
              <button onClick={()=>add(item)} style={{ width:34, height:34, border:"none", background:"transparent", color:T.amber, fontSize:18, cursor:"pointer" }}>+</button>
            </div>
          </div>
        ))}

        {/* Note box */}
        <div style={{ marginTop:18, marginBottom:10 }}>
          <div style={{ fontSize:11, color:T.faint, textTransform:"uppercase", letterSpacing:"0.08em", marginBottom:8 }}>Nota Geral</div>
          <textarea placeholder="Alguma observação para o pedido?" style={{ width:"100%", background:T.card, border:`1px solid ${T.border}`, borderRadius:12, padding:"12px 14px", color:T.cream, fontSize:13, resize:"none", height:60, fontFamily:"'DM Sans',sans-serif", outline:"none" }}/>
        </div>
      </div>

      {/* Summary + CTA */}
      <div style={{ padding:"16px 20px 32px", borderTop:`1px solid ${T.border}`, background:T.surface }}>
        <div style={{ display:"flex", flexDirection:"column", gap:8, marginBottom:16 }}>
          <div style={{ display:"flex", justifyContent:"space-between" }}>
            <span style={{ fontSize:13, color:T.muted }}>Subtotal</span>
            <span style={{ fontSize:13, color:T.cream }}>{fmt(sub)}</span>
          </div>
          <div style={{ display:"flex", justifyContent:"space-between" }}>
            <span style={{ fontSize:13, color:T.muted }}>Taxa de serviço</span>
            <span style={{ fontSize:13, color:T.cream }}>{fmt(fee)}</span>
          </div>
          <div style={{ height:1, background:T.border, margin:"4px 0" }}/>
          <div style={{ display:"flex", justifyContent:"space-between" }}>
            <span style={{ fontSize:15, fontWeight:700, color:T.cream }}>Total</span>
            <span style={{ fontSize:15, fontWeight:700, color:T.amber }}>{fmt(tot)}</span>
          </div>
        </div>
        <button onClick={onCheckout} style={{ width:"100%", height:52, borderRadius:16, border:"none", background:`linear-gradient(135deg,${T.amber},${T.amberD})`, color:"#fff", fontSize:15, fontWeight:700, cursor:"pointer", boxShadow:`0 8px 28px ${T.amber}55` }}>
          Confirmar Pedido
        </button>
      </div>
    </div>
  );
}

/* Confirmation Screen */
function ConfirmScreen({ cart, onDone }) {
  const [step, setStep] = useState(0); // 0=placing,1=confirmed,2=preparing,3=ready
  const steps = ["Enviando…","Confirmado ✓","Preparando…","Pronto! ☕"];
  const sub = total(cart) + 1;
  const orderNum = Math.floor(1000 + Math.random()*9000);

  useEffect(() => {
    const timers = [
      setTimeout(()=>setStep(1), 1000),
      setTimeout(()=>setStep(2), 2800),
    ];
    return () => timers.forEach(clearTimeout);
  }, []);

  return (
    <div style={{ height:"100%", background:T.bg, display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", padding:28, gap:0 }}>
      {/* Pulsing ring */}
      <div style={{ position:"relative", marginBottom:28 }}>
        {step >= 1 && <div style={{ position:"absolute", inset:-16, borderRadius:"50%", border:`2px solid ${T.amber}44`, animation:"ring 1.5s ease-out infinite" }}/>}
        {step >= 1 && <div style={{ position:"absolute", inset:-32, borderRadius:"50%", border:`1px solid ${T.amber}22`, animation:"ring 1.5s ease-out 0.4s infinite" }}/>}
        <div style={{ width:90, height:90, borderRadius:"50%", background: step>=1 ? `linear-gradient(135deg,${T.amber},${T.amberD})` : T.card, display:"flex", alignItems:"center", justifyContent:"center", fontSize:42, transition:"background 0.4s", boxShadow: step>=1 ? `0 0 50px ${T.amber}55` : "none" }}>
          {step === 0 ? "⏳" : step < 3 ? "☕" : "🎉"}
        </div>
      </div>

      <div style={{ fontFamily:"'Playfair Display',serif", fontSize:26, fontWeight:700, color:T.cream, textAlign:"center", marginBottom:6 }}>
        {step === 0 ? "Enviando pedido…" : step === 1 ? "Pedido Recebido!" : step === 2 ? "Preparando…" : "Pronto para retirar!"}
      </div>
      <div style={{ fontSize:13, color:T.muted, textAlign:"center", marginBottom:28 }}>
        {step >= 1 ? `Pedido #${orderNum} · Mesa 07` : "Aguarde um momento"}
      </div>

      {/* Progress steps */}
      <div style={{ display:"flex", alignItems:"center", gap:0, marginBottom:32 }}>
        {["Recebido","Preparando","Pronto"].map((s,i) => (
          <div key={i} style={{ display:"flex", alignItems:"center" }}>
            <div style={{ display:"flex", flexDirection:"column", alignItems:"center", gap:4 }}>
              <div style={{ width:28, height:28, borderRadius:"50%", background: step > i ? T.amber : step === i+1 ? T.amber+"88" : T.card, border:`2px solid ${step > i ? T.amber : T.border}`, display:"flex", alignItems:"center", justifyContent:"center", fontSize:12, color: step > i ? "#fff" : T.faint, transition:"all 0.4s", fontWeight:700 }}>
                {step > i ? "✓" : i+1}
              </div>
              <div style={{ fontSize:9, color: step > i ? T.amber : T.faint, fontWeight: step > i ? 600 : 400 }}>{s}</div>
            </div>
            {i < 2 && <div style={{ width:36, height:2, background: step > i+1 ? T.amber : T.border, margin:"0 4px 16px", transition:"background 0.4s" }}/>}
          </div>
        ))}
      </div>

      {/* Summary */}
      <div style={{ width:"100%", background:T.card, border:`1px solid ${T.border}`, borderRadius:18, padding:"16px 18px", marginBottom:24 }}>
        {cart.slice(0,3).map((item,i) => (
          <div key={i} style={{ display:"flex", justifyContent:"space-between", marginBottom:8 }}>
            <span style={{ fontSize:12, color:T.muted }}>{item.qty}× {item.name}</span>
            <span style={{ fontSize:12, color:T.cream }}>{fmt(item.price * item.qty)}</span>
          </div>
        ))}
        {cart.length > 3 && <div style={{ fontSize:11, color:T.faint, marginBottom:8 }}>+{cart.length-3} itens…</div>}
        <div style={{ borderTop:`1px solid ${T.border}`, paddingTop:10, display:"flex", justifyContent:"space-between" }}>
          <span style={{ fontSize:13, fontWeight:700, color:T.cream }}>Total</span>
          <span style={{ fontSize:13, fontWeight:700, color:T.amber }}>{fmt(sub)}</span>
        </div>
      </div>

      <button onClick={onDone} style={{ width:"100%", height:50, borderRadius:15, border:"none", background: step >= 2 ? `linear-gradient(135deg,${T.amber},${T.amberD})` : T.card, color: step >= 2 ? "#fff" : T.faint, fontSize:14, fontWeight:700, cursor: step >= 2 ? "pointer" : "default", transition:"all 0.4s", boxShadow: step >= 2 ? `0 6px 24px ${T.amber}44` : "none" }}>
        {step >= 2 ? "Fazer Novo Pedido" : "Aguardando confirmação…"}
      </button>
    </div>
  );
}

/* ─── APP ROOT ───────────────────────────────────────────────────── */
export default function ImajiCustomerApp() {
  const [screen, setScreen] = useState("splash"); // splash | home | cart | confirm
  const [detail, setDetail] = useState(null);
  const cartObj = useCart();

  const handleCheckout = () => { setScreen("confirm"); };
  const handleDone = () => { cartObj.clear(); setScreen("home"); };

  return (
    <div style={{ position:"relative", width:"100%", maxWidth:390, margin:"0 auto", height:"100vh", overflow:"hidden", background:T.bg, fontFamily:"'DM Sans',sans-serif", color:T.cream }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500;600;700&family=Playfair+Display:wght@600;700&display=swap');
        *{box-sizing:border-box;margin:0;padding:0;}
        ::-webkit-scrollbar{display:none;}
        textarea::placeholder{color:#4A3020;}
        textarea{color:#F5E6D3;}
        @keyframes pulse{0%,100%{opacity:1}50%{opacity:0.4}}
        @keyframes fadeUp{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:translateY(0)}}
        @keyframes slideUp{from{opacity:0;transform:translateX(-50%) translateY(20px)}to{opacity:1;transform:translateX(-50%) translateY(0)}}
        @keyframes sheetUp{from{transform:translateY(100%)}to{transform:translateY(0)}}
        @keyframes logoIn{from{opacity:0;transform:scale(0.5) rotate(-10deg)}to{opacity:1;transform:scale(1) rotate(0)}}
        @keyframes ring{from{transform:scale(1);opacity:0.6}to{transform:scale(1.6);opacity:0}}
      `}</style>

      {screen === "splash" && <SplashScreen onDone={()=>setScreen("home")}/>}

      {screen === "home" && (
        <HomeScreen
          cartObj={cartObj}
          onOpenCart={()=>setScreen("cart")}
          onOpenDetail={item=>setDetail(item)}
        />
      )}

      {screen === "cart" && (
        <CartScreen
          cartObj={cartObj}
          onBack={()=>setScreen("home")}
          onCheckout={handleCheckout}
        />
      )}

      {screen === "confirm" && (
        <ConfirmScreen cart={cartObj.cart} onDone={handleDone}/>
      )}

      {/* Detail sheet overlay */}
      {detail && screen === "home" && (
        <DetailSheet item={detail} cartObj={cartObj} onClose={()=>setDetail(null)}/>
      )}
    </div>
  );
}
