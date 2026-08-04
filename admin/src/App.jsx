import { useEffect, useMemo, useRef, useState } from "react";
import {
  AlertTriangle, Boxes, ChevronRight, CircleDollarSign, FilePenLine, FileText, Gauge, LogOut,
  ImagePlus, Menu, PackageSearch, Plus, RefreshCw, Search, ShieldCheck, ShoppingBag,
  Sparkles, Pencil, Trash2, UserRound, UsersRound, Warehouse, X
} from "lucide-react";
import { LanguageSelector, useLanguagePreference } from "./language.js";

const nav = [
  { key: "dashboard", label: "经营概览", icon: Gauge },
  { key: "products", label: "产品资料库", icon: PackageSearch },
  { key: "customers", label: "客户资料库", icon: UsersRound },
  { key: "users", label: "用户管理", icon: ShieldCheck },
  { key: "quotes", label: "报价管理", icon: FileText },
  { key: "orders", label: "订单管理", icon: ShoppingBag },
  { key: "inventory", label: "库存管理", icon: Warehouse },
  { key: "pages", label: "网站内容", icon: FilePenLine }
];

const pageMeta = {
  dashboard: ["经营概览", "掌握今日销售、库存与客户动态"],
  products: ["产品资料库", "管理腕表资料、价格及网站展示状态"],
  customers: ["客户资料库", "保存联系资料、偏好及交易关系"],
  users: ["用户管理", "设置员工账号、角色与访问权限"],
  quotes: ["报价管理", "建立专业报价并转换为正式订单"],
  orders: ["订单管理", "跟进付款、交付及订单状态"],
  inventory: ["库存管理", "追踪每一枚腕表的序号、位置与状态"],
  pages: ["网站内容", "编辑网站页面、SEO 与发布状态"]
};

const statusText = {
  ACTIVE: "启用", DRAFT: "草稿", ARCHIVED: "已归档", IN_STOCK: "现货",
  RESERVED: "已预留", SOLD: "已售出", SERVICE: "维修中", TRANSFER: "调拨中",
  SENT: "已发送", ACCEPTED: "已接受", EXPIRED: "已过期", CANCELLED: "已取消",
  CONFIRMED: "已确认", COMPLETED: "已完成", UNPAID: "未付款", PARTIAL: "部分付款",
  PAID: "已付款", REFUNDED: "已退款", UNFULFILLED: "待安排", DELIVERED: "已交付",
  PUBLISHED: "已发布", ADMIN: "普通管理员", VIEWER: "只可浏览",
  SALES: "只可浏览", INVENTORY: "只可浏览", EDITOR: "只可浏览"
};

const websiteFilters = [
  { id: "all", label: "全部精选" },
  { id: "new", label: "最新到店" },
  { id: "classic", label: "经典款式" },
  { id: "sport", label: "运动腕表" }
];

const websiteCategoryLabel = (value) =>
  websiteFilters.find((filter) => filter.id === value)?.label || "未分类";

const websiteOrigin = (import.meta.env.VITE_WEBSITE_ORIGIN || "http://localhost:4173").replace(/\/$/, "");
const cmsPreviewImage = (url) => url?.startsWith("/assets/") ? `${websiteOrigin}${url}` : url;

const money = (cents = 0) => new Intl.NumberFormat("zh-CN", {
  style: "currency", currency: "HKD", maximumFractionDigits: 0
}).format(cents / 100);

const date = (value) => value ? new Intl.DateTimeFormat("zh-CN", {
  year: "numeric", month: "short", day: "numeric"
}).format(new Date(value)) : "—";

async function api(path, options = {}) {
  const isFormData = options.body instanceof FormData;
  const response = await fetch(path, {
    credentials: "include",
    headers: { ...(isFormData ? {} : { "Content-Type": "application/json" }), ...(options.headers || {}) },
    ...options
  });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(payload.error || "操作失败");
  return payload;
}

function useRoute() {
  const read = () => location.hash.replace(/^#\/?/, "") || "dashboard";
  const [route, setRoute] = useState(read);
  useEffect(() => {
    const handler = () => setRoute(read());
    addEventListener("hashchange", handler);
    return () => removeEventListener("hashchange", handler);
  }, []);
  return route;
}

function Login({ onLogin, language, setLanguage }) {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    setError("");
    const form = new FormData(event.currentTarget);
    try {
      const result = await api("/api/auth/login", {
        method: "POST",
        body: JSON.stringify({ email: form.get("email"), password: form.get("password") })
      });
      onLogin(result.user);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="login-page">
      <section className="login-brand">
        <img src="/timing-logo.jpg" alt="天时钟表珠宝" />
        <p className="eyebrow">TIMING SERVICE · HONG KONG</p>
        <h1>时间之外，<br />生意之内。</h1>
        <p>统一管理产品、客户、报价、订单、库存与网站内容。</p>
      </section>
      <section className="login-panel">
        <div className="login-language"><LanguageSelector language={language} setLanguage={setLanguage} /></div>
        <div className="login-card">
          <span className="icon-box"><ShieldCheck size={22} /></span>
          <p className="eyebrow">SECURE ADMIN</p>
          <h2>登录管理后台</h2>
          <p className="muted">请输入已授权的员工账号。</p>
          <form onSubmit={submit}>
            <label>电邮地址<input name="email" type="email" defaultValue="admin@timingservice.hk" required /></label>
            <label>密码<input name="password" type="password" autoComplete="current-password" required /></label>
            {error && <p className="form-error">{error}</p>}
            <button className="primary full" disabled={busy}>{busy ? "正在登录…" : "进入后台"}<ChevronRight size={16} /></button>
          </form>
          <p className="secure-note">安全管理账号 · 登录资料请妥善保管</p>
        </div>
      </section>
    </main>
  );
}

function Modal({ title, children, onClose, wide = false, cms = false }) {
  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <section className={`modal ${wide ? "modal-wide" : ""} ${cms ? "modal-cms" : ""}`} role="dialog" aria-modal="true" aria-label={title}>
        <header><div><p className="eyebrow">TIMING ADMIN</p><h2>{title}</h2></div><button className="icon-button" onClick={onClose}><X /></button></header>
        {children}
      </section>
    </div>
  );
}

function Badge({ value }) {
  return <span className={`badge badge-${String(value).toLowerCase()}`}>{statusText[value] || value}</span>;
}

function Empty({ text }) {
  return <div className="empty"><Boxes size={28} /><p>{text}</p></div>;
}

function Dashboard({ data }) {
  if (!data) return <Loading />;
  const cards = [
    ["在售产品", data.metrics.products, PackageSearch],
    ["客户总数", data.metrics.customers, UsersRound],
    ["现货库存", data.metrics.stock, Warehouse],
    ["进行中报价", data.metrics.quotes, FileText],
    ["处理中订单", data.metrics.orders, ShoppingBag]
  ];
  return (
    <>
      <div className="metric-grid">
        {cards.map(([label, value, Icon], index) => (
          <article className="metric-card" key={label}>
            <div><span className="metric-index">0{index + 1}</span><Icon size={19} /></div>
            <strong>{value}</strong><p>{label}</p>
          </article>
        ))}
      </div>
      <div className="dashboard-grid">
        <section className="panel">
          <PanelHead eyebrow="RECENT ORDERS" title="最近订单" />
          {data.recentOrders.length ? (
            <div className="compact-list">
              {data.recentOrders.map((order) => (
                <div key={order.id}>
                  <span className="list-icon"><ShoppingBag size={17} /></span>
                  <div><strong>{order.orderNumber}</strong><p>{order.customer.name}</p></div>
                  <div className="align-right"><strong>{money(order.totalCents)}</strong><Badge value={order.status} /></div>
                </div>
              ))}
            </div>
          ) : <Empty text="暂时没有订单" />}
        </section>
        <section className="panel">
          <PanelHead eyebrow="STOCK ATTENTION" title="库存提示" />
          <div className="compact-list">
            {data.lowStock.map((item) => (
              <div key={item.id}>
                <span className="list-icon gold"><Warehouse size={17} /></span>
                <div><strong>{item.name}</strong><p>{item.sku}</p></div>
                <span className="stock-count">{item.count} 件</span>
              </div>
            ))}
          </div>
        </section>
      </div>
    </>
  );
}

function PanelHead({ eyebrow, title, action }) {
  return <header className="panel-head"><div><p className="eyebrow">{eyebrow}</p><h2>{title}</h2></div>{action}</header>;
}

function Loading() {
  return <div className="loading"><RefreshCw className="spin" /><span>正在读取资料…</span></div>;
}

function Products({ data, openCreate, openEdit, openDelete, canManage }) {
  const [filter, setFilter] = useState("all");
  const filteredProducts = (data || []).filter((product) =>
    filter === "all" || product.websiteCategory === filter
  );

  return <section className="panel">
    <header className="product-toolbar">
      <div>
        <p className="eyebrow">PRODUCT DATABASE</p>
        <nav className="filter-tabs" aria-label="网站产品分类">
          {websiteFilters.map((item) => (
            <button
              type="button"
              key={item.id}
              className={filter === item.id ? "active" : ""}
              onClick={() => setFilter(item.id)}
              aria-pressed={filter === item.id}
            >
              {item.label}
            </button>
          ))}
        </nav>
      </div>
      {canManage && <button className="primary" onClick={openCreate}><Plus size={16} />新增产品</button>}
    </header>
    {!data ? <Loading /> : <div className="table-wrap"><table>
      <thead><tr><th>产品</th><th>品牌／型号</th><th>参考编号</th><th>售价</th><th>库存</th><th>网站分类</th><th>网站</th><th>状态</th><th>操作</th></tr></thead>
      <tbody>{filteredProducts.map((product) => <tr key={product.id}>
        <td><div className="product-cell">{product.coverImage ? <img src={product.coverImage} alt="" /> : <span />}<div><strong>{product.displayName}</strong><small>{product.sku}</small></div></div></td>
        <td>{product.brand}<small>{product.model}</small></td><td>{product.referenceNumber || "—"}</td>
        <td className="money">{money(product.retailPriceCents)}</td><td>{product.inventoryUnits.filter((u) => u.status === "IN_STOCK").length}</td>
        <td>{websiteCategoryLabel(product.websiteCategory)}</td><td>{product.websiteVisible ? "显示" : "隐藏"}</td><td><Badge value={product.status} /></td>
        <td>{canManage ? <div className="row-actions"><button type="button" onClick={() => openEdit(product)}><Pencil size={14} />编辑</button><button type="button" className="delete-action" onClick={() => openDelete(product)}><Trash2 size={14} />删除</button></div> : <span className="muted">只可浏览</span>}</td>
      </tr>)}</tbody>
    </table></div>}
    {data && !filteredProducts.length && <Empty text="这个分类暂时没有产品" />}
  </section>;
}

function Customers({ data, openCreate, openEdit, openDelete, canManage }) {
  return <section className="panel">
    <PanelHead eyebrow="CUSTOMER DATABASE" title={`${data?.length || 0} 位客户`} action={canManage && <button className="primary" onClick={openCreate}><Plus size={16} />新增客户</button>} />
    {!data ? <Loading /> : <div className="table-wrap"><table>
      <thead><tr><th>客户</th><th>联络方式</th><th>偏好渠道</th><th>报价</th><th>订单</th><th>最近更新</th><th>操作</th></tr></thead>
      <tbody>{data.map((customer) => <tr key={customer.id}>
        <td><strong>{customer.name}</strong><small>{customer.customerNumber}{customer.companyName ? ` · ${customer.companyName}` : ""}</small></td>
        <td>{customer.phone || customer.email || "—"}<small>{customer.email}</small></td><td>{customer.preferredContact}</td>
        <td>{customer._count.quotes}</td><td>{customer._count.orders}</td><td>{date(customer.updatedAt)}</td>
        <td>{canManage ? <div className="row-actions"><button type="button" onClick={() => openEdit(customer)}><Pencil size={14} />编辑</button><button type="button" className="delete-action" onClick={() => openDelete(customer)}><Trash2 size={14} />删除</button></div> : <span className="muted">只可浏览</span>}</td>
      </tr>)}</tbody>
    </table></div>}
  </section>;
}

function Users({ data, openCreate, openEdit, openDelete, currentUserId, canManage }) {
  return <section className="panel">
    <PanelHead eyebrow="ACCESS CONTROL" title={`${data?.length || 0} 个员工账号`} action={canManage && <button className="primary" onClick={openCreate}><Plus size={16} />新增用户</button>} />
    {!data ? <Loading /> : <div className="table-wrap"><table>
      <thead><tr><th>用户</th><th>角色</th><th>状态</th><th>最后登录</th><th>操作</th></tr></thead>
      <tbody>{data.map((user) => <tr key={user.id}>
        <td><strong>{user.name}</strong><small>{user.email}</small></td><td><Badge value={user.role} /></td>
        <td><span className={`live-dot ${user.active ? "" : "off"}`} />{user.active ? "启用" : "停用"}</td>
        <td>{date(user.lastLoginAt)}</td><td>{canManage ? <div className="row-actions"><button type="button" onClick={() => openEdit(user)}><Pencil size={14} />编辑</button>{user.id !== currentUserId && <button type="button" className="delete-action" onClick={() => openDelete(user)}><Trash2 size={14} />删除</button>}</div> : <span className="muted">只可浏览</span>}</td>
      </tr>)}</tbody>
    </table></div>}
  </section>;
}

function Quotes({ data, openCreate, openEdit, openDelete, convert, canManage }) {
  return <section className="panel">
    <PanelHead eyebrow="QUOTATIONS" title={`${data?.length || 0} 份报价`} action={canManage && <button className="primary" onClick={openCreate}><Plus size={16} />建立报价</button>} />
    {!data ? <Loading /> : <div className="table-wrap"><table>
      <thead><tr><th>报价编号</th><th>客户</th><th>项目</th><th>金额</th><th>有效期</th><th>状态</th><th>操作</th></tr></thead>
      <tbody>{data.map((quote) => <tr key={quote.id}>
        <td><strong>{quote.quoteNumber}</strong><small>{quote.owner.name}</small></td><td>{quote.customer.name}</td>
        <td>{quote.items.length}</td><td className="money">{money(quote.totalCents)}</td><td>{date(quote.validUntil)}</td>
        <td><Badge value={quote.status} /></td><td>{canManage ? <div className="row-actions">{quote.status !== "ACCEPTED" && <button type="button" className="promote-action" onClick={() => convert(quote)}>转为订单</button>}<button type="button" onClick={() => openEdit(quote)}><Pencil size={14} />编辑</button><button type="button" className="delete-action" onClick={() => openDelete(quote)}><Trash2 size={14} />删除</button></div> : <span className="muted">只可浏览</span>}</td>
      </tr>)}</tbody>
    </table></div>}
  </section>;
}

function Orders({ data, openEdit, openDelete, canManage }) {
  return <section className="panel">
    <PanelHead eyebrow="SALES ORDERS" title={`${data?.length || 0} 张订单`} />
    {!data ? <Loading /> : data.length ? <div className="table-wrap"><table>
      <thead><tr><th>订单编号</th><th>客户</th><th>金额</th><th>付款</th><th>交付</th><th>状态</th><th>日期</th><th>操作</th></tr></thead>
      <tbody>{data.map((order) => <tr key={order.id}>
        <td><strong>{order.orderNumber}</strong><small>{order.owner.name}</small></td><td>{order.customer.name}</td>
        <td className="money">{money(order.totalCents)}</td><td><Badge value={order.paymentStatus} /></td>
        <td>{statusText[order.fulfillmentStatus] || order.fulfillmentStatus}</td><td><Badge value={order.status} /></td><td>{date(order.createdAt)}</td>
        <td>{canManage ? <div className="row-actions"><button type="button" onClick={() => openEdit(order)}><Pencil size={14} />编辑</button><button type="button" className="delete-action" onClick={() => openDelete(order)}><Trash2 size={14} />删除</button></div> : <span className="muted">只可浏览</span>}</td>
      </tr>)}</tbody>
    </table></div> : <Empty text="报价获接受后，可转换成正式订单" />}
  </section>;
}

function Inventory({ data, openCreate, changeStatus, canManage }) {
  return <section className="panel">
    <PanelHead eyebrow="SERIALIZED INVENTORY" title={`${data?.units?.length || 0} 件实物库存`} action={canManage && <button className="primary" onClick={openCreate}><Plus size={16} />收货入库</button>} />
    {!data ? <Loading /> : <div className="table-wrap"><table>
      <thead><tr><th>腕表</th><th>序号</th><th>存放位置</th><th>成本</th><th>状态</th><th>快速操作</th></tr></thead>
      <tbody>{data.units.map((unit) => <tr key={unit.id}>
        <td><strong>{unit.product.displayName}</strong><small>{unit.product.sku}</small></td><td>{unit.serialNumber || "未记录"}</td>
        <td>{unit.location.name}</td><td className="money">{money(unit.acquisitionCostCents)}</td><td><Badge value={unit.status} /></td>
        <td className="action-row">{canManage ? unit.status === "IN_STOCK" && <><button className="text-button" onClick={() => changeStatus(unit, "RESERVED")}>预留</button><button className="text-button" onClick={() => changeStatus(unit, "SOLD")}>售出</button></> : <span className="muted">只可浏览</span>}</td>
      </tr>)}</tbody>
    </table></div>}
  </section>;
}

function Pages({ data, openEdit, canManage }) {
  return <div className="content-grid">
    {data?.map((page) => <article className="page-card" key={page.id}>
      <div className="page-preview"><Sparkles size={22} /><span>/{page.slug}</span></div>
      <div className="page-card-body"><Badge value={page.status} /><h2>{page.title}</h2><p>{page.seoDescription || "尚未填写 SEO 描述"}</p>
        <div><span>{page.sections.length} 个内容区块</span><span>更新于 {date(page.updatedAt)}</span></div>
        {canManage && <button className="secondary full" onClick={() => openEdit(page)}><FilePenLine size={16} />编辑页面</button>}
      </div>
    </article>)}
  </div>;
}

function FormActions({ onClose, busy, label = "保存资料" }) {
  return <div className="form-actions"><button type="button" className="secondary" onClick={onClose}>取消</button><button className="primary" disabled={busy}>{busy ? "正在保存…" : label}</button></div>;
}

function CreateForm({ type, context, product, record, currentUserId, onClose, onSaved }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [imagePreview, setImagePreview] = useState(product?.coverImage || "");
  const isEditingProduct = type === "product" && Boolean(product);
  const isEditingRecord = Boolean(record);
  const titles = {
    product: isEditingProduct ? "编辑产品" : "新增产品",
    customer: isEditingRecord ? "编辑客户" : "新增客户",
    user: isEditingRecord ? "编辑用户" : "新增用户",
    inventory: "收货入库",
    quote: isEditingRecord ? "编辑报价" : "建立报价",
    order: "编辑订单"
  };

  useEffect(() => () => {
    if (imagePreview.startsWith("blob:")) URL.revokeObjectURL(imagePreview);
  }, [imagePreview]);

  async function submit(event) {
    event.preventDefault();
    setBusy(true); setError("");
    const f = new FormData(event.currentTarget);
    try {
      if (type === "product") {
        const imageFile = f.get("coverImage");
        let coverImage = product?.coverImage || null;
        if (imageFile instanceof File && imageFile.size) {
          const uploadData = new FormData();
          uploadData.append("image", imageFile);
          coverImage = (await api("/api/uploads/product", { method: "POST", body: uploadData })).url;
        }
        await api(isEditingProduct ? `/api/products/${product.id}` : "/api/products", { method: isEditingProduct ? "PATCH" : "POST", body: JSON.stringify({
          sku: f.get("sku"), brand: f.get("brand"), model: f.get("model"), displayName: f.get("displayName"),
          referenceNumber: f.get("referenceNumber"), category: f.get("category"), websiteCategory: f.get("websiteCategory"),
          retailPriceCents: Math.round(Number(f.get("price")) * 100), costPriceCents: Math.round(Number(f.get("cost")) * 100),
          featured: f.get("featured") === "on", websiteVisible: f.get("websiteVisible") === "on", coverImage
        }) });
      }
      if (type === "customer") await api(isEditingRecord ? `/api/customers/${record.id}` : "/api/customers", { method: isEditingRecord ? "PATCH" : "POST", body: JSON.stringify({
        type: f.get("customerType"), name: f.get("name"), companyName: f.get("companyName"),
        email: f.get("email"), phone: f.get("phone"), whatsapp: f.get("whatsapp"),
        preferredContact: f.get("preferredContact"), notes: f.get("notes")
      }) });
      if (type === "user") {
        const userPayload = { name: f.get("name"), email: f.get("email"), active: f.get("active") !== "false" };
        if (f.get("role")) userPayload.role = f.get("role");
        if (!isEditingRecord) userPayload.password = f.get("password");
        await api(isEditingRecord ? `/api/users/${record.id}` : "/api/users", { method: isEditingRecord ? "PATCH" : "POST", body: JSON.stringify(userPayload) });
      }
      if (type === "inventory") await api("/api/inventory", { method: "POST", body: JSON.stringify({
        productId: f.get("productId"), serialNumber: f.get("serialNumber"), locationId: f.get("locationId"),
        acquisitionCostCents: Math.round(Number(f.get("cost")) * 100), sellingPriceCents: Math.round(Number(f.get("price")) * 100)
      }) });
      if (type === "quote") {
        const selectedProduct = context.products.find((item) => item.id === f.get("productId")) || record?.items?.[0]?.product;
        await api(isEditingRecord ? `/api/quotes/${record.id}` : "/api/quotes", { method: isEditingRecord ? "PATCH" : "POST", body: JSON.stringify({
          customerId: f.get("customerId"), validUntil: f.get("validUntil"), notes: f.get("notes"),
          status: f.get("status") || undefined,
          discountCents: Math.round(Number(f.get("discount") || 0) * 100),
          items: [{ productId: selectedProduct.id, description: `${selectedProduct.brand} ${selectedProduct.model}`, quantity: 1, unitPriceCents: Math.round(Number(f.get("price")) * 100), discountCents: 0 }]
        }) });
      }
      if (type === "order") await api(`/api/orders/${record.id}`, { method: "PATCH", body: JSON.stringify({
        customerId: f.get("customerId"), status: f.get("status"), paymentStatus: f.get("paymentStatus"),
        fulfillmentStatus: f.get("fulfillmentStatus"), depositCents: Math.round(Number(f.get("deposit") || 0) * 100),
        notes: f.get("notes")
      }) });
      onSaved();
    } catch (err) { setError(err.message); } finally { setBusy(false); }
  }

  return <Modal title={titles[type]} onClose={onClose} wide={["product", "quote", "order"].includes(type)}>
    <form className="modal-form" onSubmit={submit}>
      {type === "product" && <>
        <label className={`image-upload ${imagePreview ? "has-image" : ""}`}>
          <input
            className="visually-hidden"
            type="file"
            name="coverImage"
            accept="image/jpeg,image/png,image/webp"
            onChange={(event) => {
              if (imagePreview.startsWith("blob:")) URL.revokeObjectURL(imagePreview);
              const file = event.target.files?.[0];
              setImagePreview(file ? URL.createObjectURL(file) : product?.coverImage || "");
            }}
          />
          {imagePreview
            ? <img src={imagePreview} alt="产品图片预览" />
            : <span className="image-upload-icon"><ImagePlus size={25} /></span>}
          <span className="image-upload-copy">
            <strong>{imagePreview ? "已选择产品图片" : "上传产品图片"}</strong>
            <small>{imagePreview ? "点击可更换图片" : "支持 JPG、PNG、WebP，最大 8 MB"}</small>
          </span>
          <span className="image-upload-action">{imagePreview ? "更换图片" : "选择图片"}</span>
        </label>
        <div className="form-grid"><label>SKU<input name="sku" required placeholder="TS-NEW-005" defaultValue={product?.sku || ""} /></label><label>品牌<input name="brand" required placeholder="Rolex" defaultValue={product?.brand || ""} /></label>
          <label>型号<input name="model" required placeholder="Submariner" defaultValue={product?.model || ""} /></label><label>显示名称<input name="displayName" required placeholder="Ocean Black" defaultValue={product?.displayName || ""} /></label>
          <label>参考编号<input name="referenceNumber" placeholder="126610LN" defaultValue={product?.referenceNumber || ""} /></label><label>腕表类型<input name="category" required placeholder="潜水腕表" defaultValue={product?.category || ""} /></label>
          <label>网站分类<select name="websiteCategory" defaultValue={product?.websiteCategory || "new"}><option value="new">最新到店</option><option value="classic">经典款式</option><option value="sport">运动腕表</option></select></label>
          <label>售价（HKD）<input name="price" type="number" min="0" required defaultValue={product ? product.retailPriceCents / 100 : ""} /></label><label>成本（HKD）<input name="cost" type="number" min="0" required defaultValue={product ? (product.costPriceCents || 0) / 100 : ""} /></label></div>
        <div className="check-row"><label><input type="checkbox" name="featured" defaultChecked={product?.featured || false} />精选产品</label><label><input type="checkbox" name="websiteVisible" defaultChecked={product?.websiteVisible || false} />在网站显示</label></div>
      </>}
      {type === "customer" && <><div className="form-grid"><label>客户类别<select name="customerType" defaultValue={record?.type || "INDIVIDUAL"}><option value="INDIVIDUAL">个人</option><option value="COMPANY">公司</option></select></label>
        <label>客户姓名<input name="name" required defaultValue={record?.name || ""} /></label><label>公司名称<input name="companyName" defaultValue={record?.companyName || ""} /></label><label>电邮<input name="email" type="email" defaultValue={record?.email || ""} /></label>
        <label>电话<input name="phone" defaultValue={record?.phone || ""} /></label><label>WhatsApp<input name="whatsapp" defaultValue={record?.whatsapp || ""} /></label><label>首选联络<select name="preferredContact" defaultValue={record?.preferredContact || "WHATSAPP"}><option>WHATSAPP</option><option>PHONE</option><option>EMAIL</option></select></label></div>
        <label>备注<textarea name="notes" rows="3" defaultValue={record?.notes || ""} /></label></>}
      {type === "user" && <div className="form-grid one"><label>姓名<input name="name" required defaultValue={record?.name || ""} /></label><label>电邮<input name="email" type="email" required defaultValue={record?.email || ""} /></label>
        {!isEditingRecord && <label>初始密码<input name="password" type="password" minLength="8" required /></label>}<label>角色<select name="role" defaultValue={record?.role === "ADMIN" ? "ADMIN" : "VIEWER"} disabled={isEditingRecord && record.id === currentUserId}><option value="ADMIN">普通管理员</option><option value="VIEWER">只可浏览</option></select></label>
        {isEditingRecord && record.id !== currentUserId && <label>账号状态<select name="active" defaultValue={String(record.active)}><option value="true">启用</option><option value="false">停用</option></select></label>}
        {isEditingRecord && record.id === currentUserId && <p className="field-note">当前登录账号不能停用或删除。</p>}</div>}
      {type === "inventory" && <div className="form-grid one"><label>产品<select name="productId">{context.products.map((p) => <option key={p.id} value={p.id}>{p.sku} · {p.displayName}</option>)}</select></label>
        <label>腕表序号<input name="serialNumber" required /></label><label>存放位置<select name="locationId">{context.locations.map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}</select></label>
        <label>采购成本（HKD）<input name="cost" type="number" min="0" required /></label><label>建议售价（HKD）<input name="price" type="number" min="0" required /></label></div>}
      {type === "quote" && <QuoteFields context={context} quote={record} />}
      {type === "order" && <OrderFields context={context} order={record} />}
      {error && <p className="form-error">{error}</p>}<FormActions onClose={onClose} busy={busy} label={type === "quote" && !isEditingRecord ? "建立报价" : isEditingProduct || isEditingRecord ? "保存修改" : "保存资料"} />
    </form>
  </Modal>;
}

function DeleteDialog({ kind, record, onClose, onDeleted }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function removeProduct() {
    setBusy(true);
    setError("");
    try {
      const endpoint = kind === "product" ? "products" : kind === "customer" ? "customers" : kind === "user" ? "users" : kind === "quote" ? "quotes" : "orders";
      await api(`/api/${endpoint}/${record.id}`, { method: "DELETE" });
      onDeleted();
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }

  const config = {
    product: { title: "删除产品", name: record.displayName, detail: `${record.sku} · ${record.brand} ${record.model}`, description: "产品将从资料库列表及网站隐藏。相关库存、报价、订单与稽核记录会安全保留。" },
    customer: { title: "删除客户", name: record.name, detail: record.customerNumber, description: "客户会从现有列表隐藏，过往报价、订单及联络稽核记录会保留。" },
    user: { title: "删除用户", name: record.name, detail: record.email, description: "用户账号会立即停用并从列表隐藏，过往操作与负责的交易记录会保留。" },
    quote: { title: "删除报价", name: record.quoteNumber, detail: `${record.customer.name} · ${money(record.totalCents)}`, description: "报价会标记为已取消并从列表隐藏，相关订单及稽核记录不会受影响。" },
    order: { title: "删除订单", name: record.orderNumber, detail: `${record.customer.name} · ${money(record.totalCents)}`, description: "订单会标记为已取消并从列表隐藏，付款、交付及稽核记录会保留。" }
  }[kind];

  return <Modal title={config.title} onClose={onClose}>
    <div className="confirm-dialog">
      <span className="warning-icon"><AlertTriangle size={23} /></span>
      <div><h3>确认删除 {config.name}？</h3><p>{config.description}</p><small>{config.detail}</small></div>
    </div>
    {error && <p className="form-error confirm-error">{error}</p>}
    <div className="confirm-actions"><button type="button" className="secondary" onClick={onClose}>取消</button><button type="button" className="danger" disabled={busy} onClick={removeProduct}>{busy ? "正在删除…" : "确认删除"}</button></div>
  </Modal>;
}

function QuoteFields({ context, quote }) {
  const quotedProduct = quote?.items?.[0]?.product;
  const products = quotedProduct && !context.products.some((item) => item.id === quotedProduct.id) ? [quotedProduct, ...context.products] : context.products;
  const customers = quote?.customer && !context.customers.some((item) => item.id === quote.customer.id) ? [quote.customer, ...context.customers] : context.customers;
  const [productId, setProductId] = useState(quote?.items?.[0]?.productId || products[0]?.id || "");
  const selectedProduct = products.find((item) => item.id === productId);
  const isOriginalProduct = quote?.items?.[0]?.productId === productId;
  const price = isOriginalProduct ? quote.items[0].unitPriceCents : selectedProduct?.retailPriceCents || 0;
  const valid = quote?.validUntil ? new Date(quote.validUntil).toISOString().slice(0, 10) : new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10);
  return <><div className="form-grid"><label>客户<select name="customerId" defaultValue={quote?.customerId || customers[0]?.id}>{customers.map((c) => <option key={c.id} value={c.id}>{c.customerNumber} · {c.name}{c.deletedAt ? "（已删除）" : ""}</option>)}</select></label>
    <label>腕表<select name="productId" value={productId} onChange={(e) => setProductId(e.target.value)}>{products.map((p) => <option key={p.id} value={p.id}>{p.sku} · {p.displayName}</option>)}</select></label>
    <label>报价金额（HKD）<input name="price" type="number" min="0" defaultValue={price / 100} key={`${productId}-${price}`} required /></label>
    <label>整单折扣（HKD）<input name="discount" type="number" min="0" defaultValue={(quote?.discountCents || 0) / 100} /></label><label>有效期<input name="validUntil" type="date" defaultValue={valid} /></label>
    {quote && <label>报价状态<select name="status" defaultValue={quote.status}><option value="DRAFT">草稿</option><option value="SENT">已发送</option><option value="ACCEPTED">已接受</option><option value="EXPIRED">已过期</option><option value="CANCELLED">已取消</option></select></label>}</div>
    <label>报价备注<textarea name="notes" rows="3" placeholder="付款安排、交付方式或其他条款" defaultValue={quote?.notes || ""} /></label></>;
}

function OrderFields({ context, order }) {
  const customers = !context.customers.some((item) => item.id === order.customer.id) ? [order.customer, ...context.customers] : context.customers;
  return <><div className="document-summary"><div><span>订单总额</span><strong>{money(order.totalCents)}</strong></div><div><span>当前尚欠</span><strong>{money(order.balanceCents)}</strong></div><div><span>订单项目</span><strong>{order.items.length}</strong></div></div>
    <div className="form-grid"><label>客户<select name="customerId" defaultValue={order.customerId}>{customers.map((customer) => <option key={customer.id} value={customer.id}>{customer.customerNumber} · {customer.name}{customer.deletedAt ? "（已删除）" : ""}</option>)}</select></label>
      <label>订单状态<select name="status" defaultValue={order.status}><option value="DRAFT">草稿</option><option value="CONFIRMED">已确认</option><option value="COMPLETED">已完成</option><option value="CANCELLED">已取消</option></select></label>
      <label>付款状态<select name="paymentStatus" defaultValue={order.paymentStatus}><option value="UNPAID">未付款</option><option value="PARTIAL">部分付款</option><option value="PAID">已付款</option><option value="REFUNDED">已退款</option></select></label>
      <label>交付状态<select name="fulfillmentStatus" defaultValue={order.fulfillmentStatus}><option value="UNFULFILLED">待安排</option><option value="RESERVED">已预留</option><option value="DELIVERED">已交付</option></select></label>
      <label>已收金额（HKD）<input name="deposit" type="number" min="0" max={order.totalCents / 100} defaultValue={order.depositCents / 100} required /></label></div>
    <label>订单备注<textarea name="notes" rows="3" defaultValue={order.notes || ""} placeholder="付款、交付或售后安排" /></label></>;
}

const cmsSectionConfig = {
  ANNOUNCEMENT: { label: "顶部公告", description: "网站最顶部的提示与预约入口", cta: true },
  HERO: { label: "首页主视觉", description: "第一屏标题、介绍、按钮及背景图片", image: true, aspect: 16 / 7, output: [1920, 840], cta: true, settings: [["eyebrow", "英文小标题"], ["secondaryCtaLabel", "第二按钮"], ["noteLabel", "右下角小标题"], ["noteValue", "右下角内容"]] },
  TRUST: { label: "服务承诺", description: "主视觉下方三项服务重点", settings: [["item1Title", "第一项标题"], ["item1Body", "第一项说明"], ["item2Title", "第二项标题"], ["item2Body", "第二项说明"], ["item3Title", "第三项标题"], ["item3Body", "第三项说明"]] },
  COLLECTION: { label: "腕表精选", description: "产品筛选区的标题及介绍", cta: true, settings: [["eyebrow", "英文小标题"]] },
  EDITORIAL: { label: "品牌精选横幅", description: "腕表目录后的大型图片横幅", image: true, aspect: 16 / 7, output: [1920, 840], cta: true, settings: [["eyebrow", "英文小标题"]] },
  SERVICES: { label: "专业服务", description: "服务介绍、图片及三项服务内容", image: true, aspect: 4 / 5, output: [1200, 1500], settings: [["eyebrow", "英文小标题"], ["imageBadge", "图片标记"], ["item1Title", "第一项标题"], ["item1Body", "第一项说明"], ["item2Title", "第二项标题"], ["item2Body", "第二项说明"], ["item3Title", "第三项标题"], ["item3Body", "第三项说明"]] },
  ABOUT: { label: "关于天时", description: "品牌观点与公司简介", settings: [["eyebrow", "英文小标题"]] },
  VISIT: { label: "到店鉴赏", description: "预约、地址、营业时间及联络资料", cta: true, settings: [["eyebrow", "英文小标题"], ["location", "地点"], ["locationNote", "地点说明"], ["hours", "营业时间"], ["hoursNote", "营业说明"], ["contact", "联络方式"]] },
  NEWSLETTER: { label: "电邮订阅", description: "订阅区标题、说明及按钮", cta: true, settings: [["eyebrow", "英文小标题"]] },
  FOOTER: { label: "页尾 Footer", description: "页尾简介、版权、地区及 Facebook 链接", cta: true, settings: [["location", "页尾地区"]] }
};

function CmsImageEditor({ file, config, onCancel, onConfirm }) {
  const canvasRef = useRef(null);
  const imageRef = useRef(null);
  const [zoom, setZoom] = useState(1);
  const [positionX, setPositionX] = useState(0);
  const [positionY, setPositionY] = useState(0);
  const [ready, setReady] = useState(false);
  const [saving, setSaving] = useState(false);
  const [imageUrl, setImageUrl] = useState("");
  const [loadError, setLoadError] = useState("");
  const aspect = config.aspect || 16 / 9;

  useEffect(() => {
    let active = true;
    const reader = new FileReader();
    setReady(false);
    setLoadError("");
    reader.onload = () => {
      if (active) setImageUrl(String(reader.result || ""));
    };
    reader.onerror = () => {
      if (active) setLoadError("图片读取失败，请重新选择 JPG、PNG 或 WebP 图片。");
    };
    reader.readAsDataURL(file);
    return () => {
      active = false;
      reader.abort();
    };
  }, [file]);

  function draw(canvas, width, height) {
    const image = imageRef.current;
    if (!image || !canvas) return;
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext("2d");
    const coverScale = Math.max(width / image.naturalWidth, height / image.naturalHeight);
    const scale = coverScale * zoom;
    const drawWidth = image.naturalWidth * scale;
    const drawHeight = image.naturalHeight * scale;
    const overflowX = Math.max(0, (drawWidth - width) / 2);
    const overflowY = Math.max(0, (drawHeight - height) / 2);
    const x = (width - drawWidth) / 2 - positionX * overflowX;
    const y = (height - drawHeight) / 2 - positionY * overflowY;
    context.clearRect(0, 0, width, height);
    context.drawImage(image, x, y, drawWidth, drawHeight);
  }

  useEffect(() => {
    if (ready) draw(canvasRef.current, 900, Math.round(900 / aspect));
  }, [ready, zoom, positionX, positionY, aspect]);

  async function confirm() {
    setSaving(true);
    const [width, height] = config.output || [1600, Math.round(1600 / aspect)];
    const output = document.createElement("canvas");
    draw(output, width, height);
    output.toBlob((blob) => {
      if (!blob) {
        setSaving(false);
        return;
      }
      onConfirm(new File([blob], file.name.replace(/\.[^.]+$/, "") + "-edited.jpg", { type: "image/jpeg" }));
    }, "image/jpeg", 0.9);
  }

  return <div className="image-editor-backdrop" role="presentation">
    <section className="image-editor-dialog" role="dialog" aria-modal="true" aria-label={`编辑${config.label}图片`}>
      <header><div><p className="eyebrow">IMAGE COMPOSER</p><h2>调整{config.label}图片</h2><p>先确认网站实际裁切范围，再保存图片。</p></div><button type="button" className="icon-button" onClick={onCancel} aria-label="关闭图片编辑器"><X /></button></header>
      <div className="image-editor-body">
        <div className="image-editor-preview" style={{ aspectRatio: aspect }}>
          <canvas ref={canvasRef} />
          {!ready && <span>{loadError || "正在读取图片…"}</span>}
          {imageUrl && <img ref={imageRef} src={imageUrl} alt="" onLoad={() => setReady(true)} onError={() => setLoadError("浏览器无法读取这张图片，请转换为 JPG、PNG 或 WebP 后再试。")} />}
          <i aria-hidden="true" />
        </div>
        <aside className="image-editor-controls">
          <div><span>输出比例</span><strong>{config.output?.[0]} × {config.output?.[1]} px</strong></div>
          <label>图片大小 <output>{Math.round(zoom * 100)}%</output><input type="range" min="1" max="3" step="0.01" value={zoom} onChange={(event) => setZoom(Number(event.target.value))} /></label>
          <label>左右位置 <output>{positionX > 0 ? "向左" : positionX < 0 ? "向右" : "居中"}</output><input type="range" min="-1" max="1" step="0.01" value={positionX} onChange={(event) => setPositionX(Number(event.target.value))} /></label>
          <label>上下位置 <output>{positionY > 0 ? "向上" : positionY < 0 ? "向下" : "居中"}</output><input type="range" min="-1" max="1" step="0.01" value={positionY} onChange={(event) => setPositionY(Number(event.target.value))} /></label>
          <button type="button" className="secondary full" onClick={() => { setZoom(1); setPositionX(0); setPositionY(0); }}>重设构图</button>
        </aside>
      </div>
      <footer><button type="button" className="secondary" onClick={onCancel}>取消</button><button type="button" className="primary" disabled={!ready || saving} onClick={confirm}>{saving ? "正在处理…" : "使用这张图片"}</button></footer>
    </section>
  </div>;
}

function PageEditor({ page, onClose, onSaved }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [sections, setSections] = useState(() => page.sections.map((section) => ({ ...section, settings: section.settings || {} })));
  const [uploading, setUploading] = useState("");
  const [imageEditor, setImageEditor] = useState(null);

  function updateSection(index, field, value) {
    setSections((current) => current.map((section, sectionIndex) => sectionIndex === index ? { ...section, [field]: value } : section));
  }

  function updateSetting(index, key, value) {
    setSections((current) => current.map((section, sectionIndex) => sectionIndex === index ? { ...section, settings: { ...(section.settings || {}), [key]: value } } : section));
  }

  async function uploadSectionImage(index, file) {
    if (!file) return;
    setUploading(sections[index].type);
    setError("");
    try {
      const body = new FormData();
      body.append("image", file);
      const result = await api("/api/uploads/page", { method: "POST", body });
      updateSection(index, "imageUrl", result.url);
    } catch (err) {
      setError(err.message);
    } finally {
      setUploading("");
    }
  }

  async function useEditedImage(file) {
    const editor = imageEditor;
    setImageEditor(null);
    await uploadSectionImage(editor.index, file);
  }

  async function submit(event) {
    event.preventDefault(); setBusy(true); setError("");
    const f = new FormData(event.currentTarget);
    try {
      await api(`/api/pages/${page.id}`, { method: "PATCH", body: JSON.stringify({
        title: f.get("title"), status: f.get("status"), seoTitle: f.get("seoTitle"), seoDescription: f.get("seoDescription"),
        sections: sections.map((section, index) => ({
          type: section.type, heading: section.heading, body: section.body, imageUrl: section.imageUrl,
          ctaLabel: section.ctaLabel, ctaUrl: section.ctaUrl, sortOrder: index, settings: section.settings
        }))
      }) });
      onSaved();
    } catch (err) { setError(err.message); } finally { setBusy(false); }
  }
  return <Modal title={`编辑 ${page.title}`} onClose={onClose} wide cms><form className="modal-form cms-form" onSubmit={submit}>
    <section className="cms-basics"><div><p className="eyebrow">PAGE SETTINGS</p><h3>页面与搜索设置</h3><p>这些资料控制后台名称、发布状态及搜索结果内容。</p></div>
      <div className="form-grid"><label>页面名称<input name="title" defaultValue={page.title} required /></label><label>发布状态<select name="status" defaultValue={page.status}><option value="DRAFT">草稿</option><option value="PUBLISHED">已发布</option><option value="ARCHIVED">已归档</option></select></label>
        <label>SEO 标题<input name="seoTitle" defaultValue={page.seoTitle || ""} /></label><label>SEO 描述<input name="seoDescription" defaultValue={page.seoDescription || ""} /></label></div>
    </section>
    <div className="cms-section-list"><div className="cms-list-heading"><div><p className="eyebrow">WEBSITE CONTENT</p><h3>按网页顺序编辑</h3></div><span>{sections.length} 个内容区块</span></div>
      {sections.map((section, index) => {
        const config = cmsSectionConfig[section.type] || { label: section.type, description: "网站内容区块" };
        return <details className="cms-section-card" key={`${section.type}-${index}`} open={index === 1}>
          <summary><span className="cms-order">{String(index + 1).padStart(2, "0")}</span>{section.imageUrl && <img src={cmsPreviewImage(section.imageUrl)} alt="" />}<div><strong>{config.label}</strong><small>{config.description}</small></div><ChevronRight size={18} /></summary>
          <div className="cms-section-fields">
            {config.image && <div className="cms-image-field"><span>区块图片</span><div>{section.imageUrl ? <img src={cmsPreviewImage(section.imageUrl)} alt={`${config.label}预览`} /> : <span className="image-upload-icon"><ImagePlus size={22} /></span>}<label className="secondary">{uploading === section.type ? "正在上传…" : "更换图片"}<input className="visually-hidden" type="file" accept="image/jpeg,image/png,image/webp" disabled={Boolean(uploading)} onChange={(event) => { const file = event.target.files?.[0]; if (file) setImageEditor({ index, file, config }); event.target.value = ""; }} /></label></div></div>}
            <div className="form-grid"><label>标题<input value={section.heading || ""} onChange={(event) => updateSection(index, "heading", event.target.value)} /></label><label>内容<textarea rows="3" value={section.body || ""} onChange={(event) => updateSection(index, "body", event.target.value)} /></label></div>
            {config.cta && <div className="form-grid"><label>按钮文字<input value={section.ctaLabel || ""} onChange={(event) => updateSection(index, "ctaLabel", event.target.value)} /></label><label>按钮链接<input value={section.ctaUrl || ""} onChange={(event) => updateSection(index, "ctaUrl", event.target.value)} /></label></div>}
            {config.settings?.length > 0 && <div className="cms-extra-fields"><p>更多内容</p><div className="form-grid">{config.settings.map(([key, label]) => <label key={key}>{label}<input value={section.settings?.[key] || ""} onChange={(event) => updateSetting(index, key, event.target.value)} /></label>)}</div></div>}
          </div>
        </details>;
      })}
    </div>
    {error && <p className="form-error">{error}</p>}<div className="cms-save-bar"><span>保存后，已发布页面会同步更新前台内容。</span><FormActions onClose={onClose} busy={busy || Boolean(uploading)} label="保存并同步网站" /></div>
    {imageEditor && <CmsImageEditor file={imageEditor.file} config={imageEditor.config} onCancel={() => setImageEditor(null)} onConfirm={useEditedImage} />}
  </form></Modal>;
}

export default function App() {
  const [language, setLanguage] = useLanguagePreference();
  const route = useRoute();
  const current = nav.some((item) => item.key === route) ? route : "dashboard";
  const [user, setUser] = useState(undefined);
  const [data, setData] = useState(null);
  const [dataRoute, setDataRoute] = useState(null);
  const [sidebar, setSidebar] = useState(false);
  const [modal, setModal] = useState(null);
  const [notice, setNotice] = useState("");
  const [context, setContext] = useState({});

  useEffect(() => { api("/api/auth/me").then((r) => setUser(r.user)).catch(() => setUser(null)); }, []);

  async function load() {
    if (!user) return;
    setData(null);
    setDataRoute(null);
    try {
      const endpoint = current === "dashboard" ? "/api/dashboard" : `/api/${current}`;
      const result = await api(endpoint);
      setData(result[current] ?? result);
      setDataRoute(current);
    } catch (err) { setNotice(err.message); }
  }

  useEffect(() => { load(); setSidebar(false); }, [current, user]);

  async function open(type) {
    const next = {};
    if (["inventory", "quote"].includes(type)) next.products = (await api("/api/products")).products;
    if (type === "inventory") next.locations = (await api("/api/inventory")).locations;
    if (type === "quote") next.customers = (await api("/api/customers")).customers;
    setContext(next); setModal(type);
  }

  async function openEdit(type, record) {
    const next = {};
    if (type === "quote") {
      const [products, customers] = await Promise.all([api("/api/products"), api("/api/customers")]);
      next.products = products.products;
      next.customers = customers.customers;
    }
    if (type === "order") next.customers = (await api("/api/customers")).customers;
    setContext(next);
    setModal({ type: `${type}-edit`, record });
  }

  async function changeStatus(unit, status) {
    await api(`/api/inventory/${unit.id}/status`, { method: "PATCH", body: JSON.stringify({ status, note: status === "SOLD" ? "后台快速标记售出" : "后台快速预留" }) });
    setNotice(status === "SOLD" ? "库存已标记为售出" : "库存已预留"); load();
  }

  async function convert(quote) {
    await api(`/api/quotes/${quote.id}/convert`, { method: "POST", body: "{}" });
    setNotice(`${quote.quoteNumber} 已转换为订单`); load();
  }

  async function logout() {
    await api("/api/auth/logout", { method: "POST" });
    setUser(null);
  }

  const title = pageMeta[current];
  const viewData = dataRoute === current ? data : null;
  const canManage = user?.role === "ADMIN";
  const content = useMemo(() => {
    if (current === "dashboard") return <Dashboard data={viewData} />;
    if (current === "products") return <Products data={viewData} openCreate={() => open("product")} openEdit={(product) => setModal({ type: "product-edit", product })} openDelete={(product) => setModal({ type: "product-delete", product })} canManage={canManage} />;
    if (current === "customers") return <Customers data={viewData} openCreate={() => open("customer")} openEdit={(record) => openEdit("customer", record)} openDelete={(record) => setModal({ type: "customer-delete", record })} canManage={canManage} />;
    if (current === "users") return <Users data={viewData} openCreate={() => open("user")} openEdit={(record) => openEdit("user", record)} openDelete={(record) => setModal({ type: "user-delete", record })} currentUserId={user.id} canManage={canManage} />;
    if (current === "quotes") return <Quotes data={viewData} openCreate={() => open("quote")} openEdit={(record) => openEdit("quote", record)} openDelete={(record) => setModal({ type: "quote-delete", record })} convert={convert} canManage={canManage} />;
    if (current === "orders") return <Orders data={viewData} openEdit={(record) => openEdit("order", record)} openDelete={(record) => setModal({ type: "order-delete", record })} canManage={canManage} />;
    if (current === "inventory") return <Inventory data={viewData} openCreate={() => open("inventory")} changeStatus={changeStatus} canManage={canManage} />;
    if (current === "pages") return <Pages data={viewData} openEdit={(page) => setModal({ type: "page", page })} canManage={canManage} />;
  }, [current, viewData, canManage, user?.id]);

  if (user === undefined) return <div className="boot"><RefreshCw className="spin" /></div>;
  if (!user) return <Login onLogin={setUser} language={language} setLanguage={setLanguage} />;

  return <div className="app-shell">
    <aside className={sidebar ? "sidebar open" : "sidebar"}>
      <div className="brand"><img src="/timing-logo.jpg" alt="" /><div><strong>TIMING</strong><span>管理后台</span></div><button className="mobile-close" onClick={() => setSidebar(false)}><X /></button></div>
      <nav>{nav.map(({ key, label, icon: Icon }) => <a key={key} href={`#/${key}`} className={current === key ? "active" : ""}><Icon size={18} /><span>{label}</span></a>)}</nav>
      <div className="sidebar-foot"><p>当前用户</p><strong>{user.name}</strong><span>{statusText[user.role]}</span><button onClick={logout}><LogOut size={16} />退出登录</button></div>
    </aside>
    <main className="main">
      <header className="topbar"><button className="menu-button" onClick={() => setSidebar(true)}><Menu /></button><div className="search-box"><Search size={17} /><input placeholder="搜索产品、客户或订单…" /></div><span className="branch-label">TST · MAIN STORE</span><LanguageSelector language={language} setLanguage={setLanguage} compact /><div className="avatar">{user.name.slice(0, 1)}</div></header>
      <div className="page">
        <header className="page-title"><div><p className="eyebrow">TIMING SERVICE OPERATIONS</p><h1>{title[0]}</h1><p>{title[1]}</p></div><div className="date-card"><span>今日</span><strong>{new Intl.DateTimeFormat("zh-CN", { month: "long", day: "numeric", weekday: "short" }).format(new Date())}</strong></div></header>
        {!canManage && <div className="readonly-notice"><ShieldCheck size={16} /><span>当前账号为只可浏览，不能新增、编辑、删除或更改状态。</span></div>}
        {content}
      </div>
    </main>
    {notice && <button className="toast" onClick={() => setNotice("")}>{notice}<X size={14} /></button>}
    {typeof modal === "string" && <CreateForm type={modal} context={context} onClose={() => setModal(null)} onSaved={() => { setModal(null); setNotice("资料已保存"); load(); }} />}
    {modal?.type === "product-edit" && <CreateForm type="product" product={modal.product} context={context} onClose={() => setModal(null)} onSaved={() => { setModal(null); setNotice("产品已更新"); load(); }} />}
    {modal?.type === "product-delete" && <DeleteDialog kind="product" record={modal.product} onClose={() => setModal(null)} onDeleted={() => { setModal(null); setNotice("产品已删除"); load(); }} />}
    {["customer", "user", "quote", "order"].map((kind) => modal?.type === `${kind}-edit` && <CreateForm key={kind} type={kind} record={modal.record} currentUserId={user.id} context={context} onClose={() => setModal(null)} onSaved={() => { setModal(null); setNotice("资料已更新"); load(); }} />)}
    {["customer", "user", "quote", "order"].map((kind) => modal?.type === `${kind}-delete` && <DeleteDialog key={kind} kind={kind} record={modal.record} onClose={() => setModal(null)} onDeleted={() => { setModal(null); setNotice("资料已删除"); load(); }} />)}
    {modal?.type === "page" && <PageEditor page={modal.page} onClose={() => setModal(null)} onSaved={() => { setModal(null); setNotice("页面已更新"); load(); }} />}
  </div>;
}
