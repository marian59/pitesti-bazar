import fs from 'node:fs';
import path from 'node:path';

const SITE_URL = 'https://pitestibazar.ro';
const LASTMOD = '2026-11-18';
const ROOT_DIR = process.cwd();
const DIST_DIR = path.join(ROOT_DIR, 'dist');
const INDEX_HTML_PATH = path.join(DIST_DIR, 'index.html');
const DIST_SITEMAP_PATH = path.join(DIST_DIR, 'sitemap.xml');
const FIREBASE_CONFIG_PATH = path.join(ROOT_DIR, 'firebase-applet-config.json');
const SEO_ARTICLES_PATH = path.join(ROOT_DIR, 'src', 'data', 'seoArticles.json');

const seoArticles = JSON.parse(fs.readFileSync(SEO_ARTICLES_PATH, 'utf-8'));

function slugify(text) {
  return (text || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/&/g, ' ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

const ROUTES = [
  {
    path: '/anunturi',
    kind: 'all',
    title: 'Toate anunțurile gratuite din Pitești și Argeș | Pitești Bazar',
    description:
      'Explorează toate anunțurile gratuite verificate din Pitești, Mioveni, Curtea de Argeș și cele 102 localități din județul Argeș pe Pitești Bazar.',
    h1: 'Toate anunțurile gratuite din Pitești și Argeș',
    article: seoArticles.allAds,
  },
  {
    path: '/anunturi/zilieri-angajari-in-arges',
    kind: 'category',
    filterValue: 'ZILIERI - Angajări în Argeș',
    title: 'Anunțuri ZILIERI - Angajări în Argeș în Pitești și Argeș | Pitești Bazar',
    description:
      'Anunțuri zilieri și muncă cu ziua în Pitești, Mioveni, Curtea de Argeș și toate localitățile din Argeș. Construcții, curățenie, grădină, agricultură.',
    h1: 'Anunțuri ZILIERI - Angajări în Pitești și Argeș',
    article: seoArticles.categories['ZILIERI - Angajări în Argeș'],
  },
  {
    path: '/anunturi/auto-moto',
    kind: 'category',
    filterValue: 'Auto & Moto',
    title: 'Anunțuri Auto & Moto în Pitești și Argeș | Pitești Bazar',
    description:
      'Anunțuri gratuite din categoria Auto & Moto în Pitești, Mioveni, Curtea de Argeș și tot județul Argeș. Verificate manual pe Pitești Bazar.',
    h1: 'Anunțuri Auto & Moto în Pitești și Argeș',
    article: seoArticles.categories['Auto & Moto'],
  },
  {
    path: '/anunturi/imobiliare',
    kind: 'category',
    filterValue: 'Imobiliare',
    title: 'Anunțuri Imobiliare în Pitești și Argeș | Pitești Bazar',
    description:
      'Anunțuri gratuite din categoria Imobiliare în Pitești, Mioveni, Curtea de Argeș și tot județul Argeș. Verificate manual pe Pitești Bazar.',
    h1: 'Anunțuri Imobiliare în Pitești și Argeș',
    article: seoArticles.categories['Imobiliare'],
  },
  {
    path: '/anunturi/electronice-electrocasnice',
    kind: 'category',
    filterValue: 'Electronice & Electrocasnice',
    title: 'Anunțuri Electronice & Electrocasnice în Pitești și Argeș | Pitești Bazar',
    description:
      'Anunțuri gratuite din categoria Electronice & Electrocasnice în Pitești, Mioveni, Curtea de Argeș și tot județul Argeș. Verificate manual pe Pitești Bazar.',
    h1: 'Anunțuri Electronice & Electrocasnice în Pitești și Argeș',
    article: seoArticles.categories['Electronice & Electrocasnice'],
  },
  {
    path: '/anunturi/casa-gradina',
    kind: 'category',
    filterValue: 'Casă și Grădină',
    title: 'Anunțuri Casă și Grădină în Pitești și Argeș | Pitești Bazar',
    description:
      'Anunțuri gratuite din categoria Casă și Grădină în Pitești, Mioveni, Curtea de Argeș și tot județul Argeș. Verificate manual pe Pitești Bazar.',
    h1: 'Anunțuri Casă și Grădină în Pitești și Argeș',
    article: seoArticles.categories['Casă și Grădină'],
  },
  {
    path: '/anunturi/moda-frumusete',
    kind: 'category',
    filterValue: 'Modă & Frumusețe',
    title: 'Anunțuri Modă & Frumusețe în Pitești și Argeș | Pitești Bazar',
    description:
      'Anunțuri gratuite din categoria Modă & Frumusețe în Pitești, Mioveni, Curtea de Argeș și tot județul Argeș. Verificate manual pe Pitești Bazar.',
    h1: 'Anunțuri Modă & Frumusețe în Pitești și Argeș',
    article: seoArticles.categories['Modă & Frumusețe'],
  },
  {
    path: '/anunturi/piese-auto',
    kind: 'category',
    filterValue: 'Piese Auto',
    title: 'Anunțuri Piese Auto în Pitești și Argeș | Pitești Bazar',
    description:
      'Anunțuri gratuite din categoria Piese Auto în Pitești, Mioveni, Curtea de Argeș și tot județul Argeș. Verificate manual pe Pitești Bazar.',
    h1: 'Anunțuri Piese Auto în Pitești și Argeș',
    article: seoArticles.categories['Piese Auto'],
  },
  {
    path: '/anunturi/servicii-mestesugari',
    kind: 'category',
    filterValue: 'Servicii & Meșteșugari',
    title: 'Anunțuri Servicii & Meșteșugari în Pitești și Argeș | Pitești Bazar',
    description:
      'Anunțuri gratuite din categoria Servicii & Meșteșugari în Pitești, Mioveni, Curtea de Argeș și tot județul Argeș. Verificate manual pe Pitești Bazar.',
    h1: 'Anunțuri Servicii & Meșteșugari în Pitești și Argeș',
    article: seoArticles.categories['Servicii & Meșteșugari'],
  },
  {
    path: '/anunturi/sport-timp-liber',
    kind: 'category',
    filterValue: 'Sport & Timp liber',
    title: 'Anunțuri Sport & Timp liber în Pitești și Argeș | Pitești Bazar',
    description:
      'Anunțuri gratuite din categoria Sport & Timp liber în Pitești, Mioveni, Curtea de Argeș și tot județul Argeș. Verificate manual pe Pitești Bazar.',
    h1: 'Anunțuri Sport & Timp liber în Pitești și Argeș',
    article: seoArticles.categories['Sport & Timp liber'],
  },
  {
    path: '/anunturi/agro-industrie',
    kind: 'category',
    filterValue: 'Agro & Industrie',
    title: 'Anunțuri Agro & Industrie în Pitești și Argeș | Pitești Bazar',
    description:
      'Anunțuri gratuite din categoria Agro & Industrie în Pitești, Mioveni, Curtea de Argeș și tot județul Argeș. Verificate manual pe Pitești Bazar.',
    h1: 'Anunțuri Agro & Industrie în Pitești și Argeș',
    article: seoArticles.categories['Agro & Industrie'],
  },
  {
    path: '/anunturi/pitesti',
    kind: 'city',
    filterValue: 'Pitești',
    title: 'Anunțuri verificate în Pitești, Argeș | Pitești Bazar',
    description:
      'Cumpără și vinde local în Pitești, județul Argeș. Mașini, imobiliare, electronice, zilieri și servicii verificate pe Pitești Bazar.',
    h1: 'Anunțuri verificate în Pitești',
    article: seoArticles.cities['Pitești'],
  },
  {
    path: '/anunturi/mioveni',
    kind: 'city',
    filterValue: 'Mioveni',
    title: 'Anunțuri verificate în Mioveni, Argeș | Pitești Bazar',
    description:
      'Cumpără și vinde local în Mioveni, județul Argeș. Mașini, imobiliare, electronice, zilieri și servicii verificate pe Pitești Bazar.',
    h1: 'Anunțuri verificate în Mioveni',
    article: seoArticles.cities['Mioveni'],
  },
  {
    path: '/anunturi/curtea-de-arges',
    kind: 'city',
    filterValue: 'Curtea de Argeș',
    title: 'Anunțuri verificate în Curtea de Argeș, Argeș | Pitești Bazar',
    description:
      'Cumpără și vinde local în Curtea de Argeș, județul Argeș. Mașini, imobiliare, electronice, zilieri și servicii verificate pe Pitești Bazar.',
    h1: 'Anunțuri verificate în Curtea de Argeș',
    article: seoArticles.cities['Curtea de Argeș'],
  },
  {
    path: '/anunturi/campulung',
    kind: 'city',
    filterValue: 'Câmpulung',
    title: 'Anunțuri verificate în Câmpulung, Argeș | Pitești Bazar',
    description:
      'Cumpără și vinde local în Câmpulung, județul Argeș. Mașini, imobiliare, electronice, zilieri și servicii verificate pe Pitești Bazar.',
    h1: 'Anunțuri verificate în Câmpulung',
    article: seoArticles.cities['Câmpulung'],
  },
  {
    path: '/anunturi/topoloveni',
    kind: 'city',
    filterValue: 'Topoloveni',
    title: 'Anunțuri verificate în Topoloveni, Argeș | Pitești Bazar',
    description:
      'Cumpără și vinde local în Topoloveni, județul Argeș. Mașini, imobiliare, electronice, zilieri și servicii verificate pe Pitești Bazar.',
    h1: 'Anunțuri verificate în Topoloveni',
    article: seoArticles.cities['Topoloveni'],
  },
  {
    path: '/anunturi/costesti',
    kind: 'city',
    filterValue: 'Costești',
    title: 'Anunțuri verificate în Costești, Argeș | Pitești Bazar',
    description:
      'Cumpără și vinde local în Costești, județul Argeș. Mașini, imobiliare, electronice, zilieri și servicii verificate pe Pitești Bazar.',
    h1: 'Anunțuri verificate în Costești',
    article: seoArticles.cities['Costești'],
  },
  {
    path: '/anunturi/stefanesti',
    kind: 'city',
    filterValue: 'Ștefănești',
    title: 'Anunțuri verificate în Ștefănești, Argeș | Pitești Bazar',
    description:
      'Cumpără și vinde local în Ștefănești, județul Argeș. Mașini, imobiliare, electronice, zilieri și servicii verificate pe Pitești Bazar.',
    h1: 'Anunțuri verificate în Ștefănești',
    article: seoArticles.cities['Ștefănești'],
  },
  {
    path: '/anunturi/bascov',
    kind: 'city',
    filterValue: 'Bascov',
    title: 'Anunțuri verificate în Bascov, Argeș | Pitești Bazar',
    description:
      'Cumpără și vinde local în Bascov, județul Argeș. Mașini, imobiliare, electronice, zilieri și servicii verificate pe Pitești Bazar.',
    h1: 'Anunțuri verificate în Bascov',
    article: seoArticles.cities['Bascov'],
  },
  {
    path: '/anunturi/bradu',
    kind: 'city',
    filterValue: 'Bradu',
    title: 'Anunțuri verificate în Bradu, Argeș | Pitești Bazar',
    description:
      'Cumpără și vinde local în Bradu, județul Argeș. Mașini, imobiliare, electronice, zilieri și servicii verificate pe Pitești Bazar.',
    h1: 'Anunțuri verificate în Bradu',
    article: seoArticles.cities['Bradu'],
  },
  {
    path: '/anunturi/maracineni',
    kind: 'city',
    filterValue: 'Mărăcineni',
    title: 'Anunțuri verificate în Mărăcineni, Argeș | Pitești Bazar',
    description:
      'Cumpără și vinde local în Mărăcineni, județul Argeș. Mașini, imobiliare, electronice, zilieri și servicii verificate pe Pitești Bazar.',
    h1: 'Anunțuri verificate în Mărăcineni',
    article: seoArticles.cities['Mărăcineni'],
  },
];

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function getFieldStr(fields, key) {
  return fields?.[key]?.stringValue || '';
}

function getFieldNum(fields, key) {
  const val = fields?.[key];
  if (!val) return 0;
  if (val.integerValue !== undefined) return Number(val.integerValue);
  if (val.doubleValue !== undefined) return Number(val.doubleValue);
  return 0;
}

function getFieldBool(fields, key) {
  return Boolean(fields?.[key]?.booleanValue);
}

function getFieldImages(fields) {
  const vals = fields?.images?.arrayValue?.values || [];
  return vals.map((v) => v?.stringValue).filter(Boolean);
}

async function fetchApprovedFirestoreAds() {
  try {
    if (!fs.existsSync(FIREBASE_CONFIG_PATH)) return [];
    const cfg = JSON.parse(fs.readFileSync(FIREBASE_CONFIG_PATH, 'utf-8'));
    if (!cfg.projectId || !cfg.firestoreDatabaseId) return [];

    const ads = [];
    let pageToken = '';
    for (let page = 0; page < 5; page++) {
      const url = `https://firestore.googleapis.com/v1/projects/${cfg.projectId}/databases/${encodeURIComponent(cfg.firestoreDatabaseId)}/documents/anunturi?pageSize=200${pageToken ? `&pageToken=${encodeURIComponent(pageToken)}` : ''}`;
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 5000);
      const res = await fetch(url, { signal: controller.signal });
      clearTimeout(timeout);
      if (!res.ok) break;
      const data = await res.json();
      const docs = data.documents || [];
      for (const doc of docs) {
        const fields = doc.fields || {};
        if (getFieldStr(fields, 'status') !== 'approved') continue;
        const id = doc.name.split('/').pop();
        const title = getFieldStr(fields, 'title');
        if (!id || !title) continue;
        ads.push({
          id,
          title,
          description: getFieldStr(fields, 'description'),
          price: getFieldNum(fields, 'price'),
          currency: getFieldStr(fields, 'currency') || 'lei',
          isFree: getFieldBool(fields, 'isFree'),
          city: getFieldStr(fields, 'city') || 'Pitești',
          category: getFieldStr(fields, 'category') || 'Auto & Moto',
          images: getFieldImages(fields),
          createdAt: getFieldStr(fields, 'createdAt'),
          isPromoted: getFieldBool(fields, 'isPromoted'),
        });
      }
      if (!data.nextPageToken) break;
      pageToken = data.nextPageToken;
    }
    return ads;
  } catch (err) {
    console.warn('Prerender Firestore fetch skipped:', err.message);
    return [];
  }
}

function getAdPath(ad) {
  const titleSlug = slugify(ad.title);
  const encodedId = encodeURIComponent(ad.id);
  return titleSlug ? `/anunt/${encodedId}-${titleSlug}` : `/anunt/${encodedId}`;
}

function replaceMetaTags(baseHtml, { title, description, canonical, ogType = 'website', ogImage }) {
  const safeTitle = escapeHtml(title);
  const safeDesc = escapeHtml(description);

  let html = baseHtml
    .replace(/<title>[\s\S]*?<\/title>/, `<title>${safeTitle}</title>`)
    .replace(
      /<meta name="description" content="[^"]*"\s*\/?>/,
      `<meta name="description" content="${safeDesc}" />`
    )
    .replace(
      /<link rel="canonical" href="[^"]*"\s*\/?>/,
      `<link rel="canonical" href="${canonical}" />`
    )
    .replace(
      /<meta property="og:type" content="[^"]*"\s*\/?>/,
      `<meta property="og:type" content="${ogType}" />`
    )
    .replace(
      /<meta property="og:url" content="[^"]*"\s*\/?>/,
      `<meta property="og:url" content="${canonical}" />`
    )
    .replace(
      /<meta property="og:title" content="[^"]*"\s*\/?>/,
      `<meta property="og:title" content="${safeTitle}" />`
    )
    .replace(
      /<meta property="og:description" content="[^"]*"\s*\/?>/,
      `<meta property="og:description" content="${safeDesc}" />`
    )
    .replace(
      /<meta name="twitter:title" content="[^"]*"\s*\/?>/,
      `<meta name="twitter:title" content="${safeTitle}" />`
    )
    .replace(
      /<meta name="twitter:description" content="[^"]*"\s*\/?>/,
      `<meta name="twitter:description" content="${safeDesc}" />`
    );

  if (ogImage && /^https?:\/\//i.test(ogImage)) {
    const safeImg = escapeHtml(ogImage);
    html = html
      .replace(
        /<meta property="og:image" content="[^"]*"\s*\/?>/,
        `<meta property="og:image" content="${safeImg}" />`
      )
      .replace(
        /<meta name="twitter:image" content="[^"]*"\s*\/?>/,
        `<meta name="twitter:image" content="${safeImg}" />`
      );
  }
  return html;
}

async function run() {
  const baseHtml = fs.readFileSync(INDEX_HTML_PATH, 'utf-8');
  const approvedAds = await fetchApprovedFirestoreAds();

  const navLinksHtml = ROUTES.map(
    (r) => `<a href="${r.path}">${escapeHtml(r.h1)}</a>`
  ).join(' | ');

  // 1. Prerender /anunturi and all 20 category + city pages
  for (const route of ROUTES) {
    const canonical = `${SITE_URL}${route.path}`;
    const matchingAds = approvedAds
      .filter((ad) => {
        if (route.kind === 'category') return ad.category === route.filterValue;
        if (route.kind === 'city') return ad.city === route.filterValue;
        return true;
      })
      .slice(0, 12);

    const adsHtml =
      matchingAds.length > 0
        ? `<ul>${matchingAds
            .map(
              (ad) =>
                `<li><a href="${getAdPath(ad)}">${escapeHtml(ad.title)} - ${escapeHtml(
                  ad.isFree ? 'Gratuit' : `${ad.price} ${ad.currency}`
                )} (${escapeHtml(ad.city)})</a></li>`
            )
            .join('')}</ul>`
        : `<p>Momentan nu sunt anunțuri active în această secțiune. <a href="/anunturi">Vezi toate anunțurile</a></p>`;

    const paragraphsHtml = (route.article?.paragraphs || [])
      .map((p) => `<p>${escapeHtml(p)}</p>`)
      .join('');

    const staticContent = `<div id="root"><main style="font-family:sans-serif;max-width:960px;margin:24px auto;padding:16px"><h1>${escapeHtml(
      route.h1
    )}</h1><p>${escapeHtml(route.description)}</p><section>${adsHtml}</section><article><h2>${escapeHtml(
      route.article?.heading || route.h1
    )}</h2>${paragraphsHtml}</article><nav aria-label="Categorii și orașe Argeș"><a href="/">Acasă Pitești Bazar</a> | ${navLinksHtml}</nav></main></div>`;

    let html = replaceMetaTags(baseHtml, {
      title: route.title,
      description: route.description,
      canonical,
    });
    html = html.replace('<div id="root"></div>', staticContent);

    const relativePath = route.path.replace(/^\/+/, '');
    const targetDir = path.join(DIST_DIR, relativePath);
    fs.mkdirSync(targetDir, { recursive: true });
    fs.writeFileSync(path.join(targetDir, 'index.html'), html, 'utf-8');
  }

  // 2. Prerender individual approved ad pages (/anunt/:id-:slug) & append to sitemap.xml
  const adSitemapUrls = [];
  for (const ad of approvedAds) {
    const adPath = getAdPath(ad);
    const canonical = `${SITE_URL}${adPath}`;
    const title = `${ad.title} - ${ad.city} | Pitești Bazar`;
    const cleanDesc = (ad.description || `${ad.title} în ${ad.city}, Argeș.`)
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, 150);
    const firstImg = ad.images.find((u) => /^https?:\/\//i.test(u));

    let html = replaceMetaTags(baseHtml, {
      title,
      description: cleanDesc,
      canonical,
      ogType: 'product',
      ogImage: firstImg,
    });

    const priceLabel = ad.isFree ? 'Gratuit' : `${ad.price} ${ad.currency}`;
    const staticAdContent = `<div id="root"><main style="font-family:sans-serif;max-width:960px;margin:24px auto;padding:16px"><h1>${escapeHtml(
      ad.title
    )}</h1><p><strong>Preț:</strong> ${escapeHtml(priceLabel)} | <strong>Localitate:</strong> ${escapeHtml(
      ad.city
    )}, Argeș | <strong>Categorie:</strong> ${escapeHtml(ad.category)}</p><p>${escapeHtml(
      ad.description
    )}</p><p><a href="/anunturi">Înapoi la toate anunțurile</a></p></main></div>`;
    html = html.replace('<div id="root"></div>', staticAdContent);

    const relativePath = adPath.replace(/^\/+/, '');
    const targetDir = path.join(DIST_DIR, relativePath);
    fs.mkdirSync(targetDir, { recursive: true });
    fs.writeFileSync(path.join(targetDir, 'index.html'), html, 'utf-8');

    adSitemapUrls.push(
      `  <url>\n    <loc>${canonical}</loc>\n    <lastmod>${LASTMOD}</lastmod>\n    <changefreq>daily</changefreq>\n    <priority>0.8</priority>\n  </url>`
    );
  }

  if (adSitemapUrls.length > 0 && fs.existsSync(DIST_SITEMAP_PATH)) {
    const existingSitemap = fs.readFileSync(DIST_SITEMAP_PATH, 'utf-8');
    const updatedSitemap = existingSitemap.replace(
      '</urlset>',
      `\n  <!-- Anunțuri aprobate (${adSitemapUrls.length}) -->\n${adSitemapUrls.join('\n')}\n</urlset>`
    );
    fs.writeFileSync(DIST_SITEMAP_PATH, updatedSitemap, 'utf-8');
  }

  console.log(
    `Prerendered ${ROUTES.length} listing routes and ${approvedAds.length} approved ad routes into dist/.`
  );
}

run();
