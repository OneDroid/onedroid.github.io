// The drawing pad on the home page: turns strokes into a 28x28 image and reads it.

import { parseModel, quantize, predict, PRECISIONS } from './digit-model.js';

// Example digits as SVG paths on a 100x100 grid.
const EXAMPLES = [
    'M68 18H38L34 48C46 40 70 44 69 63C68 84 42 88 30 76',
    'M33 28C38 14 66 14 65 34C64 50 46 62 32 82H70',
    'M34 24C46 12 68 18 65 34C63 46 50 47 46 48C58 47 71 54 69 68C66 86 40 88 31 75',
    'M31 20H69C60 38 50 60 45 84',
    'M64 20C46 26 34 46 34 64C34 88 66 88 67 67C67 50 42 48 35 66',
    'M50 16C28 18 28 80 50 84C72 82 72 18 50 16'
];

const GRID = 28;
const OVERSAMPLE = 4;
const DRAW_TIME = 1800; // Milliseconds to draw an example.
const OPENING_PAUSE = 500; // Milliseconds of empty pad before the first drawing.
const MAX_STEP = 50; // Slow frames advance this much at most, so the drawing never jumps.

function pathToStroke(d) {
    const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    path.setAttribute('d', d);
    const length = path.getTotalLength();
    return Array.from({ length: 241 }, (_, i) => {
        const p = path.getPointAtLength((length * i) / 240);
        return { x: p.x / 100, y: p.y / 100 };
    });
}

function tracePath(ctx, strokes, map) {
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    for (const stroke of strokes) {
        stroke.forEach((p, i) => {
            const { x, y } = map(p);
            if (i === 0) ctx.moveTo(x, y);
            ctx.lineTo(x, y);
        });
    }
    ctx.stroke();
}

// The model was trained on digits scaled to 20x20 and centered by weight in a
// 28x28 image, so drawings get the same treatment.
function strokesToPixels(strokes, scratch) {
    const points = strokes.flat();
    const xs = points.map((p) => p.x), ys = points.map((p) => p.y);
    const left = Math.min(...xs), top = Math.min(...ys);
    const width = Math.max(...xs) - left, height = Math.max(...ys) - top;
    const scale = 18 / Math.max(width, height, 0.12);

    const ctx = scratch.getContext('2d', { willReadFrequently: true });
    const side = GRID * OVERSAMPLE;
    const draw = (dx, dy) => {
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.clearRect(0, 0, side, side);
        ctx.setTransform(OVERSAMPLE, 0, 0, OVERSAMPLE, 0, 0);
        ctx.lineWidth = 2.3;
        tracePath(ctx, strokes, (p) => ({
            x: (p.x - left - width / 2) * scale + GRID / 2 + dx,
            y: (p.y - top - height / 2) * scale + GRID / 2 + dy
        }));
        const { data } = ctx.getImageData(0, 0, side, side);
        const pixels = new Float32Array(GRID * GRID);
        for (let y = 0; y < side; y++) {
            for (let x = 0; x < side; x++) {
                const cell = Math.floor(y / OVERSAMPLE) * GRID + Math.floor(x / OVERSAMPLE);
                pixels[cell] += data[(y * side + x) * 4 + 3] / 255 / OVERSAMPLE ** 2;
            }
        }
        return pixels;
    };

    const first = draw(0, 0);
    let mass = 0, mx = 0, my = 0;
    first.forEach((v, i) => {
        mass += v;
        mx += v * (i % GRID + 0.5);
        my += v * (Math.floor(i / GRID) + 0.5);
    });
    return draw(GRID / 2 - mx / mass, GRID / 2 - my / mass);
}

export async function startDemo(el, modelUrl) {
    const canvas = el.querySelector('.ring canvas');
    const answer = el.querySelector('.ring-answer');
    const result = el.querySelector('.demo-result');
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const scratch = document.createElement('canvas');
    scratch.width = scratch.height = GRID * OVERSAMPLE;

    const versions = {};
    try {
        const response = await fetch(modelUrl);
        if (!response.ok) throw new Error(`Model returned ${response.status}`);
        const model = parseModel(await response.arrayBuffer());
        for (const bits of PRECISIONS) versions[bits] = quantize(model, bits);
    } catch (error) {
        console.error(error);
        result.textContent = "The AI didn't load. Reload the page to try again.";
        el.classList.add('demo-failed');
        return;
    }

    let bits = 8;
    let strokes = [];
    let active = null;
    let isExample = false;
    let exampleIndex = 0;
    let animation = 0;
    let shown = ''; // The digit in the ring.
    let opening = null; // Waits for the pad to be on screen, then draws the first example.

    function paint() {
        const side = canvas.clientWidth;
        const ratio = window.devicePixelRatio || 1;
        const pixels = Math.round(side * ratio);
        if (canvas.width !== pixels) canvas.width = canvas.height = pixels;
        const ctx = canvas.getContext('2d');
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.clearRect(0, 0, pixels, pixels);
        ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
        ctx.strokeStyle = getComputedStyle(canvas).color;
        ctx.lineWidth = side * 0.055;
        tracePath(ctx, strokes, (p) => ({ x: p.x * side, y: p.y * side }));
    }

    // The digit grows into place, and shrinks away when the pad is cleared.
    function showAnswer(text) {
        if (text === shown) return;
        shown = text;
        answer.getAnimations().forEach((a) => a.cancel());
        if (reducedMotion.matches) {
            answer.textContent = text;
        } else if (text) {
            answer.textContent = text;
            answer.animate(
                [{ opacity: 0, scale: 0.3, filter: 'blur(8px)' }, { opacity: 1, scale: 1, filter: 'blur(0)' }],
                { duration: 550, easing: 'cubic-bezier(0.34, 1.5, 0.64, 1)' }
            );
        } else {
            const leaving = answer.animate([{ opacity: 1, scale: 1 }, { opacity: 0, scale: 0.6 }], { duration: 200, easing: 'ease-in', fill: 'forwards' });
            leaving.onfinish = () => {
                answer.textContent = '';
                leaving.cancel();
            };
        }
    }

    function read() {
        if (!strokes.length) {
            showAnswer('');
            result.textContent = 'Anything from 0 to 9';
            return;
        }
        const { digit, probabilities } = predict(versions[bits], strokesToPixels(strokes, scratch));
        const sure = Math.min(99, Math.round(probabilities[digit] * 100));
        showAnswer(String(digit));
        const reading = sure >= 60 ? `It's a ${digit}! ${sure}% sure.` : `Hmm, maybe a ${digit}? ${sure}% sure.`;
        result.textContent = isExample ? `${reading} Your turn.` : reading;
    }

    function stopAnimation() {
        opening?.disconnect();
        cancelAnimationFrame(animation);
        animation = 0;
    }

    function nextExample() {
        stopAnimation();
        // Examples sit slightly right of center, clear of the answer.
        const stroke = pathToStroke(EXAMPLES[exampleIndex]).map((p) => ({ x: p.x * 0.8 + 0.17, y: p.y * 0.8 + 0.1 }));
        exampleIndex = (exampleIndex + 1) % EXAMPLES.length;
        isExample = true;
        return stroke;
    }

    function showExample() {
        strokes = [nextExample()];
        paint();
        read();
    }

    // Draws the next example the way a finger would, then reads it.
    function drawExample(pause = 0) {
        const stroke = nextExample();
        strokes = [];
        paint();
        showAnswer('');
        result.textContent = 'Drawing one for you';
        let elapsed = -pause;
        let last;
        const step = (now) => {
            elapsed += Math.min(MAX_STEP, now - (last ?? now));
            last = now;
            const t = Math.min(1, Math.max(0, elapsed / DRAW_TIME));
            const eased = t * t * (3 - 2 * t);
            strokes = [stroke.slice(0, 1 + Math.round(eased * (stroke.length - 1)))];
            paint();
            if (t < 1) {
                animation = requestAnimationFrame(step);
            } else {
                animation = 0;
                read();
            }
        };
        animation = requestAnimationFrame(step);
    }

    const toPoint = (e) => {
        const box = canvas.getBoundingClientRect();
        return { x: (e.clientX - box.left) / box.width, y: (e.clientY - box.top) / box.height };
    };

    canvas.addEventListener('pointerdown', (e) => {
        if (e.button !== 0 || active) return;
        stopAnimation();
        if (isExample) {
            strokes = [];
            showAnswer('');
        }
        isExample = false;
        active = { id: e.pointerId, stroke: [toPoint(e)] };
        strokes.push(active.stroke);
        canvas.setPointerCapture(e.pointerId);
        paint();
    });
    canvas.addEventListener('pointermove', (e) => {
        if (!active || e.pointerId !== active.id) return;
        const events = e.getCoalescedEvents?.() ?? [];
        for (const event of events.length ? events : [e]) active.stroke.push(toPoint(event));
        paint();
    });
    const finish = (e) => {
        if (!active || e.pointerId !== active.id) return;
        active = null;
        read();
    };
    canvas.addEventListener('pointerup', finish);
    canvas.addEventListener('pointercancel', finish);

    el.querySelector('[data-action="clear"]').addEventListener('click', () => {
        stopAnimation();
        strokes = [];
        isExample = false;
        paint();
        read();
    });
    el.querySelector('[data-action="example"]').addEventListener('click', () => drawExample());
    el.querySelectorAll('[name="precision"]').forEach((input) => {
        input.addEventListener('change', () => {
            bits = Number(input.value);
            if (!animation) read(); // A drawing in progress is read when it's done.
        });
    });

    new ResizeObserver(paint).observe(canvas);

    if (reducedMotion.matches) {
        showExample();
    } else {
        read();
        opening = new IntersectionObserver(([entry]) => {
            if (entry.isIntersecting) drawExample(OPENING_PAUSE);
        }, { threshold: 0.6 });
        opening.observe(canvas);
    }
}
