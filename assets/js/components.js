// Renders every page from data/content.json. Edit the copy there, not here.

const VERSION = '8';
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

const logo = () => `
    <picture>
        <source srcset="${root}assets/img/logo-dark.png" media="(prefers-color-scheme: dark)">
        <img src="${root}assets/img/logo-light.png" width="48" height="48" alt="">
    </picture>`;

function renderHeader(data) {
    const header = document.getElementById('site-header');
    const current = `pages/${page}.html`;
    header.innerHTML = `
        <div class="wrap header-bar">
            <a class="brand" href="${root}index.html" aria-label="${data.brand.name} home">${logo()}<span>${data.brand.name}</span></a>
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

function renderFooter({ brand, navigation }) {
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
            <nav aria-label="Footer">${list(navigation)}</nav>
            <nav aria-label="OneDroid elsewhere">${list([...stores, ...brand.socials])}</nav>
            <p class="copyright">&copy; ${new Date().getFullYear()} ${brand.name}</p>
        </div>`;
}

/* Pages ------------------------------------------------------------------ */

function homePage({ home, brand }) {
    const { hero, demo, work, approach, contact } = home;
    const { featured } = work;
    return `
    <section class="wrap hero">
        <div class="hero-copy">
            <h1>${hero.title}</h1>
            <p class="lead">${hero.text}</p>
            <div class="actions">
                ${link(hero.primary, 'button')}
                ${link(hero.secondary, 'button button-secondary')}
            </div>
        </div>
        <div class="demo" id="demo">
            <div class="ring">
                <svg viewBox="0 0 512 512" aria-hidden="true"><path d="M75 154A218 218 0 1 1 64 319"/></svg>
                <span class="ring-answer" aria-hidden="true"></span>
                <canvas role="img" aria-label="Drawing area. Draw a digit from 0 to 9 with a mouse, pen or finger."></canvas>
            </div>
            <p class="demo-result" role="status">Loading the model</p>
            <div class="demo-controls">
                <fieldset>
                    <legend>Model precision</legend>
                    <div class="segments">
                        ${[8, 4, 2].map((bits) => `
                        <label><input type="radio" name="precision" value="${bits}"${bits === 8 ? ' checked' : ''}><span>${bits}-bit</span></label>`).join('')}
                    </div>
                </fieldset>
                <button class="button button-secondary" type="button" data-action="example">Draw one for me</button>
                <button class="button button-secondary" type="button" data-action="clear">Clear</button>
            </div>
            <p class="demo-size"></p>
            <p class="demo-note">${demo.note}</p>
        </div>
    </section>

    <section class="wrap section" id="work">
        <div class="section-head">
            <h2>${work.title}</h2>
            <p class="lead">${work.text}</p>
        </div>
        <article class="featured">
            <div class="featured-art">
                ${featured.images.map((img) => `<img src="${root}${img.src}" alt="${img.alt}" width="370" height="783" loading="lazy">`).join('')}
            </div>
            <div class="featured-copy">
                <h3>${featured.title}</h3>
                <p>${featured.text}</p>
                <p class="muted">${featured.meta}</p>
                <div class="actions">
                    ${link(featured.links[0], 'button')}
                    ${link(featured.links[1], 'button button-secondary')}
                </div>
            </div>
        </article>
        <ul class="projects">
            ${work.projects.map((p) => `
            <li>
                <div><h3>${p.title}</h3><p class="muted">${p.meta}</p></div>
                <p>${p.text}</p>
                ${link(p.link)}
            </li>`).join('')}
        </ul>
    </section>

    <section class="band" id="approach">
        <div class="wrap section approach">
            <div class="section-head">
                <h2>${approach.title}</h2>
                <p class="lead">${approach.text}</p>
            </div>
            <div class="steps">
                ${approach.steps.map((s) => `<div><h3>${s.title}</h3><p>${s.text}</p></div>`).join('')}
            </div>
            <figure class="cost">
                <figcaption><h3>${approach.chart.title}</h3><p>${approach.chart.text}</p></figcaption>
                <table>
                    <thead><tr><th scope="col">Version</th><th scope="col">Size</th><th scope="col">Digits read correctly</th></tr></thead>
                    <tbody>
                        ${approach.chart.rows.map((r) => `
                        <tr>
                            <th scope="row">${r.label}</th>
                            <td>${r.size}</td>
                            <td><div><span class="bar"><i style="width:${r.accuracy}%"></i></span><b>${r.accuracy}%</b></div></td>
                        </tr>`).join('')}
                    </tbody>
                </table>
                <p>${approach.chart.after}</p>
            </figure>
        </div>
    </section>

    <section class="wrap section contact" id="contact">
        <h2>${contact.title}</h2>
        <p class="lead">${contact.text}</p>
        <a class="contact-email" href="mailto:${brand.email}">${brand.email}</a>
    </section>`;
}

const pageHead = ({ title, description }) => `
    <div class="wrap page-head">
        <h1>${title}</h1>
        <p class="lead">${description}</p>
    </div>`;

const topics = (items) => `
    <div class="wrap topics">
        ${items.map((item) => `
        <section>
            <h2>${item.title}</h2>
            <div>${item.content.map((p) => `<p>${p}</p>`).join('')}</div>
        </section>`).join('')}
    </div>`;

const aboutPage = ({ about }) => pageHead(about) + topics(about.sections);

// Each paper: { title, authors, venue, date, summary, url, pdf }
function paperItem(p) {
    const meta = [p.authors, p.venue, p.date].filter(Boolean).join(', ');
    return `
        <li>
            <h3>${p.url ? `<a href="${p.url}">${p.title}</a>` : p.title}</h3>
            ${meta ? `<p class="muted">${meta}</p>` : ''}
            ${p.summary ? `<p>${p.summary}</p>` : ''}
            ${p.pdf ? `<p><a href="${href(p.pdf)}">Download the PDF</a></p>` : ''}
        </li>`;
}

function researchPage({ research }) {
    const papers = research.papers.length
        ? `<ul class="papers">${research.papers.map(paperItem).join('')}</ul>`
        : `<p>${research.empty_text}</p><p>Until then, we're on ${research.empty_links.map((l) => link(l)).join(' and ')}.</p>`;
    return `${pageHead(research)}
    <div class="wrap topics">
        <section>
            <h2>${research.questions_title}</h2>
            <div>${research.questions.map((q) => `<h3>${q.title}</h3><p>${q.text}</p>`).join('')}</div>
        </section>
        <section>
            <h2>${research.papers_title}</h2>
            <div>${papers}</div>
        </section>
    </div>`;
}

const notFoundPage = ({ not_found: n }) => `
    <div class="wrap page-head">
        <h1>${n.title}</h1>
        <p class="lead">${n.text}</p>
        <div class="actions">${link(n.link, 'button')}</div>
    </div>`;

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
        main.innerHTML = '<div class="wrap page-head"><h1>This page didn\'t load</h1><p class="lead">Check your connection and reload the page.</p></div>';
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
        const { startDemo } = await import('./digit-demo.js');
        startDemo(document.getElementById('demo'), `${root}assets/model/digits.bin`, data.home.demo.accuracy);
    }
}

start();
