import { createServer } from 'node:http'
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'

const __dirname = dirname(fileURLToPath(import.meta.url))
const PORT = Number(process.env.PORT ?? 4173)
const HOST = process.env.HOST ?? '127.0.0.1'
const ORIGIN = process.env.PUBLIC_ORIGIN ?? `http://${HOST}:${PORT}`

const EDC_PATH = '/electronic-data-capture/'
const BOOK_DEMO_PATH = '/book-a-demo/'

const EXPECTED_EDC_TITLE =
  'Electronic Data Capture (EDC) Software for Clinical Trials | Aster EDC'
const EXPECTED_BOOK_DEMO_TITLE = 'Book a Demo | Aster EDC'
const EXPECTED_DESCRIPTION =
  'Aster EDC is a modern electronic data capture platform for clinical research teams. Book a demo.'
const EDC_H1 = 'Electronic Data Capture with Aster EDC'

const HERO_COPY = {
  valueProposition:
    'An all-in-one, easy-to-use EDC platform for modern clinical trials.',
  socialProof: 'Trusted by 500+ research teams across 50 therapeutic areas.',
}

const STATS = [
  { value: '500', label: 'Active Clients' },
  { value: '50', label: 'Therapeutic Areas' },
  { value: '15,000+', label: 'Global Sites' },
]

const TIERS = [
  { number: 'Tier 01', name: 'EDC Essentials', detail: 'site-based clinical trials' },
  {
    number: 'Tier 02',
    name: 'EDC Plus',
    detail: 'Randomization, Medical Coding, and offline data capture',
  },
  {
    number: 'Tier 03',
    name: 'EDC Complete',
    detail: 'ePRO, eConsent, and remote data collection',
  },
]

const SOLUTIONS = [
  'Study Start-Up',
  'Safety Reporting',
  'Reporting and Analytics',
  'Patient Engagement',
  'Medical Coding',
  'Data Integrations',
]

const SOLUTION_LINKS = [
  `${ORIGIN}/reporting-advanced-analytics/`,
  `${ORIGIN}/patient-engagement/`,
  `${ORIGIN}/esource-integrations/`,
]

const CASE_STUDIES = [
  {
    title: 'Accelerating a Pediatric Oncology Registry with Aster EDC',
    href: `${ORIGIN}/resources/pediatric-oncology-registry/`,
  },
  {
    title: 'Running Digital Cognition Assessments in Decentralized Trials',
    href: `${ORIGIN}/resources/digital-cognition-assessments/`,
  },
  {
    title: 'Delivering Real-Time Insights from Patient Registry Data',
    href: `${ORIGIN}/resources/patient-registry-insights/`,
  },
  {
    title: 'Reaching Underserved Communities with Remote Data Collection',
    href: `${ORIGIN}/resources/underserved-communities/`,
  },
]

const COMPLIANCE_BADGE_ALTS = [
  'GDPR Compliant logo',
  'FISMA compliance icon badge',
  'FDA 21 CFR Part 11 icon badge',
  'ISO 27001 icon badge',
  'HITRUST icon badge',
  'HIPAA compliance icon badge',
  'ISO 27017 icon badge',
  'ISO 27018 icon badge',
]

const FAQS = [
  {
    question: 'What is the difference between EDC and a CDMS?',
    answer:
      'Electronic Data Capture (EDC) refers specifically to the digital collection of clinical trial data via validated electronic Case Report Forms (eCRFs). A CDMS adds study build, reporting, and data management workflows on top of EDC.',
  },
  {
    question: 'What does 21 CFR Part 11 compliance mean for an EDC system?',
    answer:
      '21 CFR Part 11 compliance requires audit trails, electronic signatures, access controls, and validated systems for records used in regulated clinical trials.',
  },
  {
    question: 'How long does it take to deploy a study on Aster EDC?',
    answer:
      'Most study teams deploy their first study on Aster EDC in a few weeks using reusable study templates.',
  },
  {
    question: 'Can Aster EDC support decentralized and hybrid clinical trials?',
    answer:
      'Yes. Aster EDC supports decentralized and hybrid clinical trials with remote data capture and patient-reported outcomes.',
  },
]

const FOOTER_LINKS = [
  { name: 'Electronic Data Capture (EDC) & CDMS', href: EDC_PATH },
  { name: 'Patient Engagement (ePRO, eConsent, & DCT)', href: '/patient-engagement/' },
  { name: 'eSource Integrations', href: '/esource-integrations/' },
  { name: 'Reporting & Advanced Analytics', href: '/reporting-advanced-analytics/' },
  { name: 'Medical Device & MedTech', href: '/medical-device-edc/' },
  { name: 'Biotech', href: '/electronic-data-capture-for-biotech/' },
  { name: 'Novel Therapeutics', href: '/novel-therapeutics/' },
  { name: 'Real-World Evidence (RWE)', href: '/real-world-data/' },
  { name: 'Academic Research', href: '/academic-research/' },
  { name: 'Hospitals & Health Systems', href: '/health-systems/' },
  { name: 'About Aster EDC', href: '/company/' },
  { name: 'News & Resources', href: '/resources/' },
  { name: 'Careers', href: '/company/#careers' },
  { name: 'LinkedIn', href: 'https://www.linkedin.com/company/aster-edc' },
  { name: 'Privacy Policy', href: '/privacy-policy/' },
  { name: 'Cookie Policy', href: '/cookie-policy/' },
  { name: 'Terms of Use', href: '/terms-of-use/' },
]

const BOOK_DEMO_REQUIRED_FIELDS = [
  { label: 'First Name', name: 'firstname' },
  { label: 'Last Name', name: 'lastname' },
  { label: 'Email', name: 'emailaddress1', type: 'email' },
  { label: 'Phone number', name: 'mobilephone', type: 'tel' },
  { label: 'Title', name: 'jobtitle' },
  { label: 'Company name', name: 'companyname' },
  { label: 'Project Details', name: 'new_study_project', multiline: true },
]

const GENERIC_PAGE_TITLES = {
  '/services/': 'Services',
  '/company/': 'Company',
  '/patient-engagement/': 'Patient Engagement',
  '/medical-device-edc/': 'Medical Device & MedTech',
  '/novel-therapeutics/': 'Novel Therapeutics',
  '/resources/': 'News & Resources',
  '/reporting-advanced-analytics/': 'Reporting & Advanced Analytics',
  '/esource-integrations/': 'eSource Integrations',
  '/privacy-policy/': 'Privacy Policy',
  '/cookie-policy/': 'Cookie Policy',
  '/terms-of-use/': 'Terms of Use',
  '/electronic-data-capture-for-biotech/': 'EDC for Biotech',
  '/real-world-data/': 'Real-World Evidence',
  '/academic-research/': 'Academic Research',
  '/health-systems/': 'Hospitals & Health Systems',
}

const stylesCss = readFileSync(join(__dirname, 'styles.css'), 'utf8')

const fontFiles = new Map(
  ['400', '600', '700'].map((weight) => [
    `/assets/fonts/inter-latin-${weight}-normal.woff2`,
    readFileSync(join(__dirname, 'fonts', `inter-latin-${weight}-normal.woff2`)),
  ]),
)

const logoSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 40 40" role="img" aria-label="Aster EDC">
  <rect width="40" height="40" rx="8" fill="#1d4ed8"/>
  <path d="M20 9v22M10.5 14.5l19 11M29.5 14.5l-19 11" fill="none" stroke="#ffffff" stroke-width="3.5" stroke-linecap="round"/>
</svg>`

const badgeSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64" role="img" aria-label="Compliance badge">
  <rect x="2" y="2" width="60" height="60" rx="10" fill="#eff6ff" stroke="#1d4ed8" stroke-width="3"/>
  <path d="M20 33l8 8 16-18" fill="none" stroke="#1d4ed8" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
</svg>`

const esc = (value) =>
  String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')

const clientScript = `
(function () {
  var started = false;

  function hasCookie(name) {
    return document.cookie.split('; ').some(function (entry) {
      return entry.indexOf(name + '=') === 0;
    });
  }

  function setCookie(name, value) {
    document.cookie =
      name + '=' + encodeURIComponent(value) + '; path=/; max-age=' + 60 * 60 * 24 * 30;
  }

  function initMenus() {
    document.querySelectorAll('.submenu-toggle').forEach(function (button) {
      var list = document.getElementById(button.getAttribute('aria-controls'));
      var container = button.closest('.nav-item');

      function setExpanded(expanded) {
        button.setAttribute('aria-expanded', String(expanded));
        if (list) list.hidden = !expanded;
      }

      button.addEventListener('click', function () {
        setExpanded(button.getAttribute('aria-expanded') !== 'true');
      });

      if (container) {
        container.addEventListener('keydown', function (event) {
          if (event.key === 'Escape' && button.getAttribute('aria-expanded') === 'true') {
            event.preventDefault();
            setExpanded(false);
            button.focus();
          }
        });
      }
    });

    var openButton = document.querySelector('.menu-open-btn');
    var closeButton = document.querySelector('.menu-close-btn');
    var responsive = document.querySelector('.site-nav-responsive-container');

    if (openButton && closeButton && responsive) {
      openButton.addEventListener('click', function () {
        responsive.classList.add('is-menu-open');
        openButton.hidden = true;
        closeButton.hidden = false;
      });
      closeButton.addEventListener('click', function () {
        responsive.classList.remove('is-menu-open');
        closeButton.hidden = true;
        openButton.hidden = false;
      });
    }
  }

  function initConsent() {
    var banner = document.getElementById('cookie-consent-bar');
    var dialog = document.getElementById('cookie-settings-dialog');
    if (!banner || !dialog) return;

    var alreadyDecided =
      hasCookie('site_consent') || hasCookie('site_cookie_policy_viewed');
    if (!alreadyDecided) banner.hidden = false;

    var accept = banner.querySelector('.cookie-accept-btn');
    var reject = banner.querySelector('.cookie-reject-btn');
    var customize = banner.querySelector('.cookie-customize-btn');
    var close = dialog.querySelector('#cookie-dialog-close');
    var save = dialog.querySelector('.cookie-save-btn');
    var firstField = dialog.querySelector('#cookie-checkbox-functional');

    function closeDialog(restoreFocus) {
      dialog.hidden = true;
      if (restoreFocus) customize.focus();
    }

    accept.addEventListener('click', function () {
      setCookie('site_consent', 'accepted');
      banner.hidden = true;
    });
    reject.addEventListener('click', function () {
      setCookie('site_cookie_policy_viewed', 'rejected');
      banner.hidden = true;
    });
    customize.addEventListener('click', function () {
      dialog.hidden = false;
      if (firstField) firstField.focus();
    });
    close.addEventListener('click', function () {
      closeDialog(true);
    });
    save.addEventListener('click', function () {
      setCookie('site_consent', 'customized');
      closeDialog(false);
      banner.hidden = true;
    });

    dialog.addEventListener('keydown', function (event) {
      if (event.key === 'Escape') {
        event.preventDefault();
        closeDialog(true);
        return;
      }
      if (event.key !== 'Tab') return;

      var focusable = Array.prototype.slice.call(
        dialog.querySelectorAll('input:not([disabled]), button'),
      );
      if (focusable.length === 0) return;

      var first = focusable[0];
      var last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    });
  }

  function hydrate() {
    if (started) return;
    started = true;
    window.setTimeout(function () {
      document.body.classList.remove('site-nojs');
      initMenus();
      initConsent();
    }, 25);
  }

  ['pointermove', 'mousedown', 'touchstart', 'keydown', 'scroll'].forEach(function (eventName) {
    window.addEventListener(eventName, hydrate, { passive: true });
  });
})();
`

function headerHtml() {
  const products = [
    ['EDC and CDMS', EDC_PATH],
    ['Patient Engagement (ePRO, eConsent, & DCT)', '/patient-engagement/'],
    ['Medical Device & MedTech', '/medical-device-edc/'],
    ['Novel Therapeutics (Psilocybin, MDMA, Cannabis)', '/novel-therapeutics/'],
  ]
    .map(([name, href]) => `<li><a href="${esc(href)}">${esc(name)}</a></li>`)
    .join('')

  const about = [
    ['About Aster EDC', '/company/'],
    ['Resources', '/resources/'],
  ]
    .map(([name, href]) => `<li><a href="${esc(href)}">${esc(name)}</a></li>`)
    .join('')

  return `<header class="site-header">
  <a class="brand-link" href="${esc(ORIGIN)}/"><img src="/assets/logo.svg" alt="Aster EDC logo" width="40" height="40"></a>
  <nav class="primary-nav" aria-label="Main">
    <ul class="nav-list">
      <li class="nav-item">
        <a href="${EDC_PATH}">Products</a>
        <button type="button" class="submenu-toggle" aria-expanded="false" aria-controls="products-submenu">Products submenu</button>
        <ul id="products-submenu" class="submenu" hidden>${products}</ul>
      </li>
      <li class="nav-item"><a href="/services/">Services</a></li>
      <li class="nav-item">
        <a href="/company/">About Us</a>
        <button type="button" class="submenu-toggle" aria-expanded="false" aria-controls="about-submenu">About Us submenu</button>
        <ul id="about-submenu" class="submenu" hidden>${about}</ul>
      </li>
      <li class="nav-item"><a href="${BOOK_DEMO_PATH}">Book a Demo</a></li>
    </ul>
  </nav>
  <button type="button" class="menu-toggle menu-open-btn" aria-label="Open menu">Menu</button>
  <button type="button" class="menu-toggle menu-close-btn" aria-label="Close menu" hidden>Close</button>
  <div class="site-nav-responsive-container">
    <ul>
      <li><a href="${EDC_PATH}">Products</a></li>
      <li><a href="/services/">Services</a></li>
      <li><a href="/company/">About Us</a></li>
      <li><a href="${BOOK_DEMO_PATH}">Book a Demo</a></li>
    </ul>
  </div>
</header>`
}

function footerHtml() {
  const links = FOOTER_LINKS.map(
    (link) => `<a href="${esc(link.href)}">${esc(link.name)}</a>`,
  ).join('\n    ')
  const year = new Date().getFullYear()
  return `<footer class="site-footer">
  <nav class="footer-grid" aria-label="Footer">
    ${links}
  </nav>
  <div class="footer-meta">
    <p>© ${year} Aster EDC, Inc. All Rights Reserved.</p>
    <p><a href="https://example.org/" rel="noopener">Aster Research Group</a></p>
  </div>
</footer>`
}

function cookieMarkup() {
  return `<div id="cookie-consent-bar" class="cookie-banner" role="region" aria-label="Cookie consent" hidden>
  <p>Aster EDC uses cookies on our website to improve your experience. Read our <a id="cookie-policy-link" href="${esc(ORIGIN)}/cookie-policy/">Cookie Policy</a>.</p>
  <div class="cookie-actions">
    <button type="button" class="cookie-accept-btn">Accept</button>
    <button type="button" class="cookie-reject-btn">Reject</button>
    <button type="button" class="cookie-customize-btn">Customize</button>
  </div>
</div>
<div id="cookie-settings-dialog" class="cookie-dialog" role="dialog" aria-modal="true" aria-label="Privacy Overview" hidden>
  <h2>Privacy Overview</h2>
  <label><input id="cookie-checkbox-necessary" type="checkbox" checked disabled> Necessary</label>
  <label><input id="cookie-checkbox-functional" type="checkbox"> Functional</label>
  <label><input id="cookie-checkbox-analytics" type="checkbox"> Analytics</label>
  <div class="cookie-actions">
    <button type="button" id="cookie-dialog-close">Close</button>
    <button type="button" class="cookie-save-btn">Save &amp; Accept</button>
  </div>
</div>`
}

const CLIENT_SCRIPT_HASH = createHash('sha256').update(clientScript, 'utf8').digest('base64')

const SECURITY_HEADERS = {
  'x-content-type-options': 'nosniff',
  'x-frame-options': 'DENY',
  'referrer-policy': 'strict-origin-when-cross-origin',
  'permissions-policy': 'camera=(), microphone=(), geolocation=()',
  'content-security-policy': [
    "default-src 'self'",
    `script-src 'sha256-${CLIENT_SCRIPT_HASH}'`,
    "style-src 'self'",
    "img-src 'self'",
    "font-src 'self'",
    "connect-src 'self'",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
  ].join('; '),
}

function documentHtml({ title, description, canonical, robots = 'index, follow', body }) {
  const openGraph = [
    `<meta property="og:site_name" content="Aster EDC">`,
    `<meta property="og:type" content="website">`,
    `<meta property="og:title" content="${esc(title)}">`,
    description ? `<meta property="og:description" content="${esc(description)}">` : '',
    canonical ? `<meta property="og:url" content="${esc(canonical)}">` : '',
    `<meta name="twitter:card" content="summary">`,
  ]
    .filter(Boolean)
    .join('\n  ')

  return `<!doctype html>
<html lang="en-US">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${esc(title)}</title>
  ${description ? `<meta name="description" content="${esc(description)}">` : ''}
  <meta name="robots" content="${esc(robots)}">
  ${canonical ? `<link rel="canonical" href="${esc(canonical)}">` : ''}
  ${openGraph}
  <link rel="stylesheet" href="/assets/styles.css">
  <link rel="icon" type="image/svg+xml" href="/assets/logo.svg">
</head>
<body class="site-nojs">
${headerHtml()}
${body}
${footerHtml()}
${cookieMarkup()}
<script>${clientScript}</script>
</body>
</html>`
}

function edcPage() {
  const stats = STATS.map(
    (stat) =>
      `<div class="stat"><span class="stat-value">${esc(stat.value)}</span><span class="stat-label">${esc(stat.label)}</span></div>`,
  ).join('\n      ')
  const tiers = TIERS.map(
    (tier) => `<article class="card">
        <p class="tier-number">${esc(tier.number)}</p>
        <h3>${esc(tier.name)}</h3>
        <p>${esc(tier.detail)}</p>
      </article>`,
  ).join('\n      ')
  const solutions = SOLUTIONS.map(
    (solution) => `<article class="card"><h3>${esc(solution)}</h3></article>`,
  ).join('\n      ')
  const learnMore = SOLUTION_LINKS.map(
    (href) => `<a class="learn-more" href="${esc(href)}">Learn More</a>`,
  ).join('\n      ')
  const caseStudies = CASE_STUDIES.map(
    (study) => `<article class="card">
        <h3>${esc(study.title)}</h3>
        <a href="${esc(study.href)}">Case study</a>
      </article>`,
  ).join('\n      ')
  const badges = COMPLIANCE_BADGE_ALTS.map(
    (alt) => `<img src="/assets/badge.svg" alt="${esc(alt)}" width="64" height="64">`,
  ).join('\n      ')
  const faqs = FAQS.map(
    (faq) =>
      `<details><summary>${esc(faq.question)}</summary><p>${esc(faq.answer)}</p></details>`,
  ).join('\n      ')

  const body = `<main>
  <section class="site-hero site-section">
    <h1>${esc(EDC_H1)}</h1>
    <p>${esc(HERO_COPY.valueProposition)}</p>
    <p>${esc(HERO_COPY.socialProof)}</p>
    <div class="stats">
      ${stats}
    </div>
    <a class="cta" href="${ORIGIN}${BOOK_DEMO_PATH}">Book Demo</a>
  </section>

  <section class="site-section">
    <h2>EDC</h2>
    <p>Aster EDC is a validated, cloud-based Clinical Data Management System (CDMS) for modern clinical trials.</p>
    <p>Designed for 21 CFR Part 11, HIPAA, ICH E6(R3) GCP, GDPR, and ISO 27001 compliance.</p>
    <p>Capture data through a web-based portal or mobile EDC app.</p>
    <a class="cta" href="${ORIGIN}${BOOK_DEMO_PATH}">Book Demo</a>
  </section>

  <section class="site-section">
    <h2>Reporting and Analytics</h2>
    <p>Choose from over 40 different visualization options for operational data reports and CRF performance metrics.</p>
    <a class="cta" href="${ORIGIN}${BOOK_DEMO_PATH}">Book Demo</a>
  </section>

  <section class="site-section">
    <h2>Building your first study in Aster EDC</h2>
    <ol>
      <li>Create: define visits, forms, and edit checks.</li>
      <li>Automate: add rules and workflows.</li>
      <li>Standardize: reuse templates across studies.</li>
      <li>Save &amp; Reuse: save and reuse study builds.</li>
    </ol>
  </section>

  <section class="site-section">
    <h2>Choose the right EDC tier for your study</h2>
    <p>Every tier includes global hosting, validated Build/UAT/Production environments.</p>
    <div class="tiers">
      ${tiers}
    </div>
  </section>

  <section class="site-section">
    <h2>Aster EDC Solutions</h2>
    <div class="solutions">
      ${solutions}
    </div>
    <div class="learn-more-list">
      ${learnMore}
    </div>
  </section>

  <section class="site-section">
    <h2>Customer Testimonials</h2>
    <div class="testimonials">
      ${caseStudies}
    </div>
  </section>

  <section class="site-section">
    <h2>Global security and compliance</h2>
    <div class="badges">
      ${badges}
    </div>
  </section>

  <section class="site-section">
    <h2>Frequently Asked Questions (FAQ)</h2>
    <div class="faq-list">
      ${faqs}
    </div>
  </section>

  <section class="site-section">
    <h2>Book a Demo</h2>
    <p>Start your journey with Aster EDC today – scale for tomorrow’s novel therapies.</p>
    <a class="cta" href="${BOOK_DEMO_PATH}">Book a Demo</a>
  </section>
</main>`

  return documentHtml({
    title: EXPECTED_EDC_TITLE,
    description: EXPECTED_DESCRIPTION,
    canonical: `${ORIGIN}${EDC_PATH}`,
    body,
  })
}

function bookDemoPage() {
  const fields = BOOK_DEMO_REQUIRED_FIELDS.map((field) => {
    const id = `field-${field.name}`
    const control = field.multiline
      ? `<textarea id="${id}" name="${field.name}" rows="4" required="required"></textarea>`
      : `<input id="${id}" name="${field.name}" type="${field.type ?? 'text'}" required="required">`
    return `<div class="form-field">
        <label for="${id}">${esc(field.label)}</label>
        ${control}
      </div>`
  }).join('\n      ')

  const body = `<main>
  <section class="site-section">
    <h1>Book a Demo</h1>
    <p>Tell us about your study and we will get back to you.</p>
    <form class="lead-form" aria-label="Lead Generation Form">
      ${fields}
      <button type="submit" class="cta">Book a Demo</button>
    </form>
  </section>
</main>`

  return documentHtml({
    title: EXPECTED_BOOK_DEMO_TITLE,
    description: EXPECTED_DESCRIPTION,
    canonical: `${ORIGIN}${BOOK_DEMO_PATH}`,
    body,
  })
}

function simplePage(title, heading) {
  const body = `<main>
  <section class="site-section">
    <h1>${esc(heading)}</h1>
    <p>This is a placeholder destination page for the demo landing site.</p>
    <p><a href="${EDC_PATH}">Back to Electronic Data Capture</a></p>
  </section>
</main>`
  return documentHtml({ title: `${title} | Aster EDC`, body })
}

function homePage() {
  const body = `<main>
  <section class="site-hero site-section">
    <h1>Aster EDC</h1>
    <p>Demo landing site used as the system under test for the Playwright + TypeScript suite.</p>
    <p><a class="cta" href="${EDC_PATH}">Explore Electronic Data Capture</a></p>
  </section>
</main>`
  return documentHtml({ title: 'Aster EDC', description: EXPECTED_DESCRIPTION, body })
}

function notFoundPage() {
  const body = `<main>
  <section class="site-section">
    <h1>Page not found</h1>
    <p>The requested page does not exist.</p>
    <p><a href="${EDC_PATH}">Back to Electronic Data Capture</a></p>
  </section>
</main>`
  return documentHtml({ title: 'Page not found | Aster EDC', robots: 'noindex, nofollow', body })
}

function send(req, res, status, contentType, body, extraHeaders = {}) {
  res.writeHead(status, {
    'content-type': contentType,
    'cache-control': 'no-store',
    ...SECURITY_HEADERS,
    ...extraHeaders,
  })
  res.end(req.method === 'HEAD' ? undefined : body)
}

const HTML_ROUTES = new Set([
  '/',
  EDC_PATH,
  BOOK_DEMO_PATH,
  ...Object.keys(GENERIC_PAGE_TITLES),
])

function hasCanonicalTrailingSlash(path) {
  return HTML_ROUTES.has(`${path}/`) || /^\/resources\/[a-z0-9-]+$/.test(path)
}

const server = createServer((req, res) => {
  const method = req.method ?? 'GET'
  if (method !== 'GET' && method !== 'HEAD') {
    send(req, res, 405, 'text/plain; charset=utf-8', 'Method Not Allowed', {
      allow: 'GET, HEAD',
    })
    return
  }

  const url = new URL(req.url ?? '/', ORIGIN)
  const path = url.pathname

  if (!path.endsWith('/') && hasCanonicalTrailingSlash(path)) {
    res.writeHead(301, {
      location: `${path}/${url.search}`,
      'cache-control': 'no-store',
      ...SECURITY_HEADERS,
    })
    res.end()
    return
  }

  if (path === '/assets/styles.css') {
    send(req, res, 200, 'text/css; charset=utf-8', stylesCss)
    return
  }
  const fontFile = fontFiles.get(path)
  if (fontFile) {
    send(req, res, 200, 'font/woff2', fontFile)
    return
  }
  if (path === '/assets/logo.svg') {
    send(req, res, 200, 'image/svg+xml', logoSvg)
    return
  }
  if (path === '/assets/badge.svg') {
    send(req, res, 200, 'image/svg+xml', badgeSvg)
    return
  }
  if (path === '/favicon.ico') {
    send(req, res, 200, 'image/svg+xml', logoSvg)
    return
  }
  if (path === '/robots.txt') {
    send(
      req,
      res,
      200,
      'text/plain; charset=utf-8',
      `User-agent: *\nAllow: /\nSitemap: ${ORIGIN}/sitemap.xml\n`,
    )
    return
  }
  if (path === '/sitemap.xml') {
    const urls = [EDC_PATH, BOOK_DEMO_PATH]
      .map((p) => `<url><loc>${ORIGIN}${p}</loc></url>`)
      .join('')
    send(
      req,
      res,
      200,
      'application/xml; charset=utf-8',
      `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls}</urlset>`,
    )
    return
  }

  if (path === '/') {
    send(req, res, 200, 'text/html; charset=utf-8', homePage())
    return
  }
  if (path === EDC_PATH) {
    send(req, res, 200, 'text/html; charset=utf-8', edcPage())
    return
  }
  if (path === BOOK_DEMO_PATH) {
    send(req, res, 200, 'text/html; charset=utf-8', bookDemoPage())
    return
  }

  const genericTitle = GENERIC_PAGE_TITLES[path]
  if (genericTitle) {
    const heading = genericTitle === 'Company' ? 'About Aster EDC' : genericTitle
    send(req, res, 200, 'text/html; charset=utf-8', simplePage(genericTitle, heading))
    return
  }

  const resourceMatch = /^\/resources\/([a-z0-9-]+)\/$/.exec(path)
  if (resourceMatch) {
    const title = resourceMatch[1]
      .split('-')
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ')
    send(req, res, 200, 'text/html; charset=utf-8', simplePage(title, title))
    return
  }

  send(req, res, 404, 'text/html; charset=utf-8', notFoundPage())
})

server.listen(PORT, HOST, () => {
  console.log(`Demo landing site listening on ${ORIGIN}`)
})
