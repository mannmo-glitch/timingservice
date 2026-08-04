import { useEffect, useMemo, useState } from "react";
import { LanguageSelector, useLanguagePreference } from "./language.js";

const fallbackProducts = [
  {
    id: "obsidian-open-heart",
    category: "new",
    label: "全新到店",
    name: "Obsidian Open Heart",
    title: "曜石镂空机械腕表",
    meta: "40 mm · 自动机芯",
    image: "/assets/watch-obsidian.jpg",
    description: "深黑表盘结合镂空机械结构，在克制外观下保留丰富层次，适合日常佩戴，也足以应对正式场合。",
    specs: [["表径", "40 mm"], ["机芯", "自动机械"], ["表壳", "精钢"], ["功能", "时、分、秒显示"]],
  },
  {
    id: "heritage-chronograph",
    category: "sport",
    label: "人气推荐",
    name: "Heritage Chronograph",
    title: "传承计时机械腕表",
    meta: "42 mm · 计时功能",
    image: "/assets/watch-black.jpg",
    description: "清晰刻度与坚实比例兼顾运动气息和日常实用性，低调黑色处理让复杂功能保持利落。",
    specs: [["表径", "42 mm"], ["机芯", "自动机械"], ["表带", "精钢"], ["功能", "计时与日期显示"]],
  },
  {
    id: "metropolitan-steel",
    category: "classic",
    label: "店内精选",
    name: "Metropolitan Steel",
    title: "都会精钢机械腕表",
    meta: "39 mm · 精钢表带",
    image: "/assets/watch-minimal.jpg",
    description: "简洁盘面与纤薄轮廓形成耐看的现代比例，是一枚容易配搭西装与休闲服装的日常腕表。",
    specs: [["表径", "39 mm"], ["机芯", "自动机械"], ["表带", "精钢"], ["风格", "现代简约"]],
  },
  {
    id: "tsim-sha-tsui-classic",
    category: "classic",
    label: "经典之选",
    name: "Tsim Sha Tsui Classic",
    title: "尖沙咀经典机械腕表",
    meta: "41 mm · 日期显示",
    image: "/assets/watch-wrist.jpg",
    description: "经典外形、实用日期功能与稳重质感相互平衡，适合作为第一枚机械腕表或长久佩戴的收藏。",
    specs: [["表径", "41 mm"], ["机芯", "自动机械"], ["表壳", "精钢"], ["功能", "日期显示"]],
  },
];

const filters = [
  { id: "all", label: "全部精选" },
  { id: "new", label: "最新到店" },
  { id: "classic", label: "经典款式" },
  { id: "sport", label: "运动腕表" },
];

const fallbackPageSections = {
  ANNOUNCEMENT: { heading: "香港尖沙咀 · 名表精选 · 欢迎预约鉴赏", ctaLabel: "预约到店", ctaUrl: "#visit", settings: {} },
  HERO: { heading: "时间，值得|细意鉴赏。", body: "由经典传承到当代杰作，天时为你挑选每一枚值得收藏的腕表，并在尖沙咀提供专属鉴赏体验。", imageUrl: "/assets/hero-watch.png", ctaLabel: "探索腕表", ctaUrl: "#collection", settings: { eyebrow: "FINE WATCHES · HONG KONG", secondaryCtaLabel: "预约私人鉴赏", noteLabel: "CURATED IN", noteValue: "TSIM SHA TSUI" } },
  TRUST: { settings: { item1Title: "严选名表", item1Body: "每枚腕表均由专人甄选", item2Title: "专业顾问", item2Body: "一对一选表及收藏建议", item3Title: "尖沙咀门店", item3Body: "繁华核心，方便到店鉴赏" } },
  COLLECTION: { heading: "本周腕表精选", body: "每一枚腕表都有自己的性格。由日常佩戴到重要收藏，让我们为你寻找合适的一枚。", ctaLabel: "查看全部腕表", ctaUrl: "#/catalogue", settings: { eyebrow: "THE SELECTION" } },
  EDITORIAL: { heading: "三种个性，一种准则。", body: "精准机芯、耐看比例、细腻工艺。我们以专业眼光，精选真正能陪伴时间的作品。", imageUrl: "/assets/collection-watches.png", ctaLabel: "寻找你的腕表", settings: { eyebrow: "SIGNATURE COLLECTION" } },
  SERVICES: { heading: "不止选表，也照顾每一段时间。", body: "高级腕表需要知识，也需要耐心。我们由了解你的佩戴习惯开始，提供选购建议、基本检查与后续服务安排。", imageUrl: "/assets/atelier-watchmaker.png", settings: { eyebrow: "SERVICE & EXPERTISE", imageBadge: "MECHANICAL PRECISION", item1Title: "腕表选购顾问", item1Body: "根据风格、用途与预算，提供清晰而中肯的比较。", item2Title: "腕表状况检视", item2Body: "由外观、功能到配件资料，帮助你更全面了解腕表。", item3Title: "售后服务安排", item3Body: "提供保养与维修咨询，让珍藏长久保持最佳状态。" } },
  ABOUT: { heading: "“好的腕表，不只记录时间；它记录一个人的选择。”", body: "天时钟表珠宝位于香港尖沙咀。我们相信真正的奢华不是张扬，而是清楚每一枚腕表的价值，并以诚恳专业的方式交到客人手上。", settings: { eyebrow: "OUR POINT OF VIEW" } },
  VISIT: { heading: "到尖沙咀，慢慢挑一枚好表。", body: "欢迎预约私人鉴赏时段。告诉我们你感兴趣的品牌或款式，我们会预先准备。", ctaLabel: "预约到店鉴赏", settings: { eyebrow: "VISIT TIMING SERVICE", location: "香港 · 尖沙咀", locationNote: "详细地址将在预约确认后提供", hours: "每日营业", hoursNote: "敬请预约，以便安排专人接待", contact: "Facebook / 私人查询" } },
  NEWSLETTER: { heading: "率先收到新货与收藏资讯", ctaLabel: "订阅", settings: { eyebrow: "PRIVATE LIST" } },
  FOOTER: { heading: "香港尖沙咀高级钟表选购及专业顾问服务。", body: "© 2026 TIMING SERVICE. ALL RIGHTS RESERVED.", ctaLabel: "前往 Facebook 专页", ctaUrl: "https://www.facebook.com/people/%E5%A4%A9%E6%99%82%E9%90%98%E9%8C%B6%E7%8F%A0%E5%AF%B6-Timing-watch/61577717043550/", settings: { location: "HONG KONG · TSIM SHA TSUI" } }
};

const publicApiBaseUrl = (import.meta.env.VITE_PUBLIC_API_BASE_URL || "").replace(/\/$/, "");

function resolveProductImage(image) {
  if (!image) return "/assets/watch-obsidian.jpg";
  return publicApiBaseUrl && image.startsWith("/uploads/") ? `${publicApiBaseUrl}${image}` : image;
}

function normalizePageSections(sections = []) {
  return sections.reduce((result, section) => {
    result[section.type] = {
      ...(fallbackPageSections[section.type] || {}),
      ...section,
      imageUrl: section.imageUrl ? resolveProductImage(section.imageUrl) : fallbackPageSections[section.type]?.imageUrl || null,
      settings: { ...(fallbackPageSections[section.type]?.settings || {}), ...(section.settings || {}) }
    };
    return result;
  }, { ...fallbackPageSections });
}

function normalizeProduct(product) {
  const category = ["new", "classic", "sport"].includes(product.websiteCategory) ? product.websiteCategory : "new";
  const labels = { new: "全新到店", classic: "经典之选", sport: "运动精选" };
  const specs = [
    ["品牌", product.brand],
    ["型号", product.model],
    ["参考编号", product.referenceNumber],
    ["表径", product.diameterMm ? `${product.diameterMm} mm` : null],
    ["机芯", product.movement],
    ["表壳", product.caseMaterial],
    ["表带", product.strapMaterial],
  ].filter(([, value]) => value);

  return {
    id: product.id,
    category,
    label: product.featured ? "店内精选" : labels[category],
    name: product.displayName,
    title: `${product.brand} ${product.model}`.trim(),
    meta: [product.diameterMm ? `${product.diameterMm} mm` : null, product.movement || labels[category]].filter(Boolean).join(" · "),
    image: resolveProductImage(product.coverImage),
    description: product.description || `${product.brand} ${product.model} 经天时钟表珠宝团队挑选，欢迎预约到店了解腕表状况、配件及佩戴感。`,
    specs: specs.length ? specs : [["款式", product.displayName]],
  };
}

function ProductLoadState({ loading, error, hasProducts }) {
  if (loading) return <div className="product-load-state" role="status">正在更新腕表目录…</div>;
  if (!hasProducts) return <div className="product-load-state" role="status">暂时没有公开腕表。</div>;
  if (error) return <p className="product-sync-note" role="status">暂时未能连接产品资料库，正在显示备用精选目录。</p>;
  return null;
}

function BrandMark() {
  return (
    <a className="brand" href="/#top" aria-label="天时钟表珠宝首页">
      <img src="/assets/timing-service-logo.jpg" alt="" />
      <span><strong>TIMING SERVICE</strong><small>天时钟表珠宝</small></span>
    </a>
  );
}

function InquiryDialog({ open, onClose, product }) {
  const [sent, setSent] = useState(false);

  useEffect(() => {
    if (open) setSent(false);
  }, [open, product]);

  if (!open) return null;

  return (
    <div className="dialog-backdrop" role="presentation" onMouseDown={onClose}>
      <section className="inquiry-dialog" role="dialog" aria-modal="true" aria-labelledby="inquiry-title" onMouseDown={(event) => event.stopPropagation()}>
        <button className="dialog-close" type="button" onClick={onClose} aria-label="关闭查询窗口">关闭</button>
        {sent ? (
          <div className="success-state">
            <p className="eyebrow">THANK YOU</p>
            <h2 id="inquiry-title">查询已记录</h2>
            <p>我们的钟表顾问会尽快联系你，并确认款式、价格及到店安排。</p>
            <button className="button button-dark" type="button" onClick={onClose}>返回网站</button>
          </div>
        ) : (
          <>
            <p className="eyebrow">PRIVATE APPOINTMENT</p>
            <h2 id="inquiry-title">专人查询</h2>
            <p className="dialog-intro">{product ? `查询款式：${product}` : "预约到店或查询心仪腕表，我们会为你安排一对一服务。"}</p>
            <form onSubmit={(event) => { event.preventDefault(); setSent(true); }}>
              <label>称呼<input name="name" placeholder="例如：陈先生" required /></label>
              <label>联系电话<input name="phone" type="tel" placeholder="+852" required /></label>
              <label>查询内容<textarea name="message" rows="4" defaultValue={product ? `我想查询 ${product} 的现货及价格。` : ""} placeholder="请告诉我们你想寻找的品牌或款式" /></label>
              <button className="button button-gold full-width" type="submit">提交查询</button>
            </form>
          </>
        )}
      </section>
    </div>
  );
}

function SiteHeader({ theme, setTheme, menuOpen, setMenuOpen, openInquiry, content, language, setLanguage }) {
  const announcement = content.ANNOUNCEMENT;
  return (
    <>
      <div className="announcement">
        <p>{announcement.heading}</p>
        <button type="button" onClick={() => openInquiry()}>{announcement.ctaLabel}</button>
      </div>
      <header className="site-header">
        <BrandMark />
        <button className="menu-toggle" type="button" aria-expanded={menuOpen} aria-controls="main-nav" onClick={() => setMenuOpen((value) => !value)}>
          {menuOpen ? "关闭" : "菜单"}
        </button>
        <nav id="main-nav" className={menuOpen ? "nav-open" : ""} aria-label="主要导航">
          <a href="/#collection" onClick={() => setMenuOpen(false)}>腕表精选</a>
          <a href="/#services" onClick={() => setMenuOpen(false)}>专业服务</a>
          <a href="/#about" onClick={() => setMenuOpen(false)}>关于天时</a>
          <a href="/#visit" onClick={() => setMenuOpen(false)}>到店鉴赏</a>
          <div className="mobile-nav-actions">
            <LanguageSelector language={language} setLanguage={setLanguage} />
            <button className="mobile-theme-toggle" type="button" onClick={() => setTheme((value) => value === "dark" ? "light" : "dark")}>
              {theme === "dark" ? "切换至浅色模式" : "切换至深色模式"}
            </button>
            <button className="text-action" type="button" onClick={() => openInquiry()}>私人查询</button>
          </div>
        </nav>
        <div className="header-actions">
          <LanguageSelector language={language} setLanguage={setLanguage} compact />
          <button className="theme-toggle" type="button" aria-label={`切换至${theme === "dark" ? "浅色" : "深色"}模式`} onClick={() => setTheme((value) => value === "dark" ? "light" : "dark")}>
            <span>{theme === "dark" ? "DARK" : "LIGHT"}</span><i aria-hidden="true" />
          </button>
          <button className="text-action" type="button" onClick={() => openInquiry()}>私人查询</button>
        </div>
      </header>
    </>
  );
}

function ProductCard({ product, openInquiry }) {
  return (
    <article className="product-card">
      <a className="product-image-link" href={`#/product/${product.id}`} aria-label={`查看 ${product.name} 详情`}>
        <div className="product-image-wrap"><img src={product.image} alt={`${product.name} 腕表`} /><span>{product.label}</span></div>
      </a>
      <div className="product-content">
        <p>TIMING SELECT</p>
        <a href={`#/product/${product.id}`}><h3>{product.name}</h3></a>
        <span>{product.meta}</span>
        <strong>价格请向专人查询</strong>
        <div className="product-card-actions">
          <a href={`#/product/${product.id}`}>查看详情</a>
          <button type="button" onClick={() => openInquiry(product.name)}>专人查询</button>
        </div>
      </div>
    </article>
  );
}

function HomePage({ openInquiry, products, productsLoading, productsError, content }) {
  const [filter, setFilter] = useState("all");
  const [subscribed, setSubscribed] = useState(false);
  const visibleProducts = useMemo(() => filter === "all" ? products : products.filter((product) => product.category === filter), [filter, products]);
  const hero = content.HERO;
  const trust = content.TRUST.settings;
  const collection = content.COLLECTION;
  const editorial = content.EDITORIAL;
  const services = content.SERVICES;
  const about = content.ABOUT;
  const visit = content.VISIT;
  const newsletter = content.NEWSLETTER;

  return (
    <main id="main">
      <section className="hero" id="top" aria-labelledby="hero-title">
        <img className="hero-image" src={hero.imageUrl} alt="首页精选机械腕表" />
        <div className="hero-content">
          <p className="eyebrow">{hero.settings.eyebrow}</p>
          <h1 id="hero-title">{hero.heading.split("|").map((line) => <span key={line}>{line}</span>)}</h1>
          <p className="hero-copy">{hero.body}</p>
          <div className="hero-actions">
            <a className="button button-gold" href={hero.ctaUrl}>{hero.ctaLabel}</a>
            <button className="button button-ghost" type="button" onClick={() => openInquiry()}>{hero.settings.secondaryCtaLabel}</button>
          </div>
        </div>
        <div className="hero-note"><span>{hero.settings.noteLabel}</span><strong>{hero.settings.noteValue}</strong></div>
      </section>

      <section className="trust-bar" aria-label="服务承诺">
        {[1, 2, 3].map((number) => <div key={number}><span>0{number}</span><p><strong>{trust[`item${number}Title`]}</strong><small>{trust[`item${number}Body`]}</small></p></div>)}
      </section>

      <section className="collection section-pad" id="collection">
        <div className="section-heading">
          <div><p className="eyebrow">{collection.settings.eyebrow}</p><h2>{collection.heading}</h2></div>
          <p>{collection.body}</p>
        </div>
        <div className="filter-row" role="tablist" aria-label="筛选腕表">
          {filters.map((item) => (
            <button key={item.id} type="button" role="tab" aria-selected={filter === item.id} onClick={() => setFilter(item.id)}>{item.label}</button>
          ))}
        </div>
        <ProductLoadState loading={productsLoading} error={productsError} hasProducts={products.length > 0} />
        {!productsLoading && (
          <div className="product-grid" aria-live="polite">
            {visibleProducts.map((product) => <ProductCard key={product.id} product={product} openInquiry={openInquiry} />)}
          </div>
        )}
        <div className="view-all-row">
          <a className="button button-outline" href={collection.ctaUrl}>{collection.ctaLabel}</a>
        </div>
      </section>

      <section className="editorial-banner" aria-labelledby="signature-title">
        <img src={editorial.imageUrl} alt="精选机械腕表陈列" />
        <div className="editorial-copy">
          <p className="eyebrow">{editorial.settings.eyebrow}</p><h2 id="signature-title">{editorial.heading}</h2>
          <p>{editorial.body}</p>
          <button className="button button-light" type="button" onClick={() => openInquiry()}>{editorial.ctaLabel}</button>
        </div>
      </section>

      <section className="craft section-pad" id="services">
        <div className="craft-image"><img src={services.imageUrl} alt="钟表专业服务" /><span>{services.settings.imageBadge}</span></div>
        <div className="craft-copy">
          <p className="eyebrow">{services.settings.eyebrow}</p><h2>{services.heading}</h2>
          <p>{services.body}</p>
          <div className="service-list">
            {[1, 2, 3].map((number) => <article key={number}><span>0{number}</span><div><h3>{services.settings[`item${number}Title`]}</h3><p>{services.settings[`item${number}Body`]}</p></div></article>)}
          </div>
        </div>
      </section>

      <section className="story section-pad" id="about">
        <p className="eyebrow">{about.settings.eyebrow}</p>
        <blockquote>{about.heading}</blockquote>
        <p className="story-copy">{about.body}</p>
      </section>

      <section className="visit section-pad" id="visit">
        <div className="visit-card">
          <p className="eyebrow">{visit.settings.eyebrow}</p><h2>{visit.heading}</h2>
          <p>{visit.body}</p>
          <button className="button button-gold" type="button" onClick={() => openInquiry()}>{visit.ctaLabel}</button>
        </div>
        <div className="visit-details">
          <div><span>LOCATION</span><strong>{visit.settings.location}</strong><small>{visit.settings.locationNote}</small></div>
          <div><span>OPENING HOURS</span><strong>{visit.settings.hours}</strong><small>{visit.settings.hoursNote}</small></div>
          <div>
            <span>CONTACT</span><strong>{visit.settings.contact}</strong>
            <a href="https://www.facebook.com/people/%E5%A4%A9%E6%99%82%E9%90%98%E9%8C%B6%E7%8F%A0%E5%AF%B6-Timing-watch/61577717043550/" target="_blank" rel="noreferrer">前往 Facebook 专页</a>
          </div>
        </div>
      </section>

      <section className="newsletter">
        <div><p className="eyebrow">{newsletter.settings.eyebrow}</p><h2>{newsletter.heading}</h2></div>
        {subscribed ? <p className="subscribe-success">登记完成，谢谢你。</p> : (
          <form onSubmit={(event) => { event.preventDefault(); setSubscribed(true); }}>
            <label className="sr-only" htmlFor="email">电子邮箱</label>
            <input id="email" type="email" placeholder="你的电子邮箱" required /><button type="submit">{newsletter.ctaLabel}</button>
          </form>
        )}
      </section>
    </main>
  );
}

function CataloguePage({ openInquiry, products, productsLoading, productsError }) {
  return (
    <main id="main" className="catalogue-page">
      <section className="catalogue-hero">
        <a className="back-link" href="/#collection">返回精选目录</a>
        <p className="eyebrow">ALL TIMEPIECES</p>
        <h1>全部腕表</h1>
        <p>浏览天时目前的精选系列。每一枚腕表都可进入详情页查看规格，并预约专人鉴赏。</p>
      </section>
      <section className="catalogue-products section-pad" aria-label="全部腕表目录">
        <ProductLoadState loading={productsLoading} error={productsError} hasProducts={products.length > 0} />
        {!productsLoading && (
          <div className="product-grid catalogue-grid">
            {products.map((product) => <ProductCard key={product.id} product={product} openInquiry={openInquiry} />)}
          </div>
        )}
      </section>
    </main>
  );
}

function ProductDetailPage({ product, products, openInquiry }) {
  const related = products.filter((item) => item.id !== product.id).slice(0, 3);

  return (
    <main id="main" className="product-detail-page">
      <section className="product-detail-hero">
        <div className="product-detail-image">
          <img src={product.image} alt={`${product.name} 腕表详情`} />
          <span>{product.label}</span>
        </div>
        <div className="product-detail-copy">
          <a className="back-link" href="/#collection">返回精选目录</a>
          <p className="eyebrow">TIMING SELECT</p>
          <h1>{product.name}</h1>
          <h2>{product.title}</h2>
          <p>{product.description}</p>
          <strong>价格请向专人查询</strong>
          <div className="product-detail-actions">
            <button className="button button-gold" type="button" onClick={() => openInquiry(product.name)}>查询现货与价格</button>
            <a className="button button-outline" href="#/catalogue">查看全部腕表</a>
          </div>
        </div>
      </section>

      <section className="product-spec-section section-pad">
        <div>
          <p className="eyebrow">SPECIFICATIONS</p>
          <h2>腕表规格</h2>
        </div>
        <dl className="product-spec-grid">
          {product.specs.map(([term, value]) => <div key={term}><dt>{term}</dt><dd>{value}</dd></div>)}
        </dl>
      </section>

      <section className="product-story-detail">
        <img src="/assets/atelier-watchmaker.png" alt="钟表技师检查机械机芯" />
        <div>
          <p className="eyebrow">PERSONAL SERVICE</p>
          <h2>亲手感受，才能真正了解。</h2>
          <p>照片和规格只是开始。我们建议亲临尖沙咀门店，比较腕表的尺寸、重量与佩戴感，再作出适合自己的选择。</p>
          <button className="button button-light" type="button" onClick={() => openInquiry(product.name)}>预约私人鉴赏</button>
        </div>
      </section>

      <section className="related-products section-pad">
        <div className="section-heading">
          <div><p className="eyebrow">YOU MAY ALSO LIKE</p><h2>其他精选腕表</h2></div>
          <a className="back-link" href="#/catalogue">查看全部腕表</a>
        </div>
        <div className="product-grid related-grid">
          {related.map((item) => <ProductCard key={item.id} product={item} openInquiry={openInquiry} />)}
        </div>
      </section>
    </main>
  );
}

function ProductRouteState({ loading }) {
  return (
    <main id="main" className="catalogue-page">
      <section className="catalogue-hero">
        <a className="back-link" href="/#collection">返回精选目录</a>
        <p className="eyebrow">TIMING SELECT</p>
        <h1>{loading ? "正在读取腕表" : "找不到此腕表"}</h1>
        <p>{loading ? "正在从产品资料库更新最新资料与图片。" : "这款腕表可能已停止在网站显示，请返回目录查看现有精选。"}</p>
      </section>
    </main>
  );
}

function SiteFooter({ content }) {
  const footer = content.FOOTER;
  return (
    <footer>
      <div className="footer-main">
        <BrandMark /><p>{footer.heading}</p>
        <nav aria-label="页尾导航"><a href="/#collection">腕表精选</a><a href="/#services">专业服务</a><a href="/#about">关于天时</a><a href="/#visit">联系我们</a></nav>
      </div>
      <div className="footer-bottom"><span>{footer.body}</span><a href={footer.ctaUrl} target="_blank" rel="noreferrer">{footer.ctaLabel}</a><span>{footer.settings.location}</span></div>
    </footer>
  );
}

export function App() {
  const [language, setLanguage] = useLanguagePreference();
  const [theme, setTheme] = useState(() => localStorage.getItem("timing-theme") || "dark");
  const [menuOpen, setMenuOpen] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState("");
  const [route, setRoute] = useState(() => window.location.hash);
  const [products, setProducts] = useState([]);
  const [productsLoading, setProductsLoading] = useState(true);
  const [productsError, setProductsError] = useState("");
  const [pageContent, setPageContent] = useState(fallbackPageSections);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem("timing-theme", theme);
  }, [theme]);

  useEffect(() => {
    const handleHashChange = () => {
      setRoute(window.location.hash);
      setMenuOpen(false);
    };
    window.addEventListener("hashchange", handleHashChange);
    return () => window.removeEventListener("hashchange", handleHashChange);
  }, []);

  useEffect(() => {
    let active = true;
    async function loadPage() {
      try {
        const response = await fetch(`${publicApiBaseUrl}/api/public/pages/home`, { cache: "no-store", headers: { Accept: "application/json" } });
        if (!response.ok) throw new Error("页面内容读取失败");
        const payload = await response.json();
        if (!active) return;
        setPageContent(normalizePageSections(payload.page.sections));
        if (payload.page.seoTitle) document.title = payload.page.seoTitle;
        const meta = document.querySelector('meta[name="description"]');
        if (meta && payload.page.seoDescription) meta.setAttribute("content", payload.page.seoDescription);
      } catch {
        if (active) setPageContent(fallbackPageSections);
      }
    }
    loadPage();
    const interval = window.setInterval(loadPage, 30000);
    const onFocus = () => loadPage();
    window.addEventListener("focus", onFocus);
    return () => { active = false; window.clearInterval(interval); window.removeEventListener("focus", onFocus); };
  }, []);

  useEffect(() => {
    if (route.startsWith("#/")) window.scrollTo(0, 0);
  }, [route]);

  useEffect(() => {
    let active = true;

    async function loadProducts({ quiet = false } = {}) {
      if (!quiet && active) setProductsLoading(true);
      try {
        const response = await fetch(`${publicApiBaseUrl}/api/public/products`, {
          cache: "no-store",
          headers: { Accept: "application/json" },
        });
        if (!response.ok) throw new Error("产品资料读取失败");
        const payload = await response.json();
        if (!active) return;
        setProducts((payload.products || []).map(normalizeProduct));
        setProductsError("");
      } catch (error) {
        if (!active) return;
        setProducts((current) => current.length ? current : fallbackProducts);
        setProductsError(error instanceof Error ? error.message : "产品资料读取失败");
      } finally {
        if (active) setProductsLoading(false);
      }
    }

    const refresh = () => loadProducts({ quiet: true });
    const refreshWhenVisible = () => {
      if (document.visibilityState === "visible") refresh();
    };

    loadProducts();
    const interval = window.setInterval(refresh, 30000);
    window.addEventListener("focus", refresh);
    document.addEventListener("visibilitychange", refreshWhenVisible);
    return () => {
      active = false;
      window.clearInterval(interval);
      window.removeEventListener("focus", refresh);
      document.removeEventListener("visibilitychange", refreshWhenVisible);
    };
  }, []);

  function openInquiry(product = "") {
    setSelectedProduct(product);
    setDialogOpen(true);
    setMenuOpen(false);
  }

  const productId = route.match(/^#\/product\/(.+)$/)?.[1];
  const selectedDetailProduct = products.find((product) => product.id === productId);

  return (
    <div className="site-shell">
      <a className="skip-link" href="#main">跳到主要内容</a>
      <SiteHeader theme={theme} setTheme={setTheme} menuOpen={menuOpen} setMenuOpen={setMenuOpen} openInquiry={openInquiry} content={pageContent} language={language} setLanguage={setLanguage} />
      {selectedDetailProduct ? (
        <ProductDetailPage product={selectedDetailProduct} products={products} openInquiry={openInquiry} />
      ) : productId ? (
        <ProductRouteState loading={productsLoading} />
      ) : route === "#/catalogue" ? (
        <CataloguePage openInquiry={openInquiry} products={products} productsLoading={productsLoading} productsError={productsError} />
      ) : (
        <HomePage openInquiry={openInquiry} products={products} productsLoading={productsLoading} productsError={productsError} content={pageContent} />
      )}
      <SiteFooter content={pageContent} />
      <InquiryDialog open={dialogOpen} onClose={() => setDialogOpen(false)} product={selectedProduct} />
    </div>
  );
}
