// A 784-64-10 neural network that reads handwritten digits, in plain JavaScript.
// Weights are stored as 8-bit integers in assets/model/digits.bin and can be
// rounded further to 4 or 2 bits to show what compression costs.

const INPUT = 784;
const HIDDEN = 64;
const OUTPUT = 10;

export const PRECISIONS = [8, 4, 2];

// File layout: scale1, bias1, scale2, bias2 (float32), then weights1, weights2 (int8).
export function parseModel(buffer) {
    let offset = 0;
    const floats = (n) => {
        const out = new Float32Array(buffer, offset, n);
        offset += n * 4;
        return out;
    };
    const scale1 = floats(HIDDEN), bias1 = floats(HIDDEN);
    const scale2 = floats(OUTPUT), bias2 = floats(OUTPUT);
    const weights1 = new Int8Array(buffer, offset, HIDDEN * INPUT);
    const weights2 = new Int8Array(buffer, offset + weights1.length, OUTPUT * HIDDEN);
    return [
        { rows: HIDDEN, cols: INPUT, scale: scale1, bias: bias1, weights: weights1 },
        { rows: OUTPUT, cols: HIDDEN, scale: scale2, bias: bias2, weights: weights2 }
    ];
}

// Round every weight to `bits`, choosing the step for each row that loses the least.
function quantizeLayer(layer, bits) {
    if (bits === 8) return layer;
    const { rows, cols } = layer;
    const top = 2 ** (bits - 1) - 1;
    const weights = new Int8Array(layer.weights.length);
    const scale = new Float32Array(rows);
    for (let r = 0; r < rows; r++) {
        const row = layer.weights.subarray(r * cols, (r + 1) * cols);
        let bestStep = 1, bestError = Infinity;
        for (let i = 1; i <= 40; i++) {
            const step = (127 * i) / 40 / top;
            let error = 0;
            for (let c = 0; c < cols; c++) {
                const q = Math.max(-top, Math.min(top, Math.round(row[c] / step)));
                error += (row[c] - q * step) ** 2;
            }
            if (error < bestError) { bestError = error; bestStep = step; }
        }
        for (let c = 0; c < cols; c++) {
            weights[r * cols + c] = Math.max(-top, Math.min(top, Math.round(row[c] / bestStep)));
        }
        scale[r] = layer.scale[r] * bestStep;
    }
    return { rows, cols, scale, bias: layer.bias, weights };
}

export function quantize(model, bits) {
    return model.map((layer) => quantizeLayer(layer, bits));
}

// Bytes needed to store the model at this precision, including scales and biases.
export function sizeInBytes(model, bits) {
    return model.reduce((sum, l) => sum + (l.weights.length * bits) / 8 + l.rows * 8, 0);
}

function runLayer({ rows, cols, scale, bias, weights }, input) {
    const out = new Float32Array(rows);
    for (let r = 0, i = 0; r < rows; r++) {
        let sum = 0;
        for (let c = 0; c < cols; c++, i++) sum += weights[i] * input[c];
        out[r] = sum * scale[r] + bias[r];
    }
    return out;
}

// `pixels` is a 28x28 Float32Array, 0 for paper and 1 for ink.
export function predict(model, pixels) {
    const hidden = runLayer(model[0], pixels).map((v) => Math.max(0, v));
    const scores = runLayer(model[1], hidden);
    const max = Math.max(...scores);
    const exp = Array.from(scores, (v) => Math.exp(v - max));
    const total = exp.reduce((a, b) => a + b, 0);
    const probabilities = exp.map((v) => v / total);
    const digit = probabilities.indexOf(Math.max(...probabilities));
    return { digit, probabilities };
}
