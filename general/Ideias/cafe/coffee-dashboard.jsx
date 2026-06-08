import { useState, useEffect } from "react";
import {
  AreaChart, Area, BarChart, Bar,
  XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, PieChart, Pie, Cell
} from "recharts";

/* ─── DATA ─────────────────────────────────────────────────────── */
const salesData = [
  { day: "Mon", revenue: 420 }, { day: "Tue", revenue: 680 },
  { day: "Wed", revenue: 540 }, { day: "Thu", revenue: 820 },
  { day: "Fri", revenue: 960 }, { day: "Sat", revenue: 1240 },
  { day: "Sun", revenue: 1080 },
];
const weeklyData = [
  { week: "W1", sales: 3200 }, { week: "W2", sales: 4100 },
  { week: "W3", sales: 3800 }, { week: "W4", sales: 5200 },
];
const topProducts = [
  { name: "Caramel Macchiato", orders: 142, revenue: 568, pct: 88, color: "#C8854A" },
  { name: "Matcha Latte",       orders: 118, revenue: 472, pct: 74, color: "#7AAD6E" },
  { name: "Cold Brew",          orders: 97,  revenue: 388, pct: 60, color: "#4A7FC8" },
  { name: "Espresso Tonic",     orders: 74,  revenue: 296, pct: 46, color: "#C84A7F" },
  { name: "Vanilla Frappé",     orders: 61,  revenue: 244, pct: 38, color: "#C8B84A" },
];
const allOrders = [
  { id: "#4821", customer: "Mariana Costa",   item: "Caramel Macchiato",    status: "Completed",   time: "2m ago",  total: "$6.50"  },
  { id: "#4820", customer: "Lucas Ferreira",  item: "Cold Brew + Croissant", status: "In Progress", time: "5m ago",  total: "$11.00" },
  { id: "#4819", customer: "Sofia Almeida",   item: "Matcha Latte",          status: "Completed",   time: "12m ago", total: "$5.80"  },
  { id: "#4818", customer: "Rafael Souza",    item: "Espresso Tonic",        status: "Completed",   time: "18m ago", total: "$4.90"  },
  { id: "#4817", customer: "Ana Lima",        item: "Vanilla Frappé",        status: "Cancelled",   time: "25m ago", total: "$6.20"  },
  { id: "#4816", customer: "Pedro Nunes",     item: "Cold Brew",             status: "Completed",   time: "31m ago", total: "$4.50"  },
  { id: "#4815", customer: "Juliana Melo",    item: "Caramel Macchiato",     status: "Completed",   time: "40m ago", total: "$6.50"  },
  { id: "#4814", customer: "Carlos Rocha",    item: "Espresso Tonic x2",     status: "In Progress", time: "48m ago", total: "$9.80"  },
];
const menuItems = [
  { name: "Caramel Macchiato", cat: "Hot", price: "$6.50", emoji: "☕", available: true },
  { name: "Espresso",          cat: "Hot", price: "$3.20", emoji: "☕", available: true },
  { name: "Cappuccino",        cat: "Hot", price: "$5.00", emoji: "☕", available: true },
  { name: "Matcha Latte",      cat: "Hot", price: "$5.80", emoji: "🍵", available: true },
  { name: "Cold Brew",         cat: "Cold", price: "$4.50", emoji: "🧊", available: true },
  { name: "Vanilla Frappé",    cat: "Cold", price: "$6.20", emoji: "🥤", available: true },
  { name: "Espresso Tonic",    cat: "Cold", price: "$4.90", emoji: "🧃", available: false },
  { name: "Iced Matcha",       cat: "Cold", price: "$5.50", emoji: "🍵", available: true },
  { name: "Croissant",         cat: "Food", price: "$3.80", emoji: "🥐", available: true },
  { name: "Avocado Toast",     cat: "Food", price: "$8.50", emoji: "🥑", available: false },
];
const customers = [
  { name: "Mariana Costa",  visits: 24, total: "$156.00", last: "2m ago",  avatar: "MC" },
  { name: "Lucas Ferreira", visits: 18, total: "$220.50", last: "5m ago",  avatar: "LF" },
  { name: "Sofia Almeida",  visits: 31, total: "$180.40", last: "12m ago", avatar: "SA" },
  { name: "Rafael Souza",   visits: 12, total: "$58.80",  last: "18m ago", avatar: "RS" },
  { name: "Ana Lima",       visits: 9,  total: "$55.80",  last: "25m ago", avatar: "AL" },
  { name: "Pedro Nunes",    visits: 27, total: "$121.50", last: "31m ago", avatar: "PN" },
  { name: "Juliana Melo",   visits: 15, total: "$97.50",  last: "40m ago", avatar: "JM" },
];
const navItems = [
  { icon: "⊞", label: "Dashboard" },
  { icon: "📋", label: "Orders"    },
  { icon: "☕", label: "Menu"      },
  { icon: "👤", label: "Customers" },
  { icon: "📊", label: "Analytics" },
  { icon: "⚙️", label: "Settings"  },
];
const statusColor = {
  Completed:    { bg: "#0D2E1A", text: "#4ADE80", dot: "#22C55E" },
  "In Progress":{ bg: "#2A1D08", text: "#FBB040", dot: "#F59E0B" },
  Cancelled:    { bg: "#2A0A0A", text: "#F87171", dot: "#EF4444" },
};

/* ─── HOOKS ─────────────────────────────────────────────────────── */
function useIsMobile() {
  const [mobile, setMobile] = useState(window.innerWidth < 768);
  useEffect(() => {
    const h = () => setMobile(window.innerWidth < 768);
    window.addEventListener("resize", h);
    return () => window.removeEventListener("resize", h);
  }, []);
  return mobile;
}

/* ─── SHARED ─────────────────────────────────────────────────────── */
const Card = ({ children, style }) => (
  <div className="card" style={{ background:"#1A1208", border:"1px solid #2A1E14", borderRadius:16, ...style }}>
    {children}
  </div>
);

const StatusBadge = ({ status }) => {
  const sc = statusColor[status];
  return (
    <span style={{ display:"inline-flex", alignItems:"center", gap:4, background:sc.bg, color:sc.text, borderRadius:20, padding:"3px 9px", fontSize:10, fontWeight:600, whiteSpace:"nowrap" }}>
      <span style={{ width:5, height:5, borderRadius:"50%", background:sc.dot, display:"inline-block" }} />
      {status}
    </span>
  );
};

const CustomTooltip = ({ active, payload, label }) =>
  active && payload?.length ? (
    <div style={{ background:"#1C1410", border:"1px solid #3A2A1A", borderRadius:10, padding:"8px 14px", color:"#F5E6D3", fontSize:12 }}>
      <div style={{ color:"#C8854A", fontWeight:700 }}>{label}</div>
      <div>${payload[0].value}</div>
    </div>
  ) : null;

/* ─── PAGE: DASHBOARD ────────────────────────────────────────────── */
function PageDashboard({ isMobile }) {
  const [period, setPeriod] = useState("Weekly");
  const stats = [
    { label:"Today's Revenue", value:"$936.40", change:"+12.4%", up:true,  icon:"💰", color:"#C8854A" },
    { label:"Total Orders",    value:"72",       change:"+8 orders", up:true,  icon:"📦", color:"#7AAD6E" },
    { label:"Avg Order Value", value:"$13.00",   change:"+1.2%",    up:true,  icon:"📈", color:"#4A7FC8" },
    { label:"Cancelled",       value:"4",        change:"-2 vs yesterday", up:false, icon:"❌", color:"#C84A7F" },
  ];

  return (
    <div style={{ display:"flex", flexDirection:"column", gap:14 }}>
      {/* Goal banner (mobile) */}
      {isMobile && (
        <div style={{ background:"linear-gradient(135deg,#1E1208,#2A1A0A)", border:"1px solid #3A2218", borderRadius:14, padding:"14px 16px", display:"flex", alignItems:"center", gap:12 }}>
          <div style={{ flex:1 }}>
            <div style={{ fontSize:12, fontWeight:600, color:"#F5E6D3", marginBottom:6 }}>Daily Revenue Goal · 78%</div>
            <div style={{ background:"#0E0A08", borderRadius:6, height:5, overflow:"hidden" }}>
              <div style={{ width:"78%", height:"100%", background:"linear-gradient(90deg,#C8854A,#E8A070)", borderRadius:6 }} />
            </div>
          </div>
          <div style={{ fontSize:18, fontWeight:700, color:"#C8854A", fontFamily:"'Playfair Display',serif" }}>$936<span style={{ fontSize:12 }}>/1200</span></div>
        </div>
      )}

      {/* Stats grid */}
      <div style={{ display:"grid", gridTemplateColumns: isMobile ? "1fr 1fr" : "repeat(4,1fr)", gap:12 }}>
        {stats.map((s,i) => (
          <Card key={i} style={{ padding:16, position:"relative", overflow:"hidden", animation:`fadeUp 0.5s ease ${i*0.07}s both` }}>
            <div style={{ position:"absolute", top:-10, right:-10, width:55, height:55, borderRadius:"50%", background:s.color+"22" }} />
            <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:10 }}>
              <div style={{ fontSize:10, color:"#8B6A4E", fontWeight:500 }}>{s.label}</div>
              <div style={{ width:30, height:30, borderRadius:8, background:s.color+"22", display:"flex", alignItems:"center", justifyContent:"center", fontSize:14 }}>{s.icon}</div>
            </div>
            <div style={{ fontSize:isMobile?20:22, fontWeight:700, color:"#F5E6D3", fontFamily:"'Playfair Display',serif", marginBottom:4 }}>{s.value}</div>
            <div style={{ fontSize:10, color: s.up?"#4ADE80":"#F87171", fontWeight:500 }}>{s.up?"▲":"▼"} {s.change}</div>
          </Card>
        ))}
      </div>

      {/* Charts */}
      <div style={{ display:"grid", gridTemplateColumns: isMobile ? "1fr" : "1.6fr 1fr", gap:14 }}>
        <Card style={{ padding:18 }}>
          <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:16 }}>
            <div>
              <div style={{ fontSize:14, fontWeight:700, color:"#F5E6D3" }}>Revenue Overview</div>
              <div style={{ fontSize:11, color:"#8B6A4E" }}>This week</div>
            </div>
            <div style={{ display:"flex", gap:4 }}>
              {(isMobile ? ["Daily","Weekly"] : ["Daily","Weekly","Monthly"]).map(p=>(
                <button key={p} onClick={()=>setPeriod(p)} style={{ padding:"4px 10px", borderRadius:7, border:"none", background: period===p?"rgba(200,133,74,0.2)":"transparent", color: period===p?"#C8854A":"#5C4030", cursor:"pointer", fontSize:10, fontWeight: period===p?600:400 }}>{p}</button>
              ))}
            </div>
          </div>
          <ResponsiveContainer width="100%" height={150}>
            <AreaChart data={salesData} margin={{ top:4, right:4, bottom:0, left:-22 }}>
              <defs>
                <linearGradient id="rg" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#C8854A" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#C8854A" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#2A1E14" vertical={false}/>
              <XAxis dataKey="day" tick={{ fill:"#5C4030", fontSize:10 }} axisLine={false} tickLine={false}/>
              <YAxis tick={{ fill:"#5C4030", fontSize:10 }} axisLine={false} tickLine={false}/>
              <Tooltip content={<CustomTooltip/>}/>
              <Area type="monotone" dataKey="revenue" stroke="#C8854A" strokeWidth={2} fill="url(#rg)" dot={{ fill:"#C8854A", r:2.5, strokeWidth:0 }} activeDot={{ r:4 }}/>
            </AreaChart>
          </ResponsiveContainer>
        </Card>
        <Card style={{ padding:18 }}>
          <div style={{ marginBottom:16 }}>
            <div style={{ fontSize:14, fontWeight:700, color:"#F5E6D3" }}>Weekly Sales</div>
            <div style={{ fontSize:11, color:"#8B6A4E" }}>Orders per week</div>
          </div>
          <ResponsiveContainer width="100%" height={150}>
            <BarChart data={weeklyData} margin={{ top:4, right:4, bottom:0, left:-22 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#2A1E14" vertical={false}/>
              <XAxis dataKey="week" tick={{ fill:"#5C4030", fontSize:10 }} axisLine={false} tickLine={false}/>
              <YAxis tick={{ fill:"#5C4030", fontSize:10 }} axisLine={false} tickLine={false}/>
              <Tooltip content={<CustomTooltip/>}/>
              <Bar dataKey="sales" fill="#C8854A" radius={[5,5,0,0]} maxBarSize={36}/>
            </BarChart>
          </ResponsiveContainer>
        </Card>
      </div>

      {/* Bottom row */}
      <div style={{ display:"grid", gridTemplateColumns: isMobile ? "1fr" : "1.6fr 1fr", gap:14 }}>
        <Card style={{ padding:18 }}>
          <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:14 }}>
            <div style={{ fontSize:14, fontWeight:700, color:"#F5E6D3" }}>Recent Orders</div>
            <div style={{ fontSize:11, color:"#C8854A", cursor:"pointer" }}>View all →</div>
          </div>
          {isMobile ? <OrderCardList orders={allOrders.slice(0,4)}/> : <OrderTableFull orders={allOrders.slice(0,5)}/>}
        </Card>
        <Card style={{ padding:18 }}>
          <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:14 }}>
            <div style={{ fontSize:14, fontWeight:700, color:"#F5E6D3" }}>Top Products</div>
            <div style={{ fontSize:11, color:"#C8854A", cursor:"pointer" }}>This week</div>
          </div>
          <div style={{ display:"flex", flexDirection:"column", gap:12 }}>
            {topProducts.slice(0, isMobile?4:5).map((p,i)=>(
              <div key={i}>
                <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:4 }}>
                  <div style={{ display:"flex", alignItems:"center", gap:8 }}>
                    <div style={{ width:26, height:26, borderRadius:7, background:p.color+"22", display:"flex", alignItems:"center", justifyContent:"center", fontSize:13 }}>☕</div>
                    <div>
                      <div style={{ fontSize:12, fontWeight:600, color:"#D4C0A8" }}>{p.name}</div>
                      <div style={{ fontSize:10, color:"#5C4030" }}>{p.orders} orders</div>
                    </div>
                  </div>
                  <div style={{ fontSize:12, fontWeight:700, color:"#F5E6D3" }}>${p.revenue}</div>
                </div>
                <div style={{ background:"#0E0A08", borderRadius:4, height:4, overflow:"hidden" }}>
                  <div style={{ width:`${p.pct}%`, height:"100%", background:`linear-gradient(90deg,${p.color},${p.color}88)`, borderRadius:4 }}/>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}

/* ─── PAGE: ORDERS ───────────────────────────────────────────────── */
function PageOrders({ isMobile }) {
  const [filter, setFilter] = useState("All");
  const tabs = ["All","Completed","In Progress","Cancelled"];
  const filtered = filter === "All" ? allOrders : allOrders.filter(o => o.status === filter);
  return (
    <div>
      <div style={{ fontSize:18, fontWeight:700, color:"#F5E6D3", fontFamily:"'Playfair Display',serif", marginBottom:16 }}>Orders</div>
      {/* Filter tabs */}
      <div style={{ display:"flex", gap:8, marginBottom:16, flexWrap:"wrap" }}>
        {tabs.map(t => (
          <button key={t} onClick={()=>setFilter(t)} style={{ padding:"6px 14px", borderRadius:20, border:"none", background: filter===t?"#C8854A":"#1C1410", color: filter===t?"#fff":"#8B6A4E", cursor:"pointer", fontSize:12, fontWeight:filter===t?600:400, transition:"all 0.15s" }}>{t}</button>
        ))}
      </div>
      <Card style={{ padding:isMobile?14:18 }}>
        {isMobile
          ? <OrderCardList orders={filtered}/>
          : <OrderTableFull orders={filtered}/>
        }
        {filtered.length === 0 && (
          <div style={{ textAlign:"center", color:"#5C4030", fontSize:13, padding:"24px 0" }}>No orders found</div>
        )}
      </Card>
    </div>
  );
}

/* ─── PAGE: MENU ─────────────────────────────────────────────────── */
function PageMenu({ isMobile }) {
  const [cat, setCat] = useState("All");
  const cats = ["All","Hot","Cold","Food"];
  const filtered = cat === "All" ? menuItems : menuItems.filter(m => m.cat === cat);
  return (
    <div>
      <div style={{ fontSize:18, fontWeight:700, color:"#F5E6D3", fontFamily:"'Playfair Display',serif", marginBottom:16 }}>Menu</div>
      <div style={{ display:"flex", gap:8, marginBottom:16 }}>
        {cats.map(c => (
          <button key={c} onClick={()=>setCat(c)} style={{ padding:"6px 14px", borderRadius:20, border:"none", background: cat===c?"#C8854A":"#1C1410", color: cat===c?"#fff":"#8B6A4E", cursor:"pointer", fontSize:12, fontWeight:cat===c?600:400, transition:"all 0.15s" }}>{c}</button>
        ))}
      </div>
      <div style={{ display:"grid", gridTemplateColumns: isMobile?"1fr 1fr":"repeat(4,1fr)", gap:12 }}>
        {filtered.map((m,i) => (
          <Card key={i} style={{ padding:16, opacity: m.available?1:0.5 }}>
            <div style={{ fontSize:28, marginBottom:10, textAlign:"center" }}>{m.emoji}</div>
            <div style={{ fontSize:13, fontWeight:600, color:"#D4C0A8", marginBottom:4, textAlign:"center" }}>{m.name}</div>
            <div style={{ fontSize:11, color:"#8B6A4E", marginBottom:10, textAlign:"center" }}>{m.cat}</div>
            <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center" }}>
              <div style={{ fontSize:14, fontWeight:700, color:"#C8854A" }}>{m.price}</div>
              <span style={{ fontSize:10, padding:"2px 8px", borderRadius:10, background: m.available?"#0D2E1A":"#2A0A0A", color: m.available?"#4ADE80":"#F87171", fontWeight:600 }}>
                {m.available?"Active":"Off"}
              </span>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}

/* ─── PAGE: CUSTOMERS ────────────────────────────────────────────── */
function PageCustomers({ isMobile }) {
  return (
    <div>
      <div style={{ fontSize:18, fontWeight:700, color:"#F5E6D3", fontFamily:"'Playfair Display',serif", marginBottom:16 }}>Customers</div>
      <div style={{ display:"grid", gridTemplateColumns: isMobile?"1fr":"repeat(2,1fr)", gap:12 }}>
        {customers.map((c,i) => (
          <Card key={i} style={{ padding:16, display:"flex", alignItems:"center", gap:14 }}>
            <div style={{ width:44, height:44, borderRadius:"50%", background:"linear-gradient(135deg,#C8854A,#8B4513)", display:"flex", alignItems:"center", justifyContent:"center", fontSize:14, fontWeight:700, color:"#fff", flexShrink:0 }}>{c.avatar}</div>
            <div style={{ flex:1, minWidth:0 }}>
              <div style={{ fontSize:14, fontWeight:600, color:"#F5E6D3", marginBottom:3 }}>{c.name}</div>
              <div style={{ fontSize:11, color:"#8B6A4E" }}>{c.visits} visits · Last {c.last}</div>
            </div>
            <div style={{ textAlign:"right", flexShrink:0 }}>
              <div style={{ fontSize:14, fontWeight:700, color:"#C8854A" }}>{c.total}</div>
              <div style={{ fontSize:10, color:"#5C4030" }}>total spent</div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}

/* ─── PAGE: ANALYTICS ────────────────────────────────────────────── */
const pieData = [
  { name:"Hot", value:260, color:"#C8854A" },
  { name:"Cold", value:232, color:"#4A7FC8" },
  { name:"Food", value:60,  color:"#7AAD6E" },
];
function PageAnalytics({ isMobile }) {
  return (
    <div style={{ display:"flex", flexDirection:"column", gap:14 }}>
      <div style={{ fontSize:18, fontWeight:700, color:"#F5E6D3", fontFamily:"'Playfair Display',serif" }}>Analytics</div>
      <div style={{ display:"grid", gridTemplateColumns: isMobile?"1fr":"1fr 1fr", gap:14 }}>
        <Card style={{ padding:18 }}>
          <div style={{ fontSize:14, fontWeight:700, color:"#F5E6D3", marginBottom:4 }}>Revenue Trend</div>
          <div style={{ fontSize:11, color:"#8B6A4E", marginBottom:14 }}>7-day view</div>
          <ResponsiveContainer width="100%" height={160}>
            <AreaChart data={salesData} margin={{ top:4, right:4, bottom:0, left:-22 }}>
              <defs>
                <linearGradient id="ag" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#7AAD6E" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#7AAD6E" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#2A1E14" vertical={false}/>
              <XAxis dataKey="day" tick={{ fill:"#5C4030", fontSize:10 }} axisLine={false} tickLine={false}/>
              <YAxis tick={{ fill:"#5C4030", fontSize:10 }} axisLine={false} tickLine={false}/>
              <Tooltip content={<CustomTooltip/>}/>
              <Area type="monotone" dataKey="revenue" stroke="#7AAD6E" strokeWidth={2} fill="url(#ag)" dot={false}/>
            </AreaChart>
          </ResponsiveContainer>
        </Card>
        <Card style={{ padding:18 }}>
          <div style={{ fontSize:14, fontWeight:700, color:"#F5E6D3", marginBottom:4 }}>Sales by Category</div>
          <div style={{ fontSize:11, color:"#8B6A4E", marginBottom:14 }}>This week</div>
          <div style={{ display:"flex", alignItems:"center", gap:16 }}>
            <ResponsiveContainer width="50%" height={140}>
              <PieChart>
                <Pie data={pieData} cx="50%" cy="50%" innerRadius={40} outerRadius={60} paddingAngle={3} dataKey="value">
                  {pieData.map((e,i) => <Cell key={i} fill={e.color}/>)}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
            <div style={{ display:"flex", flexDirection:"column", gap:10 }}>
              {pieData.map((d,i) => (
                <div key={i} style={{ display:"flex", alignItems:"center", gap:8 }}>
                  <div style={{ width:10, height:10, borderRadius:3, background:d.color, flexShrink:0 }}/>
                  <div>
                    <div style={{ fontSize:12, color:"#D4C0A8", fontWeight:600 }}>{d.name}</div>
                    <div style={{ fontSize:10, color:"#5C4030" }}>{d.value} orders</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </Card>
      </div>
      <Card style={{ padding:18 }}>
        <div style={{ fontSize:14, fontWeight:700, color:"#F5E6D3", marginBottom:4 }}>Monthly Sales</div>
        <div style={{ fontSize:11, color:"#8B6A4E", marginBottom:14 }}>4-week breakdown</div>
        <ResponsiveContainer width="100%" height={150}>
          <BarChart data={weeklyData} margin={{ top:4, right:4, bottom:0, left:-22 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#2A1E14" vertical={false}/>
            <XAxis dataKey="week" tick={{ fill:"#5C4030", fontSize:10 }} axisLine={false} tickLine={false}/>
            <YAxis tick={{ fill:"#5C4030", fontSize:10 }} axisLine={false} tickLine={false}/>
            <Tooltip content={<CustomTooltip/>}/>
            <Bar dataKey="sales" fill="#4A7FC8" radius={[5,5,0,0]} maxBarSize={40}/>
          </BarChart>
        </ResponsiveContainer>
      </Card>
    </div>
  );
}

/* ─── PAGE: SETTINGS ─────────────────────────────────────────────── */
function PageSettings() {
  const [notif, setNotif] = useState(true);
  const [sound, setSound] = useState(false);
  const [dark,  setDark]  = useState(true);
  const Toggle = ({ value, onChange }) => (
    <div onClick={()=>onChange(!value)} style={{ width:40, height:22, borderRadius:11, background: value?"#C8854A":"#2A1E14", cursor:"pointer", position:"relative", transition:"background 0.2s", flexShrink:0 }}>
      <div style={{ position:"absolute", top:3, left: value?20:3, width:16, height:16, borderRadius:"50%", background:"#fff", transition:"left 0.2s" }}/>
    </div>
  );
  const Row = ({ label, sub, value, onChange }) => (
    <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", padding:"14px 0", borderBottom:"1px solid #2A1E14" }}>
      <div>
        <div style={{ fontSize:13, color:"#D4C0A8", fontWeight:500 }}>{label}</div>
        {sub && <div style={{ fontSize:11, color:"#5C4030", marginTop:2 }}>{sub}</div>}
      </div>
      <Toggle value={value} onChange={onChange}/>
    </div>
  );
  return (
    <div>
      <div style={{ fontSize:18, fontWeight:700, color:"#F5E6D3", fontFamily:"'Playfair Display',serif", marginBottom:16 }}>Settings</div>
      <div style={{ display:"flex", flexDirection:"column", gap:14 }}>
        {/* Profile */}
        <Card style={{ padding:18 }}>
          <div style={{ fontSize:12, color:"#5C4030", textTransform:"uppercase", letterSpacing:"0.1em", marginBottom:14 }}>Profile</div>
          <div style={{ display:"flex", alignItems:"center", gap:14, marginBottom:16 }}>
            <div style={{ width:56, height:56, borderRadius:"50%", background:"linear-gradient(135deg,#C8854A,#8B4513)", display:"flex", alignItems:"center", justifyContent:"center", fontSize:20, fontWeight:700, color:"#fff" }}>JD</div>
            <div>
              <div style={{ fontSize:15, fontWeight:600, color:"#F5E6D3" }}>João Dias</div>
              <div style={{ fontSize:12, color:"#8B6A4E" }}>joao@imajicoffee.com</div>
              <div style={{ fontSize:11, color:"#C8854A", marginTop:3 }}>Store Manager</div>
            </div>
          </div>
          <button style={{ padding:"9px 18px", borderRadius:10, border:"1px solid #3A2218", background:"transparent", color:"#C8854A", cursor:"pointer", fontSize:12, fontWeight:600 }}>Edit Profile</button>
        </Card>
        {/* Notifications */}
        <Card style={{ padding:18 }}>
          <div style={{ fontSize:12, color:"#5C4030", textTransform:"uppercase", letterSpacing:"0.1em", marginBottom:4 }}>Preferences</div>
          <Row label="Push Notifications" sub="New orders and alerts"   value={notif} onChange={setNotif}/>
          <Row label="Order Sound"        sub="Play sound on new order" value={sound} onChange={setSound}/>
          <Row label="Dark Mode"          sub="Current theme"           value={dark}  onChange={setDark}/>
        </Card>
        {/* Danger */}
        <Card style={{ padding:18 }}>
          <div style={{ fontSize:12, color:"#5C4030", textTransform:"uppercase", letterSpacing:"0.1em", marginBottom:14 }}>Store</div>
          <div style={{ fontSize:13, color:"#D4C0A8", marginBottom:3, fontWeight:500 }}>Imaji Coffee Co.</div>
          <div style={{ fontSize:11, color:"#5C4030", marginBottom:14 }}>Rua das Flores, 123 · São Paulo</div>
          <button style={{ padding:"9px 18px", borderRadius:10, border:"1px solid #3A2218", background:"transparent", color:"#F87171", cursor:"pointer", fontSize:12, fontWeight:600 }}>Sign Out</button>
        </Card>
      </div>
    </div>
  );
}

/* ─── ORDER TABLE (desktop) ─────────────────────────────────────── */
function OrderTableFull({ orders }) {
  return (
    <table style={{ width:"100%", borderCollapse:"collapse" }}>
      <thead>
        <tr>{["Order","Customer","Item","Status","Time","Total"].map(h=>(
          <th key={h} style={{ fontSize:10, color:"#5C4030", fontWeight:600, textAlign:"left", paddingBottom:10, paddingRight:10, textTransform:"uppercase", letterSpacing:"0.06em" }}>{h}</th>
        ))}</tr>
      </thead>
      <tbody>
        {orders.map((o,i)=>(
          <tr key={i} className="order-row" style={{ borderTop:"1px solid #2A1E14", cursor:"pointer", transition:"background 0.15s" }}>
            <td style={{ padding:"10px 10px 10px 0", fontSize:11, color:"#C8854A", fontWeight:600 }}>{o.id}</td>
            <td style={{ padding:"10px 10px 10px 0", fontSize:12, color:"#D4C0A8" }}>{o.customer}</td>
            <td style={{ padding:"10px 10px 10px 0", fontSize:11, color:"#8B6A4E", maxWidth:130, whiteSpace:"nowrap", overflow:"hidden", textOverflow:"ellipsis" }}>{o.item}</td>
            <td style={{ padding:"10px 10px 10px 0" }}><StatusBadge status={o.status}/></td>
            <td style={{ padding:"10px 10px 10px 0", fontSize:10, color:"#5C4030" }}>{o.time}</td>
            <td style={{ padding:"10px 0", fontSize:12, color:"#F5E6D3", fontWeight:600 }}>{o.total}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

/* ─── ORDER CARDS (mobile) ──────────────────────────────────────── */
function OrderCardList({ orders }) {
  return (
    <div style={{ display:"flex", flexDirection:"column", gap:10 }}>
      {orders.map((o,i) => (
        <div key={i} style={{ background:"#1C1410", borderRadius:12, padding:"13px 14px", border:"1px solid #2A1E14" }}>
          <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:5 }}>
            <span style={{ fontSize:12, color:"#C8854A", fontWeight:700 }}>{o.id}</span>
            <StatusBadge status={o.status}/>
          </div>
          <div style={{ fontSize:13, color:"#D4C0A8", fontWeight:600, marginBottom:2 }}>{o.customer}</div>
          <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center" }}>
            <div style={{ fontSize:11, color:"#8B6A4E" }}>{o.item}</div>
            <div style={{ fontSize:13, color:"#F5E6D3", fontWeight:700 }}>{o.total}</div>
          </div>
          <div style={{ fontSize:10, color:"#5C4030", marginTop:3 }}>{o.time}</div>
        </div>
      ))}
    </div>
  );
}

/* ─── MOBILE HEADER ─────────────────────────────────────────────── */
const pageTitle = ["Dashboard","Orders","Menu","Customers","Analytics"];
function MobileHeader({ activeNav }) {
  return (
    <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", padding:"16px 18px 12px", position:"sticky", top:0, background:"#0E0A08", zIndex:50, borderBottom:"1px solid #1C1410" }}>
      <div style={{ display:"flex", alignItems:"center", gap:10 }}>
        <div style={{ width:30, height:30, borderRadius:9, background:"linear-gradient(135deg,#C8854A,#8B4513)", display:"flex", alignItems:"center", justifyContent:"center", fontSize:15 }}>☕</div>
        <div style={{ fontFamily:"'Playfair Display',serif", fontSize:17, fontWeight:700, color:"#F5E6D3" }}>{pageTitle[activeNav] ?? "Imaji"}</div>
      </div>
      <div style={{ display:"flex", gap:10 }}>
        <div style={{ width:34, height:34, borderRadius:10, background:"#1C1410", border:"1px solid #2A1E14", display:"flex", alignItems:"center", justifyContent:"center", fontSize:14, position:"relative" }}>
          🔔
          <div style={{ position:"absolute", top:7, right:7, width:6, height:6, borderRadius:"50%", background:"#C8854A", animation:"pulse 2s infinite" }}/>
        </div>
        <div style={{ width:32, height:32, borderRadius:"50%", background:"linear-gradient(135deg,#C8854A,#8B4513)", display:"flex", alignItems:"center", justifyContent:"center", fontSize:12, fontWeight:700, color:"#fff" }}>JD</div>
      </div>
    </div>
  );
}

/* ─── BOTTOM NAV ────────────────────────────────────────────────── */
function BottomNav({ activeNav, setActiveNav }) {
  return (
    <div style={{ position:"fixed", bottom:0, left:0, right:0, zIndex:100, background:"#130F0B", borderTop:"1px solid #2A1E14", display:"flex", padding:"8px 0 10px" }}>
      {navItems.slice(0,5).map((item,i) => (
        <button key={i} onClick={()=>setActiveNav(i)} style={{ flex:1, display:"flex", flexDirection:"column", alignItems:"center", gap:2, border:"none", background:"transparent", color: activeNav===i?"#C8854A":"#5C4030", cursor:"pointer", fontSize:10, fontWeight: activeNav===i?600:400, padding:"4px 0", transition:"color 0.15s" }}>
          <span style={{ fontSize:19 }}>{item.icon}</span>
          <span style={{ fontSize:9 }}>{item.label}</span>
          {activeNav===i && <div style={{ width:16, height:2, borderRadius:2, background:"#C8854A", marginTop:1 }}/>}
        </button>
      ))}
    </div>
  );
}

/* ─── SIDEBAR ───────────────────────────────────────────────────── */
function Sidebar({ activeNav, setActiveNav }) {
  return (
    <div style={{ width:220, background:"#130F0B", borderRight:"1px solid #2A1E14", display:"flex", flexDirection:"column", padding:"26px 14px", gap:3, position:"sticky", top:0, height:"100vh", flexShrink:0 }}>
      <div style={{ display:"flex", alignItems:"center", gap:10, marginBottom:32, paddingLeft:8 }}>
        <div style={{ width:34, height:34, borderRadius:10, background:"linear-gradient(135deg,#C8854A,#8B4513)", display:"flex", alignItems:"center", justifyContent:"center", fontSize:17 }}>☕</div>
        <div>
          <div style={{ fontFamily:"'Playfair Display',serif", fontSize:16, fontWeight:700, color:"#F5E6D3" }}>Imaji</div>
          <div style={{ fontSize:10, color:"#8B6A4E", letterSpacing:"0.1em", textTransform:"uppercase" }}>Coffee Co.</div>
        </div>
      </div>
      <div style={{ fontSize:10, color:"#5C4030", letterSpacing:"0.12em", textTransform:"uppercase", paddingLeft:12, marginBottom:8 }}>Main Menu</div>
      {navItems.map((item,i) => (
        <button key={i} className="nav-item" onClick={()=>setActiveNav(i)} style={{ display:"flex", alignItems:"center", gap:12, padding:"10px 12px", borderRadius:10, border:"none", background: activeNav===i?"rgba(200,133,74,0.15)":"transparent", color: activeNav===i?"#C8854A":"#8B6A4E", cursor:"pointer", fontSize:13, fontWeight: activeNav===i?600:400, textAlign:"left", transition:"all 0.15s", borderLeft: activeNav===i?"2px solid #C8854A":"2px solid transparent" }}>
          <span style={{ fontSize:15 }}>{item.icon}</span>{item.label}
        </button>
      ))}
      <div style={{ marginTop:"auto" }}>
        <div style={{ background:"linear-gradient(135deg,#1E1208,#2A1A0A)", border:"1px solid #3A2218", borderRadius:14, padding:14, marginBottom:16 }}>
          <div style={{ fontSize:12, fontWeight:600, color:"#F5E6D3", marginBottom:3 }}>Today's Goal</div>
          <div style={{ fontSize:11, color:"#8B6A4E", marginBottom:10 }}>$1,200 daily revenue</div>
          <div style={{ background:"#0E0A08", borderRadius:6, height:5, overflow:"hidden" }}>
            <div style={{ width:"78%", height:"100%", background:"linear-gradient(90deg,#C8854A,#E8A070)", borderRadius:6 }}/>
          </div>
          <div style={{ fontSize:11, color:"#C8854A", marginTop:5, fontWeight:600 }}>78% achieved</div>
        </div>
        <div style={{ display:"flex", alignItems:"center", gap:10, paddingLeft:4 }}>
          <div style={{ width:32, height:32, borderRadius:"50%", background:"linear-gradient(135deg,#C8854A,#8B4513)", display:"flex", alignItems:"center", justifyContent:"center", fontSize:13, fontWeight:700, color:"#fff" }}>JD</div>
          <div>
            <div style={{ fontSize:12, fontWeight:600, color:"#F5E6D3" }}>João Dias</div>
            <div style={{ fontSize:11, color:"#8B6A4E" }}>Store Manager</div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ─── ROOT ───────────────────────────────────────────────────────── */
export default function CoffeeDashboard() {
  const isMobile = useIsMobile();
  const [activeNav, setActiveNav] = useState(0);

  const pages = [
    <PageDashboard  key="d" isMobile={isMobile}/>,
    <PageOrders     key="o" isMobile={isMobile}/>,
    <PageMenu       key="m" isMobile={isMobile}/>,
    <PageCustomers  key="c" isMobile={isMobile}/>,
    <PageAnalytics  key="a" isMobile={isMobile}/>,
    <PageSettings   key="s"/>,
  ];

  const CSS = `
    @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500;600;700&family=Playfair+Display:wght@600;700&display=swap');
    *{box-sizing:border-box;margin:0;padding:0;}
    ::-webkit-scrollbar{width:4px;}
    ::-webkit-scrollbar-track{background:#1C1410;}
    ::-webkit-scrollbar-thumb{background:#3A2A1A;border-radius:4px;}
    .nav-item:hover{background:rgba(200,133,74,0.1)!important;}
    .card{transition:transform 0.2s,box-shadow 0.2s;}
    .card:hover{transform:translateY(-2px);box-shadow:0 12px 40px rgba(0,0,0,0.4)!important;}
    .order-row:hover{background:rgba(200,133,74,0.05)!important;}
    @keyframes pulse{0%,100%{opacity:1}50%{opacity:0.4}}
    @keyframes fadeUp{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:translateY(0)}}
  `;

  if (isMobile) return (
    <div style={{ background:"#0E0A08", minHeight:"100vh", color:"#F5E6D3", fontFamily:"'DM Sans',sans-serif", paddingBottom:72 }}>
      <style>{CSS}</style>
      <MobileHeader activeNav={activeNav}/>
      <div style={{ padding:"16px 16px 0" }}>
        {/* Greeting only on dashboard */}
        {activeNav === 0 && (
          <div style={{ marginBottom:14 }}>
            <div style={{ fontFamily:"'Playfair Display',serif", fontSize:20, fontWeight:700, color:"#F5E6D3" }}>Good morning ☀️</div>
            <div style={{ fontSize:12, color:"#8B6A4E", marginTop:2 }}>Saturday, June 7 · Here's what's brewing</div>
          </div>
        )}
        {pages[activeNav]}
      </div>
      <BottomNav activeNav={activeNav} setActiveNav={setActiveNav}/>
    </div>
  );

  return (
    <div style={{ display:"flex", minHeight:"100vh", background:"#0E0A08", fontFamily:"'DM Sans',sans-serif", color:"#F5E6D3" }}>
      <style>{CSS}</style>
      <Sidebar activeNav={activeNav} setActiveNav={setActiveNav}/>
      <div style={{ flex:1, padding:"26px 26px", overflowY:"auto", minWidth:0 }}>
        {/* Desktop header */}
        <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:24 }}>
          <div>
            <div style={{ fontFamily:"'Playfair Display',serif", fontSize:22, fontWeight:700, color:"#F5E6D3" }}>
              {activeNav === 0 ? "Good morning, João ☀️" : navItems[activeNav].label}
            </div>
            <div style={{ fontSize:12, color:"#8B6A4E", marginTop:2 }}>Saturday, June 7 · Imaji Coffee Co.</div>
          </div>
          <div style={{ display:"flex", alignItems:"center", gap:10 }}>
            <div style={{ display:"flex", alignItems:"center", gap:8, background:"#1C1410", border:"1px solid #2A1E14", borderRadius:10, padding:"8px 13px" }}>
              <span style={{ fontSize:14 }}>🔔</span>
              <div style={{ width:7, height:7, borderRadius:"50%", background:"#C8854A", animation:"pulse 2s infinite" }}/>
            </div>
            <div style={{ background:"#1C1410", border:"1px solid #2A1E14", borderRadius:10, padding:"8px 13px", fontSize:12, color:"#8B6A4E" }}>🔍 Search...</div>
            <div style={{ background:"linear-gradient(135deg,#C8854A,#A0612A)", borderRadius:10, padding:"9px 17px", fontSize:13, fontWeight:600, color:"#fff", cursor:"pointer" }}>+ New Order</div>
          </div>
        </div>
        {pages[activeNav]}
      </div>
    </div>
  );
}
