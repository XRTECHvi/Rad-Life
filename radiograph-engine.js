"use strict";
/* RAD LIFE synthetic educational radiograph engine. No clinical calibration.
 * Coordinate unit: metres. Geometry and attenuation are renderer-independent.
 * Each pixel integrates finite source-to-detector ray intersections with
 * transformed ellipsoids. The legacy anatomy is intentionally retained.
 */
var RadLifeProjection;
(function (RadLifeProjection) {
    const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
    const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
    const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
    const scale = (a, b) => [a[0] * b, a[1] * b, a[2] * b];
    const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
    const radians = (d) => d * Math.PI / 180;
    // Rows of inverse axis transform, including nonorthogonal axes (body habitus).
    function inverse(a) {
        const b = cross(a[1], a[2]), c = cross(a[2], a[0]), d = cross(a[0], a[1]);
        const det = dot(a[0], b);
        if (!Number.isFinite(det) || Math.abs(det) < 1e-15)
            return null;
        return [scale(b, 1 / det), scale(c, 1 / det), scale(d, 1 / det)];
    }
    function chord(qx, qy, qz, dx, dy, dz, limit) {
        const a = dx * dx + dy * dy + dz * dz, b = qx * dx + qy * dy + qz * dz, c = qx * qx + qy * qy + qz * qz - 1;
        const disc = b * b - a * c;
        if (a <= 0 || disc <= 0)
            return 0;
        const root = Math.sqrt(disc), near = (-b - root) / a, far = (-b + root) / a;
        return Math.max(0, Math.min(limit, far) - Math.max(0, near));
    }
    /** Exact segment length through one transformed ellipsoid, in metres. */
    function pathLength(atom, source, detector) {
        const inv = inverse(atom.a);
        if (!inv)
            return 0;
        const delta = sub(detector, source), limit = Math.hypot(...delta);
        if (!limit)
            return 0;
        const ray = scale(delta, 1 / limit), q = sub(source, atom.p);
        return chord(dot(inv[0], q), dot(inv[1], q), dot(inv[2], q), dot(inv[0], ray), dot(inv[1], ray), dot(inv[2], ray), limit);
    }
    RadLifeProjection.pathLength = pathLength;
    function render(g, s, atoms, width, height) {
        if (!Number.isInteger(width) || !Number.isInteger(height) || width < 1 || height < 1 || width * height > 1048576)
            throw Error('Film dimensions outside preview limits');
        const W = width, H = height, N = W * H, sx = g.hand ? .29 : .43, sy = g.hand ? .36 : .46;
        const attenuation = new Float32Array(N), field = new Uint8Array(N), pixels = new Uint8ClampedArray(N * 4);
        const rx = new Float64Array(N), ry = new Float64Array(N), rz = new Float64Array(N), range = new Float64Array(N);
        const plane = dot(sub(g.D, g.src), g.n), ax = Math.tan(radians(s.lateral)), ay = Math.tan(radians(s.angle));
        const fw = s.fw * .005 / g.dist, fh = s.fh * .005 / g.dist;
        for (let y = 0; y < H; y++)
            for (let x = 0; x < W; x++) {
                const i = y * W + x, u = ((x + .5) / W - .5) * sx, v = (.5 - (y + .5) / H) * sy;
                const dx = g.D[0] + g.u[0] * u + g.v[0] * v - g.src[0], dy = g.D[1] + g.u[1] * u + g.v[1] * v - g.src[1], dz = g.D[2] + g.u[2] * u + g.v[2] * v - g.src[2];
                const n = Math.hypot(dx, dy, dz);
                if (!n)
                    continue;
                const axial = dx * g.n[0] + dy * g.n[1] + dz * g.n[2];
                if (axial <= 0 || Math.abs((dx * g.bu[0] + dy * g.bu[1] + dz * g.bu[2]) / axial - ax) > fw || Math.abs((dx * g.bv[0] + dy * g.bv[1] + dz * g.bv[2]) / axial - ay) > fh)
                    continue;
                field[i] = 1;
                rx[i] = dx / n;
                ry[i] = dy / n;
                rz[i] = dz / n;
                range[i] = n;
            }
        for (const atom of atoms) {
            const inv = inverse(atom.a);
            if (!inv || !Number.isFinite(atom.k))
                continue;
            const q = sub(g.src, atom.p), qx = dot(inv[0], q), qy = dot(inv[1], q), qz = dot(inv[2], q);
            // Conservative perspective bounds of the enclosing parallelepiped. If
            // it touches the source plane, fall back to full film (no false clipping).
            let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity, full = false;
            for (const i of [-1, 1])
                for (const j of [-1, 1])
                    for (const k of [-1, 1]) {
                        const p = [-q[0] + i * atom.a[0][0] + j * atom.a[1][0] + k * atom.a[2][0], -q[1] + i * atom.a[0][1] + j * atom.a[1][1] + k * atom.a[2][1], -q[2] + i * atom.a[0][2] + j * atom.a[1][2] + k * atom.a[2][2]];
                        const den = dot(p, g.n);
                        if (den <= 1e-6) {
                            full = true;
                            continue;
                        }
                        const t = plane / den, hit = sub(scale(p, t), sub(g.D, g.src));
                        const x = W * (.5 + dot(hit, g.u) / sx) - .5, y = H * (.5 - dot(hit, g.v) / sy) - .5;
                        x0 = Math.min(x0, x);
                        x1 = Math.max(x1, x);
                        y0 = Math.min(y0, y);
                        y1 = Math.max(y1, y);
                    }
            if (full) {
                x0 = 0;
                y0 = 0;
                x1 = W - 1;
                y1 = H - 1;
            }
            const left = Math.max(0, Math.floor(x0)), right = Math.min(W - 1, Math.ceil(x1)), top = Math.max(0, Math.floor(y0)), bottom = Math.min(H - 1, Math.ceil(y1));
            // Existing anatomy uses signed relative contrast weights, not measured mu.
            // Normalize against the equivalent radius to keep legacy visual balance.
            const r = Math.cbrt(Math.abs(dot(atom.a[0], cross(atom.a[1], atom.a[2]))));
            const weight = atom.k / (2 * r);
            for (let y = top; y <= bottom; y++)
                for (let x = left; x <= right; x++) {
                    const i = y * W + x;
                    if (!field[i])
                        continue;
                    const X = rx[i], Y = ry[i], Z = rz[i];
                    const a = inv[0], b = inv[1], c = inv[2];
                    attenuation[i] += weight * chord(qx, qy, qz, a[0] * X + a[1] * Y + a[2] * Z, b[0] * X + b[1] * Y + b[2] * Z, c[0] * X + c[1] * Y + c[2] * Z, range[i]);
                }
        }
        const contrast = clamp(1.2 - (s.kv - (g.hand ? 55 : 115)) * .008, .6, 1.65);
        let seed = 23478;
        const rng = () => { seed = (Math.imul(1664525, seed) + 1013904223) >>> 0; return seed / 4294967296; };
        const blur = clamp(Math.round(s.motion), 0, 8);
        for (let y = 0; y < H; y++)
            for (let x = 0; x < W; x++) {
                const i = y * W + x, j = i * 4;
                let value = 0;
                if (field[i]) {
                    let t = attenuation[i];
                    if (blur) {
                        let sum = 0;
                        for (let k = 0; k <= blur; k++)
                            sum += attenuation[y * W + Math.max(0, x - k)];
                        t = sum / (blur + 1);
                    }
                    const relativeExposure = Math.max(.05, s.mas) * (g.dist / Math.max(.01, range[i])) ** 2;
                    const noise = clamp(7 / Math.sqrt(relativeExposure), 1, 18);
                    value = clamp(18 + 222 * (1 - Math.exp(-Math.max(0, t) * contrast * .76)) + (rng() - .5) * noise * 2, 0, 255);
                }
                pixels[j] = pixels[j + 1] = pixels[j + 2] = value;
                pixels[j + 3] = 255;
            }
        return { pixels, width, height, attenuation, field };
    }
    RadLifeProjection.render = render;
})(RadLifeProjection || (RadLifeProjection = {}));
