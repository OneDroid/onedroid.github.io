// Renders every page from data/content.json. Edit the copy there, not here.

const VERSION = '40';
const root = document.body.dataset.root;
const page = document.body.dataset.page;

const isExternal = (url) => /^(https?:|mailto:)/.test(url);

// Links in content.json are written relative to the site root.
function href(url) {
    if (isExternal(url) || url.startsWith('#')) return url;
    if (page === 'home' && url.startsWith('index.html#')) return url.slice('index.html'.length);
    return root + url;
}

const link = ({ label, url }, className = '') =>
    `<a href="${href(url)}"${className ? ` class="${className}"` : ''}>${label}</a>`;

/* Header and footer ------------------------------------------------------ */

// The dark logo has white lettering, for the black header.
const logo = () => `<img src="${root}assets/img/logo-dark.png" width="48" height="48" alt="">`;

function renderHeader(data) {
    const header = document.getElementById('site-header');
    const current = `pages/${page}.html`;
    header.innerHTML = `
        <div class="wrap header-bar">
            <a class="brand" href="${root}index.html" aria-label="${data.brand.name} home">${logo()}<span>${data.brand.name}<small>${data.brand.tagline.replace('&', '&amp;')}</small></span></a>
            <button class="menu-button" type="button" aria-expanded="false" aria-controls="site-nav">Menu</button>
            <nav class="site-nav" id="site-nav" aria-label="Main">
                <ul>
                    ${data.navigation.map((item) => `
                    <li><a href="${href(item.url)}"${item.url === current ? ' aria-current="page"' : ''}>${item.label}</a></li>`).join('')}
                </ul>
            </nav>
        </div>`;

    const button = header.querySelector('.menu-button');
    const setOpen = (open) => {
        header.classList.toggle('menu-open', open);
        button.setAttribute('aria-expanded', String(open));
        button.textContent = open ? 'Close' : 'Menu';
    };
    button.addEventListener('click', () => setOpen(!header.classList.contains('menu-open')));
    header.querySelector('.site-nav').addEventListener('click', (e) => {
        if (e.target.closest('a')) setOpen(false);
    });
    header.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && header.classList.contains('menu-open')) {
            setOpen(false);
            button.focus();
        }
    });
    header.addEventListener('focusout', (e) => {
        if (e.relatedTarget && !header.contains(e.relatedTarget)) setOpen(false);
    });
}

function renderFooter({ brand, navigation, footer }) {
    const stores = [
        brand.playstore_url && { label: 'Google Play', url: brand.playstore_url },
        brand.appstore_url && { label: 'App Store', url: brand.appstore_url }
    ].filter(Boolean);
    const list = (items) => `<ul>${items.map((item) => `<li>${link(item)}</li>`).join('')}</ul>`;

    document.getElementById('site-footer').innerHTML = `
        <div class="wrap footer-grid">
            <div class="footer-brand">
                <p class="footer-name">${brand.name}</p>
                <p>${brand.footer}</p>
                <p><a href="mailto:${brand.email}">${brand.email}</a></p>
            </div>
            <section>
                <h2>${footer.projects.title}</h2>
                ${list(footer.projects.items)}
                ${link(footer.projects.more, 'footer-more')}
            </section>
            <nav aria-labelledby="footer-pages"><h2 id="footer-pages">${footer.pages_title}</h2>${list(navigation)}</nav>
            <nav aria-labelledby="footer-socials"><h2 id="footer-socials">${footer.socials_title}</h2>${list([...stores, ...brand.socials])}</nav>
            <p class="copyright">&copy; ${new Date().getFullYear()} ${brand.name}</p>
        </div>`;
}

/* Pages ------------------------------------------------------------------ */

const icon = (paths, size = 20) =>
    `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths}</svg>`;

const ICONS = {
    arrow: '<path d="M4 12h16"/><path d="m14 6 6 6-6 6"/>',
    mail: '<rect x="2" y="4" width="20" height="16" rx="3"/><path d="m3 7 9 6 9-6"/>',
    copy: '<rect x="9" y="9" width="12" height="12" rx="3"/><path d="M5 15a2 2 0 0 1-2-2V6a3 3 0 0 1 3-3h7a2 2 0 0 1 2 2"/>',
    brush: '<path d="m16 22-1-4"/><path d="M19 14a1 1 0 0 0 1-1v-1a2 2 0 0 0-2-2h-3a1 1 0 0 1-1-1V4a2 2 0 0 0-4 0v5a1 1 0 0 1-1 1H6a2 2 0 0 0-2 2v1a1 1 0 0 0 1 1"/><path d="M19 14H5l-1.973 6.767A1 1 0 0 0 4 22h16a1 1 0 0 0 .973-1.233z"/><path d="m8 22 1-4"/>'
};

const statusBar = `
    <div class="phone-status" aria-hidden="true">
        <span class="phone-time"></span>
        <i class="phone-camera"></i>
        <svg width="62" height="14" viewBox="0 0 62 14" fill="currentColor">
            <rect x="0" y="9" width="3" height="4" rx="1"/><rect x="4.5" y="6.5" width="3" height="6.5" rx="1"/><rect x="9" y="4" width="3" height="9" rx="1"/><rect x="13.5" y="1" width="3" height="12" rx="1"/>
            <path d="M28.5 13 20 4.5a12 12 0 0 1 17 0Z"/>
            <rect x="41" y="1.5" width="18" height="11" rx="3.5"/><rect x="60" y="5" width="2" height="4" rx="1"/>
        </svg>
    </div>`;

// The demo as an app on a phone. The bottom of the phone runs off the hero.
const phone = ({ demo, brand }) => `
    <section class="phone" aria-labelledby="demo-title">
        <div class="phone-screen">
            ${statusBar}
            <header class="app-bar">
                <img src="${root}assets/img/logo-light.png" width="40" height="40" alt="">
                <div>
                    <h2 id="demo-title">${demo.title}</h2>
                    <p>${brand.name}</p>
                </div>
                <button class="icon-button" type="button" data-action="clear" aria-label="Clear the drawing">${icon(ICONS.brush)}</button>
            </header>
            <div class="pad">
                <div class="ring">
                    <svg viewBox="0 0 512 512" aria-hidden="true"><path d="M75 154A218 218 0 1 1 64 319"/></svg>
                    <span class="ring-answer" aria-hidden="true"></span>
                    <canvas role="img" aria-label="Drawing area. Draw a digit from 0 to 9 with a mouse, pen or finger."></canvas>
                </div>
                <p class="demo-result" role="status">Waking up the AI</p>
            </div>
            <div class="version">
                <fieldset>
                    <legend class="visually-hidden">Squeeze the AI</legend>
                    <div class="segments">
                        ${[8, 4, 2].map((bits) => `
                        <label><input type="radio" name="precision" value="${bits}"${bits === 8 ? ' checked' : ''}><span>${bits}-bit</span></label>`).join('')}
                    </div>
                </fieldset>
            </div>
            <button class="button demo-example" type="button" data-action="example">Draw one for me</button>
        </div>
    </section>`;

// The whole card opens the first link. Any other links sit above it.
const appCard = (app) => `
    <li class="app-card">
        <div class="app-art"><img src="${root}${app.image}?v=${VERSION}" alt="${app.alt}" width="1280" height="732" loading="lazy"></div>
        <h3>${app.title}</h3>
        <p>${app.text}</p>
        <p class="app-links">${app.links.map(({ label, url }) => `<a href="${href(url)}" aria-label="${app.title} on ${label}">${label}</a>`).join('')}</p>
    </li>`;

function homePage({ home, brand }) {
    const { hero, demo, apps, contact } = home;
    return `
    <div class="hero" id="demo">
        <div class="glow" aria-hidden="true"></div>
        <div class="wrap hero-grid">
            <section class="hero-copy on-dark">
                <h1>${hero.title}</h1>
                <p class="lead">${hero.text}</p>
                <div class="actions">
                    ${link(hero.primary, 'button')}
                    <a class="button button-secondary" href="${href(hero.secondary.url)}">${hero.secondary.label}${icon(ICONS.arrow)}</a>
                </div>
            </section>
            ${phone({ demo, brand })}
        </div>
    </div>

    <section class="wrap section" id="work">
        <div class="section-head section-head-row">
            <div>
                <h2>${apps.title}</h2>
                <p class="lead">${apps.text}</p>
            </div>
            <a class="arrow-link" href="${href(apps.link.url)}">${apps.link.label}${icon(ICONS.arrow)}</a>
        </div>
        <ul class="app-grid">
            ${apps.items.map(appCard).join('')}
        </ul>
    </section>

    <div class="wrap section" id="contact">
        <section class="contact on-dark">
            <div class="glow" aria-hidden="true"></div>
            <h2>${contact.title}</h2>
            <p class="lead">${contact.text}</p>
            <div class="actions">
                <a class="button" href="mailto:${brand.email}">${icon(ICONS.mail)}${brand.email}</a>
                <button class="button button-secondary copy-button" type="button" data-copy="${brand.email}">${icon(ICONS.copy)}<span role="status">Copy</span></button>
            </div>
        </section>
    </div>`;
}

const headTile = ({ title, description }, color, extra = '') => `
    <header class="tile ${color} page-head">
        <h1>${title}</h1>
        <p class="lead">${description}</p>
        ${extra}
    </header>`;

const textTile = (title, body, color) => `
    <section class="tile ${color}">
        <h2>${title}</h2>
        ${body}
    </section>`;

function aboutPage({ about }) {
    const colors = ['blue', 'peach', 'green', 'pink'];
    return `<div class="wrap page-grid">
        ${headTile(about, 'yellow')}
        ${about.sections.map((s, i) => textTile(s.title, s.content.map((p) => `<p>${p}</p>`).join(''), colors[i % colors.length])).join('')}
    </div>`;
}

// Each paper: { title, authors, venue, date, summary, url, pdf }
function paperItem(p) {
    const meta = [p.authors, p.venue, p.date].filter(Boolean).join(', ');
    return `
        <li>
            <h3>${p.url ? `<a href="${p.url}">${p.title}</a>` : p.title}</h3>
            ${meta ? `<p>${meta}</p>` : ''}
            ${p.summary ? `<p>${p.summary}</p>` : ''}
            ${p.pdf ? `<p><a href="${href(p.pdf)}">Download the PDF</a></p>` : ''}
        </li>`;
}

function researchPage({ research }) {
    const colors = ['pink', 'yellow', 'peach'];
    const papers = research.papers.length
        ? `<ul class="papers">${research.papers.map(paperItem).join('')}</ul>`
        : `<p>${research.empty_text}</p><div class="actions">${research.empty_links.map((l) => link(l, 'button button-secondary')).join('')}</div>`;
    return `<div class="wrap page-grid thirds">
        ${headTile(research, 'green')}
        ${research.questions.map((q, i) => textTile(q.title, `<p>${q.text}</p>`, colors[i % colors.length])).join('')}
        ${textTile(research.papers_title, papers, 'blue wide')}
    </div>`;
}

const notFoundPage = ({ not_found: n }) => `
    <div class="wrap page-grid">
        ${headTile({ title: n.title, description: n.text }, 'yellow', `<div class="actions">${link(n.link, 'button')}</div>`)}
    </div>`;

// Shows the visitor's own time on the phone, in their 12 or 24 hour style.
// Like a real status bar, it leaves out AM and PM.
function startClock(el) {
    const format = new Intl.DateTimeFormat(undefined, { hour: 'numeric', minute: '2-digit' });
    let timer;
    const tick = () => {
        const parts = format.formatToParts(new Date());
        const from = parts.findIndex((p) => p.type === 'hour');
        const to = parts.findIndex((p) => p.type === 'minute');
        el.textContent = parts.slice(from, to + 1).map((p) => p.value).join('');
        clearTimeout(timer);
        timer = setTimeout(tick, 60000 - (Date.now() % 60000) + 50);
    };
    tick();
    // Timers sleep in background tabs, so catch up when the page is seen again.
    document.addEventListener('visibilitychange', () => { if (!document.hidden) tick(); });
}

// Copies the email address, for people whose browser has no mail app.
function setupCopy(button) {
    const label = button.querySelector('span');
    let timer;
    button.addEventListener('click', async () => {
        try {
            await navigator.clipboard.writeText(button.dataset.copy);
            label.textContent = 'Copied';
        } catch (error) {
            console.error(error);
            label.textContent = "Can't copy";
        }
        clearTimeout(timer);
        timer = setTimeout(() => { label.textContent = 'Copy'; }, 2000);
    });
}

/* Start ------------------------------------------------------------------ */

const pages = { home: homePage, about: aboutPage, research: researchPage, not_found: notFoundPage };

async function start() {
    const main = document.getElementById('main');
    let data;
    try {
        const response = await fetch(`${root}data/content.json?v=${VERSION}`);
        if (!response.ok) throw new Error(`content.json returned ${response.status}`);
        data = await response.json();
    } catch (error) {
        console.error(error);
        main.innerHTML = '<div class="wrap page-grid"><div class="tile yellow page-head"><h1>This page didn\'t load</h1><p class="lead">Check your connection and reload.</p></div></div>';
        return;
    }

    renderHeader(data);
    main.innerHTML = pages[page](data);
    renderFooter(data);

    // The target of a link like index.html#work only exists now, so scroll to it here.
    // The browser resets the position when loading ends, so do it again then.
    const target = location.hash.length > 1 && document.getElementById(location.hash.slice(1));
    if (target) {
        const jump = () => target.scrollIntoView({ behavior: 'instant' });
        jump();
        if (document.readyState !== 'complete') window.addEventListener('load', () => requestAnimationFrame(jump), { once: true });
    }

    if (page === 'home') {
        startClock(main.querySelector('.phone-time'));
        setupCopy(main.querySelector('.copy-button'));
        const { startDemo } = await import(`./digit-demo.js?v=${VERSION}`);
        startDemo(document.getElementById('demo'), `${root}assets/model/digits.bin`);
    }
}

start();
