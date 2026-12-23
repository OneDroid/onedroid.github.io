// The hero background: a neural network whose signals all end up in the phone,
// because that's where the AI runs. Each arrival makes the phone glow.

const SPEED = 170;       // How fast signals travel, in pixels per second.
const TRAIL = 70;        // Length of the tail behind a signal, in pixels.
const TEXT_FADE = 32;    // Signals fade out this close to the text, in pixels.
const WAVE_TIME = 2.6;   // Seconds a wave takes to leave the phone and fade.
const WAVE_GAP = 1.8;    // Shortest time between two waves, in seconds.
const SIGNAL_COLOR = '26 108 240';
const WARM_UP = 6;       // Seconds played before the first frame, so it starts busy.
const MAX_STEP = 0.05;   // Slow frames advance this much at most, in seconds.

const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

// Nodes sit on a loose grid, each linked to its nearest neighbors.
function buildNetwork(width, height, phone) {
    const gap = width < 640 ? 74 : 104;
    const columns = Math.ceil(width / gap) + 1;
    const rows = Math.ceil(height / gap) + 1;
    const reach = Math.max(width, height) * 0.75;
    const nodes = [];
    for (let row = 0; row < rows; row++) {
        for (let column = 0; column < columns; column++) {
            const home = {
                x: (column + (row % 2) / 2 + (Math.random() - 0.5) * 0.6) * gap,
                y: (row + (Math.random() - 0.5) * 0.6) * gap
            };
            const far = distance(home, phone);
            nodes.push({
                home,
                far,
                x: home.x,
                y: home.y,
                links: [],
                flash: 0,
                phase: Math.random() * Math.PI * 2,
                size: 1.8 + Math.random() * 1.8,
                // The network is strongest around the phone and quiet behind the text.
                strength: Math.max(0.3, 1 - far / reach)
            });
        }
    }
    const edges = [];
    for (const node of nodes) {
        const nearest = nodes
            .filter((other) => other !== node && distance(node.home, other.home) < gap * 1.7)
            .sort((a, b) => distance(node.home, a.home) - distance(node.home, b.home))
            .slice(0, 4);
        for (const other of nearest) {
            if (node.links.includes(other)) continue;
            node.links.push(other);
            other.links.push(node);
            edges.push([node, other]);
        }
    }
    return { nodes, edges };
}

// A route from a random node that gets closer to the phone with every link.
function findRoute(nodes, phone) {
    const inPhone = (node) => Math.abs(node.home.x - phone.x) < phone.width / 2 && Math.abs(node.home.y - phone.y) < phone.height / 2;
    for (let attempt = 0; attempt < 12; attempt++) {
        const route = [nodes[Math.floor(Math.random() * nodes.length)]];
        while (!inPhone(route.at(-1))) {
            const closer = route.at(-1).links.filter((node) => node.far < route.at(-1).far);
            if (!closer.length) break;
            route.push(closer[Math.floor(Math.random() * closer.length)]);
        }
        if (route.length > 3 && inPhone(route.at(-1))) return route;
    }
    return null;
}

export function startHeroAnimation(hero) {
    const canvas = hero.querySelector('.hero-network');
    const phoneElement = hero.querySelector('.phone');
    const ctx = canvas.getContext('2d');
    const textElements = hero.querySelectorAll('.hero-brand, .hero-copy h1, .hero-copy .lead, .hero-copy .actions');
    const still = matchMedia('(prefers-reduced-motion: reduce)');

    let width, height, phone, network, textBoxes;
    let signals = [];
    let waves = [];
    let glow = 0;
    let time = 0;
    let lastWave = -WAVE_GAP;
    let nextSignal = 0;
    let frame = 0;
    let last;
    let visible = true;

    function measure() {
        const box = hero.getBoundingClientRect();
        const phoneBox = phoneElement.getBoundingClientRect();
        const ratio = Math.min(2, window.devicePixelRatio || 1);
        width = box.width;
        height = box.height;
        canvas.width = Math.round(width * ratio);
        canvas.height = Math.round(height * ratio);
        ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
        phone = {
            x: phoneBox.left - box.left + phoneBox.width / 2,
            y: phoneBox.top - box.top + phoneBox.height / 2,
            width: phoneBox.width,
            height: phoneBox.height
        };
        textBoxes = Array.from(textElements, (element) => {
            const { left, top, right, bottom } = element.getBoundingClientRect();
            return { left: left - box.left, top: top - box.top, right: right - box.left, bottom: bottom - box.top };
        });
        network = buildNetwork(width, height, phone);
        signals = [];
        for (let t = 0; t < WARM_UP; t += MAX_STEP) update(MAX_STEP);
        draw();
    }

    function update(step) {
        time += step;
        glow *= Math.exp(-step * 1.6);
        for (const node of network.nodes) {
            node.x = node.home.x + Math.sin(time * 0.5 + node.phase) * 7;
            node.y = node.home.y + Math.cos(time * 0.4 + node.phase * 1.7) * 7;
            node.flash *= Math.exp(-step * 2.4);
        }

        const limit = Math.max(5, Math.round(network.nodes.length / 9));
        nextSignal -= step;
        if (nextSignal <= 0 && signals.length < limit) {
            const route = findRoute(network.nodes, phone);
            if (route) {
                signals.push({ route, leg: 0, travelled: 0 });
                route[0].flash = 1;
            }
            nextSignal = 0.12 + Math.random() * 0.35;
        }

        signals = signals.filter((signal) => {
            signal.travelled += SPEED * step;
            const length = distance(signal.route[signal.leg], signal.route[signal.leg + 1]);
            if (signal.travelled < length) return true;
            signal.travelled -= length;
            signal.leg++;
            signal.route[signal.leg].flash = 1;
            if (signal.leg < signal.route.length - 1) return true;
            glow = Math.min(1, glow + 0.35);
            if (time - lastWave > WAVE_GAP) {
                waves.push(time);
                lastWave = time;
            }
            return false;
        });
        waves = waves.filter((start) => time - start < WAVE_TIME);
    }

    // 0 on top of the text, 1 once clear of it, so signals never cross the words.
    function clearOfText({ x, y }) {
        let clear = 1;
        for (const { left, top, right, bottom } of textBoxes) {
            const away = Math.hypot(Math.max(left - x, 0, x - right), Math.max(top - y, 0, y - bottom));
            clear = Math.min(clear, away / TEXT_FADE);
        }
        return clear;
    }

    function drawSignal({ route, leg, travelled }) {
        const from = route[leg], to = route[leg + 1];
        const length = distance(from, to);
        const at = (d) => ({ x: from.x + (to.x - from.x) * d / length, y: from.y + (to.y - from.y) * d / length });
        const head = at(Math.min(travelled, length));
        const tail = at(Math.max(0, travelled - TRAIL));
        ctx.globalAlpha = clearOfText(head);
        const fade = ctx.createLinearGradient(tail.x, tail.y, head.x, head.y);
        fade.addColorStop(0, `rgb(${SIGNAL_COLOR} / 0)`);
        fade.addColorStop(1, `rgb(${SIGNAL_COLOR} / 1)`);
        ctx.strokeStyle = fade;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(tail.x, tail.y);
        ctx.lineTo(head.x, head.y);
        ctx.stroke();
        // A white core in a blue ring shows up on both the pale and the deep sky.
        ctx.fillStyle = `rgb(${SIGNAL_COLOR})`;
        ctx.beginPath();
        ctx.arc(head.x, head.y, 5.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.arc(head.x, head.y, 3, 0, Math.PI * 2);
        ctx.fill();
    }

    function draw() {
        ctx.clearRect(0, 0, width, height);
        ctx.lineCap = 'round';

        const radius = phone.height * 0.95;
        const halo = ctx.createRadialGradient(phone.x, phone.y, phone.width * 0.3, phone.x, phone.y, radius);
        halo.addColorStop(0, `rgb(255 255 255 / ${0.35 + glow * 0.4})`);
        halo.addColorStop(1, 'rgb(255 255 255 / 0)');
        ctx.fillStyle = halo;
        ctx.fillRect(phone.x - radius, phone.y - radius, radius * 2, radius * 2);

        // Waves are outlines of the phone that grow and fade.
        for (const start of waves) {
            const t = (time - start) / WAVE_TIME;
            const grow = 90 * (1 - (1 - t) ** 2);
            ctx.strokeStyle = `rgb(255 255 255 / ${0.7 * (1 - t) ** 1.5})`;
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.roundRect(phone.x - phone.width / 2 - grow, phone.y - phone.height / 2 - grow, phone.width + grow * 2, phone.height + grow * 2 + 100, 58 + grow);
            ctx.stroke();
        }

        ctx.lineWidth = 1;
        for (const [a, b] of network.edges) {
            const flash = Math.min(a.flash, b.flash);
            ctx.strokeStyle = `rgb(255 255 255 / ${Math.min(a.strength, b.strength) * 0.55 + flash * 0.3})`;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
        }
        for (const node of network.nodes) {
            if (node.flash > 0.02) {
                ctx.fillStyle = `rgb(255 255 255 / ${node.flash * 0.35})`;
                ctx.beginPath();
                ctx.arc(node.x, node.y, node.size + 9 * node.flash, 0, Math.PI * 2);
                ctx.fill();
            }
            ctx.fillStyle = `rgb(255 255 255 / ${Math.min(1, node.strength + 0.15 + node.flash)})`;
            ctx.beginPath();
            ctx.arc(node.x, node.y, node.size + node.flash * 1.5, 0, Math.PI * 2);
            ctx.fill();
        }
        signals.forEach(drawSignal);
        ctx.globalAlpha = 1;
    }

    function tick(now) {
        update(Math.min(MAX_STEP, (now - (last ?? now)) / 1000));
        last = now;
        draw();
        frame = requestAnimationFrame(tick);
    }

    // Runs only while the hero is on screen, and never for people who ask for less motion.
    function toggle() {
        cancelAnimationFrame(frame);
        last = undefined;
        if (visible && !still.matches) frame = requestAnimationFrame(tick);
    }

    new ResizeObserver(measure).observe(hero);
    new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
        toggle();
    }).observe(hero);
    still.addEventListener('change', toggle);
    measure();
}
