DELETE FROM "PageSection"
WHERE "pageId" = (SELECT "id" FROM "Page" WHERE "slug" = 'home');

INSERT INTO "PageSection" ("id","pageId","type","heading","body","imageUrl","ctaLabel","ctaUrl","sortOrder","settings")
SELECT 'home-announcement-v2',"id",'ANNOUNCEMENT','香港尖沙咀 · 名表精选 · 欢迎预约鉴赏',NULL,NULL,'预约到店','#visit',0,'{}' FROM "Page" WHERE "slug"='home';
INSERT INTO "PageSection" ("id","pageId","type","heading","body","imageUrl","ctaLabel","ctaUrl","sortOrder","settings")
SELECT 'home-hero-v2',"id",'HERO','时间，值得|细意鉴赏。','由经典传承到当代杰作，天时为你挑选每一枚值得收藏的腕表，并在尖沙咀提供专属鉴赏体验。','/assets/hero-watch.png','探索腕表','#collection',1,'{"eyebrow":"FINE WATCHES · HONG KONG","secondaryCtaLabel":"预约私人鉴赏","noteLabel":"CURATED IN","noteValue":"TSIM SHA TSUI"}' FROM "Page" WHERE "slug"='home';
INSERT INTO "PageSection" ("id","pageId","type","heading","body","imageUrl","ctaLabel","ctaUrl","sortOrder","settings")
SELECT 'home-trust-v2',"id",'TRUST','服务承诺',NULL,NULL,NULL,NULL,2,'{"item1Title":"严选名表","item1Body":"每枚腕表均由专人甄选","item2Title":"专业顾问","item2Body":"一对一选表及收藏建议","item3Title":"尖沙咀门店","item3Body":"繁华核心，方便到店鉴赏"}' FROM "Page" WHERE "slug"='home';
INSERT INTO "PageSection" ("id","pageId","type","heading","body","imageUrl","ctaLabel","ctaUrl","sortOrder","settings")
SELECT 'home-collection-v2',"id",'COLLECTION','本周腕表精选','每一枚腕表都有自己的性格。由日常佩戴到重要收藏，让我们为你寻找合适的一枚。',NULL,'查看全部腕表','#/catalogue',3,'{"eyebrow":"THE SELECTION"}' FROM "Page" WHERE "slug"='home';
INSERT INTO "PageSection" ("id","pageId","type","heading","body","imageUrl","ctaLabel","ctaUrl","sortOrder","settings")
SELECT 'home-editorial-v2',"id",'EDITORIAL','三种个性，一种准则。','精准机芯、耐看比例、细腻工艺。我们以专业眼光，精选真正能陪伴时间的作品。','/assets/collection-watches.png','寻找你的腕表','#visit',4,'{"eyebrow":"SIGNATURE COLLECTION"}' FROM "Page" WHERE "slug"='home';
INSERT INTO "PageSection" ("id","pageId","type","heading","body","imageUrl","ctaLabel","ctaUrl","sortOrder","settings")
SELECT 'home-services-v2',"id",'SERVICES','不止选表，也照顾每一段时间。','高级腕表需要知识，也需要耐心。我们由了解你的佩戴习惯开始，提供选购建议、基本检查与后续服务安排。','/assets/atelier-watchmaker.png',NULL,NULL,5,'{"eyebrow":"SERVICE & EXPERTISE","imageBadge":"MECHANICAL PRECISION","item1Title":"腕表选购顾问","item1Body":"根据风格、用途与预算，提供清晰而中肯的比较。","item2Title":"腕表状况检视","item2Body":"由外观、功能到配件资料，帮助你更全面了解腕表。","item3Title":"售后服务安排","item3Body":"提供保养与维修咨询，让珍藏长久保持最佳状态。"}' FROM "Page" WHERE "slug"='home';
INSERT INTO "PageSection" ("id","pageId","type","heading","body","imageUrl","ctaLabel","ctaUrl","sortOrder","settings")
SELECT 'home-about-v2',"id",'ABOUT','“好的腕表，不只记录时间；它记录一个人的选择。”','天时钟表珠宝位于香港尖沙咀。我们相信真正的奢华不是张扬，而是清楚每一枚腕表的价值，并以诚恳专业的方式交到客人手上。',NULL,NULL,NULL,6,'{"eyebrow":"OUR POINT OF VIEW"}' FROM "Page" WHERE "slug"='home';
INSERT INTO "PageSection" ("id","pageId","type","heading","body","imageUrl","ctaLabel","ctaUrl","sortOrder","settings")
SELECT 'home-visit-v2',"id",'VISIT','到尖沙咀，慢慢挑一枚好表。','欢迎预约私人鉴赏时段。告诉我们你感兴趣的品牌或款式，我们会预先准备。',NULL,'预约到店鉴赏','#visit',7,'{"eyebrow":"VISIT TIMING SERVICE","location":"香港 · 尖沙咀","locationNote":"详细地址将在预约确认后提供","hours":"每日营业","hoursNote":"敬请预约，以便安排专人接待","contact":"Facebook / 私人查询"}' FROM "Page" WHERE "slug"='home';
INSERT INTO "PageSection" ("id","pageId","type","heading","body","imageUrl","ctaLabel","ctaUrl","sortOrder","settings")
SELECT 'home-newsletter-v2',"id",'NEWSLETTER','率先收到新货与收藏资讯','登记电邮，接收新货与收藏资讯。',NULL,'订阅',NULL,8,'{"eyebrow":"PRIVATE LIST"}' FROM "Page" WHERE "slug"='home';
INSERT INTO "PageSection" ("id","pageId","type","heading","body","imageUrl","ctaLabel","ctaUrl","sortOrder","settings")
SELECT 'home-footer-v2',"id",'FOOTER','香港尖沙咀高级钟表选购及专业顾问服务。','© 2026 TIMING SERVICE. ALL RIGHTS RESERVED.',NULL,'前往 Facebook 专页','https://www.facebook.com/people/%E5%A4%A9%E6%99%82%E9%90%98%E9%8C%B6%E7%8F%A0%E5%AF%B6-Timing-watch/61577717043550/',9,'{"location":"HONG KONG · TSIM SHA TSUI"}' FROM "Page" WHERE "slug"='home';
