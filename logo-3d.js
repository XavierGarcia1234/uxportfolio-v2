/**
 * Footer 3D Interactive Brand Mark (logo-3d.js)
 * Zero-dependency WebGL2 3D interactive logo sculpted directly from assets/xlogo.svg.
 *
 * Features:
 *   - Exact cubic Bezier flattening -> 256x256 Euclidean Signed Distance + 2-pass Gaussian dome
 *   - Bicubic B-spline SDF filtering in GLSL -> C2 continuous normals & smooth 3D rounded bevels
 *   - Uniform solid brand lime (#BFF549 dark / #4B8C00 light) with studio softbox clearcoat gloss
 *   - Drag to tilt, flick for 360-degree spin inertia, click/tap wing to poke, magnetic hover tilt
 *   - Pauses WebGL rendering automatically whenever scrolled off-screen
 */
(() => {
    'use strict';

    const XLOGO_VIEWBOX = { width: 288, height: 273.6 };
    const XLOGO_PATH =
        'M278.195 181.515 C277.898 180.327 277.007 177.257 273.838 173.592 C273.838 173.592 271.659 171.116 268.49 168.839 ' +
        'C260.963 163.491 245.81 159.925 232.935 156.558 C215.406 151.903 211.048 149.724 192.825 145.664 ' +
        'C190.448 145.169 188.468 144.673 186.586 144.376 L186.784 144.376 C185.893 144.178 185.1 144.079 184.407 143.881 ' +
        'C179.455 142.891 176.286 141.702 174.602 140.91 C174.008 140.613 173.315 140.316 172.622 139.821 ' +
        'C170.542 138.137 170.641 135.859 172.622 134.176 C173.216 133.581 173.909 133.284 174.503 132.987 ' +
        'C176.385 132.096 180.149 130.511 186.784 129.224 L186.784 129.224 C188.666 128.828 190.746 128.431 193.023 127.936 ' +
        'C211.246 123.876 215.505 121.697 233.133 117.042 C246.008 113.576 261.161 110.109 268.688 104.761 ' +
        'C271.857 102.484 274.036 100.008 274.036 100.008 C277.205 96.442 277.997 93.273 278.393 92.085 ' +
        'C279.978 86.341 280.77 83.468 288 11.568 C288.198 9.488 288.792 4.041 283.642 2.258 ' +
        'C279.384 0.772 273.243 2.258 270.47 2.951 C256.209 6.517 197.975 20.778 182.327 29.988 ' +
        'C179.158 31.87 176.979 33.851 176.979 33.851 C176.385 34.346 173.711 36.921 172.028 40.585 ' +
        'C164.699 57.323 165.392 79.903 165.392 79.903 C165.689 89.213 163.015 98.522 163.906 107.931 ' +
        'C163.906 108.723 163.807 111.199 161.926 114.071 C159.846 117.438 156.479 119.32 152.319 119.815 L152.319 119.815 ' +
        'C150.041 120.211 146.971 120.409 141.722 120.31 C139.246 120.31 137.365 120.31 135.78 120.211 L135.78 120.211 ' +
        'C131.62 119.716 128.352 117.834 126.173 114.467 C124.391 111.595 124.193 109.119 124.193 108.327 ' +
        'C125.084 99.017 122.41 89.708 122.707 80.299 C122.707 80.299 123.499 57.719 116.072 40.982 ' +
        'C114.487 37.317 111.714 34.742 111.12 34.247 C111.12 34.247 108.941 32.266 105.772 30.385 ' +
        'C90.223 21.174 31.989 6.913 17.728 3.347 C14.955 2.654 8.715 1.07 4.556 2.654 ' +
        'C-0.693 4.437 0 9.884 0.099 11.964 C7.329 83.964 8.121 86.836 9.706 92.481 ' +
        'C10.003 93.669 10.894 96.739 14.063 100.404 C14.063 100.404 16.242 102.88 19.411 105.158 ' +
        'C26.938 110.506 42.091 114.071 54.966 117.438 C72.495 122.093 76.853 124.272 95.076 128.332 ' +
        'C96.165 128.53 97.056 128.828 98.047 129.026 C98.839 129.224 99.631 129.323 100.424 129.521 ' +
        'C105.177 130.61 108.149 131.799 109.931 132.591 C110.525 132.888 111.219 133.185 111.813 133.779 ' +
        'C113.794 135.463 113.695 137.939 111.813 139.623 C111.219 140.217 110.525 140.613 109.931 140.91 ' +
        'C108.05 141.9 104.484 143.485 98.146 144.772 C97.155 144.971 96.165 145.169 95.076 145.466 ' +
        'C76.853 149.526 72.594 151.705 54.966 156.36 C42.091 159.826 26.938 163.292 19.411 168.64 ' +
        'C16.242 170.918 14.063 173.394 14.063 173.394 C10.894 176.96 10.102 180.129 9.706 181.317 ' +
        'C8.121 187.061 7.329 189.933 0.099 261.834 C-0.099 263.914 -0.693 269.361 4.457 271.144 ' +
        'C8.715 272.629 14.856 271.144 17.629 270.451 C31.89 266.885 90.124 252.624 105.772 243.413 ' +
        'C108.941 241.532 111.12 239.551 111.12 239.551 C111.714 239.056 114.388 236.481 116.072 232.817 ' +
        'C123.4 216.079 122.707 193.499 122.707 193.499 C122.41 184.189 125.084 174.88 124.193 165.471 ' +
        'C124.193 164.679 124.292 162.203 126.173 159.331 C128.253 156.063 131.422 154.181 135.384 153.686 ' +
        'C137.265 153.587 139.543 153.488 142.713 153.488 C147.367 153.488 150.14 153.587 152.319 153.983 L152.319 153.983 ' +
        'C156.479 154.478 159.747 156.36 161.926 159.727 C163.708 162.599 163.906 165.075 163.906 165.867 ' +
        'C163.906 174.583 165.194 185.081 165.392 193.895 C165.392 193.895 164.6 216.475 172.028 233.213 ' +
        'C173.612 236.877 176.385 239.452 176.979 239.947 C176.979 239.947 179.158 241.928 182.327 243.81 ' +
        'C197.975 253.119 256.209 267.281 270.47 270.847 C273.243 271.54 279.483 273.125 283.642 271.54 ' +
        'C288.792 269.658 288.198 264.31 288 262.231 C280.77 190.231 279.978 187.358 278.393 181.713 Z';

    const SDF_SIZE = 256;
    const SDF_EXTENT = 1.36;
    const TAU = Math.PI * 2;

    let cachedSdfData = null;

    function sampleLogoPolygon(pathStr, vbWidth, vbHeight) {
        const tokens = pathStr.match(/[MLCZmlcz]|[-+]?(?:\d+\.?\d*|\.\d+)(?:[eE][-+]?\d+)?/g) || [];
        const cx = vbWidth * 0.5;
        const cy = vbHeight * 0.5;
        const scale = 1.0 / Math.max(cx, cy);

        const pts = [];
        let i = 0;
        let cmd = '';
        let curX = 0, curY = 0;
        let startX = 0, startY = 0;

        const pushPt = (x, y) => {
            const nx = (x - cx) * scale;
            const ny = -(y - cy) * scale;
            if (pts.length > 0) {
                const prev = pts[pts.length - 1];
                const dx = nx - prev[0], dy = ny - prev[1];
                if (dx * dx + dy * dy < 1e-9) return;
            }
            pts.push([nx, ny]);
        };

        while (i < tokens.length) {
            const t = tokens[i];
            if (/^[MLCZmlcz]$/.test(t)) {
                cmd = t;
                i++;
                if (cmd === 'Z' || cmd === 'z') {
                    pushPt(startX, startY);
                    curX = startX;
                    curY = startY;
                }
                continue;
            }

            if (cmd === 'M') {
                curX = parseFloat(tokens[i++]);
                curY = parseFloat(tokens[i++]);
                startX = curX;
                startY = curY;
                pushPt(curX, curY);
                cmd = 'L';
            } else if (cmd === 'L') {
                curX = parseFloat(tokens[i++]);
                curY = parseFloat(tokens[i++]);
                pushPt(curX, curY);
            } else if (cmd === 'C') {
                const x1 = parseFloat(tokens[i++]), y1 = parseFloat(tokens[i++]);
                const x2 = parseFloat(tokens[i++]), y2 = parseFloat(tokens[i++]);
                const x3 = parseFloat(tokens[i++]), y3 = parseFloat(tokens[i++]);

                const approxLen =
                    Math.hypot(x1 - curX, y1 - curY) +
                    Math.hypot(x2 - x1, y2 - y1) +
                    Math.hypot(x3 - x2, y3 - y2);
                const steps = Math.max(4, Math.min(18, Math.ceil(approxLen / 7.5)));

                for (let s = 1; s <= steps; s++) {
                    const u = s / steps;
                    const inv = 1 - u;
                    pushPt(
                        inv * inv * inv * curX + 3 * inv * inv * u * x1 + 3 * inv * u * u * x2 + u * u * u * x3,
                        inv * inv * inv * curY + 3 * inv * inv * u * y1 + 3 * inv * u * u * y2 + u * u * u * y3
                    );
                }
                curX = x3;
                curY = y3;
            } else {
                i++;
            }
        }

        if (pts.length > 2) {
            const first = pts[0], last = pts[pts.length - 1];
            if (Math.hypot(first[0] - last[0], first[1] - last[1]) > 1e-5) {
                pts.push([first[0], first[1]]);
            }
        }
        return pts;
    }

    function buildLogoSdfTextureData() {
        if (cachedSdfData) return cachedSdfData;

        const pts = sampleLogoPolygon(XLOGO_PATH, XLOGO_VIEWBOX.width, XLOGO_VIEWBOX.height);
        const segCount = pts.length - 1;

        const ax = new Float32Array(segCount);
        const ay = new Float32Array(segCount);
        const abx = new Float32Array(segCount);
        const aby = new Float32Array(segCount);
        const invLenSq = new Float32Array(segCount);

        for (let s = 0; s < segCount; s++) {
            const x0 = pts[s][0], y0 = pts[s][1];
            const x1 = pts[s + 1][0], y1 = pts[s + 1][1];
            ax[s] = x0;
            ay[s] = y0;
            const dx = x1 - x0, dy = y1 - y0;
            abx[s] = dx;
            aby[s] = dy;
            const lsq = dx * dx + dy * dy;
            invLenSq[s] = lsq > 1e-12 ? 1.0 / lsq : 0.0;
        }

        const CHUNK = 12;
        const numGroups = Math.ceil(segCount / CHUNK);
        const gMinX = new Float32Array(numGroups);
        const gMinY = new Float32Array(numGroups);
        const gMaxX = new Float32Array(numGroups);
        const gMaxY = new Float32Array(numGroups);
        const gStart = new Int32Array(numGroups);
        const gEnd = new Int32Array(numGroups);

        for (let g = 0; g < numGroups; g++) {
            const s0 = g * CHUNK;
            const s1 = Math.min(segCount, s0 + CHUNK);
            gStart[g] = s0;
            gEnd[g] = s1;
            let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
            for (let s = s0; s < s1; s++) {
                const x0 = ax[s], y0 = ay[s];
                const x1 = x0 + abx[s], y1 = y0 + aby[s];
                if (x0 < minX) minX = x0;
                if (x1 < minX) minX = x1;
                if (y0 < minY) minY = y0;
                if (y1 < minY) minY = y1;
                if (x0 > maxX) maxX = x0;
                if (x1 > maxX) maxX = x1;
                if (y0 > maxY) maxY = y0;
                if (y1 > maxY) maxY = y1;
            }
            gMinX[g] = minX;
            gMinY[g] = minY;
            gMaxX[g] = maxX;
            gMaxY[g] = maxY;
        }

        const N = SDF_SIZE;
        const step = (2.0 * SDF_EXTENT) / N;
        const sdf = new Float32Array(N * N);
        const rawDome = new Float32Array(N * N);
        const crossings = [];

        for (let iy = 0; iy < N; iy++) {
            const py = -SDF_EXTENT + (iy + 0.5) * step;
            crossings.length = 0;
            for (let s = 0; s < segCount; s++) {
                const y0 = ay[s];
                const y1 = y0 + aby[s];
                if ((y0 <= py && y1 > py) || (y1 <= py && y0 > py)) {
                    const t = (py - y0) / (y1 - y0);
                    crossings.push(ax[s] + t * abx[s]);
                }
            }
            crossings.sort((a, b) => a - b);

            let prevDist = SDF_EXTENT * 3.0;
            let crossIdx = 0;
            let inside = false;

            for (let ix = 0; ix < N; ix++) {
                const px = -SDF_EXTENT + (ix + 0.5) * step;
                while (crossIdx < crossings.length && crossings[crossIdx] <= px) {
                    inside = !inside;
                    crossIdx++;
                }

                const bestBound = prevDist + step * 1.05;
                let bestSq = bestBound * bestBound;

                for (let g = 0; g < numGroups; g++) {
                    const dxBox = px < gMinX[g] ? gMinX[g] - px : (px > gMaxX[g] ? px - gMaxX[g] : 0.0);
                    const dyBox = py < gMinY[g] ? gMinY[g] - py : (py > gMaxY[g] ? py - gMaxY[g] : 0.0);
                    if (dxBox * dxBox + dyBox * dyBox >= bestSq) continue;

                    const s0 = gStart[g], s1 = gEnd[g];
                    for (let s = s0; s < s1; s++) {
                        const vx = px - ax[s];
                        const vy = py - ay[s];
                        let t = (vx * abx[s] + vy * aby[s]) * invLenSq[s];
                        if (t < 0.0) t = 0.0;
                        else if (t > 1.0) t = 1.0;
                        const dx = vx - abx[s] * t;
                        const dy = vy - aby[s] * t;
                        const dsq = dx * dx + dy * dy;
                        if (dsq < bestSq) bestSq = dsq;
                    }
                }

                const dist = Math.sqrt(bestSq);
                prevDist = dist;
                const signed = inside ? -dist : dist;
                const idx = iy * N + ix;
                sdf[idx] = signed;
                rawDome[idx] = signed < 0.0 ? 1.0 - Math.exp(signed * 5.2) : 0.0;
            }
        }

        // Two-pass separable Gaussian blur on rawDome for optical-lens smooth reflection normals
        const radius = 18;
        const sigma = 8.5;
        const kernel = new Float32Array(radius * 2 + 1);
        let kSum = 0;
        for (let k = -radius; k <= radius; k++) {
            const w = Math.exp(-(k * k) / (2 * sigma * sigma));
            kernel[k + radius] = w;
            kSum += w;
        }
        for (let k = 0; k < kernel.length; k++) kernel[k] /= kSum;

        const tmp = new Float32Array(N * N);
        const smoothDome = new Float32Array(N * N);
        let srcBuf = rawDome;

        for (let pass = 0; pass < 2; pass++) {
            for (let iy = 0; iy < N; iy++) {
                const row = iy * N;
                for (let ix = 0; ix < N; ix++) {
                    let acc = 0.0;
                    for (let k = -radius; k <= radius; k++) {
                        const sx = ix + k < 0 ? 0 : (ix + k >= N ? N - 1 : ix + k);
                        acc += srcBuf[row + sx] * kernel[k + radius];
                    }
                    tmp[row + ix] = acc;
                }
            }
            for (let iy = 0; iy < N; iy++) {
                for (let ix = 0; ix < N; ix++) {
                    let acc = 0.0;
                    for (let k = -radius; k <= radius; k++) {
                        const sy = iy + k < 0 ? 0 : (iy + k >= N ? N - 1 : iy + k);
                        acc += tmp[sy * N + ix] * kernel[k + radius];
                    }
                    smoothDome[iy * N + ix] = acc;
                }
            }
            srcBuf = smoothDome;
        }

        let maxDome = 1e-5;
        for (let i = 0; i < N * N; i++) {
            if (smoothDome[i] > maxDome) maxDome = smoothDome[i];
        }

        const out = new Float32Array(N * N * 4);
        const invMax = 1.0 / maxDome;
        for (let i = 0; i < N * N; i++) {
            const d = sdf[i];
            const edgeGate = d < 0.06 ? Math.min(1.0, Math.max(0.0, (0.06 - d) / 0.14)) : 0.0;
            const domeVal = smoothDome[i] * invMax * (edgeGate * edgeGate * (3.0 - 2.0 * edgeGate));
            out[i * 4 + 0] = d;
            out[i * 4 + 1] = domeVal;
            out[i * 4 + 2] = 0.0;
            out[i * 4 + 3] = 1.0;
        }

        cachedSdfData = out;
        return out;
    }

    const VERT_SRC = `#version 300 es
    precision highp float;
    out vec2 vUv;
    void main() {
        vec2 pos = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
        vUv = pos;
        gl_Position = vec4(pos * 2.0 - 1.0, 0.0, 1.0);
    }`;

    const FRAG_SRC = `#version 300 es
    precision highp float;

    in vec2 vUv;
    out vec4 fragColor;

    uniform sampler2D uSdfTex;
    uniform vec2 uResolution;
    uniform mat3 uRotInv;
    uniform mat3 uRot;
    uniform float uScale;
    uniform vec2 uBob;
    uniform vec2 uPointer;
    uniform float uThemeLight;

    const float SDF_EXTENT = 1.36;
    const float TEX_SIZE = 256.0;

    // 4-tap hardware-bilinear Cubic B-Spline filter (C2 continuous normals)
    vec2 sampleSdfBicubic(vec2 p) {
        vec2 uv = (p + SDF_EXTENT) / (2.0 * SDF_EXTENT);
        vec2 coord = uv * TEX_SIZE - 0.5;
        vec2 i = floor(coord);
        vec2 f = coord - i;

        vec2 f2 = f * f;
        vec2 f3 = f2 * f;
        vec2 invF = 1.0 - f;

        vec2 w0 = (1.0 / 6.0) * invF * invF * invF;
        vec2 w1 = (1.0 / 6.0) * (3.0 * f3 - 6.0 * f2 + 4.0);
        vec2 w2 = (1.0 / 6.0) * (-3.0 * f3 + 3.0 * f2 + 3.0 * f + 1.0);
        vec2 w3 = (1.0 / 6.0) * f3;

        vec2 g0 = w0 + w1;
        vec2 g1 = w2 + w3;
        vec2 h0 = w1 / max(g0, 1e-5);
        vec2 h1 = w3 / max(g1, 1e-5);

        vec2 s00 = texture(uSdfTex, (i - 0.5 + h0) / TEX_SIZE).rg;
        vec2 s10 = texture(uSdfTex, vec2(i.x + 1.5 + h1.x, i.y - 0.5 + h0.y) / TEX_SIZE).rg;
        vec2 s01 = texture(uSdfTex, vec2(i.x - 0.5 + h0.x, i.y + 1.5 + h1.y) / TEX_SIZE).rg;
        vec2 s11 = texture(uSdfTex, (i + 1.5 + h1) / TEX_SIZE).rg;

        return g0.y * (g0.x * s00 + g1.x * s10) + g1.y * (g0.x * s01 + g1.x * s11);
    }

    float mapLogo(vec3 p) {
        vec2 absXY = abs(p.xy);
        if (max(absXY.x, absXY.y) > 1.28) {
            vec3 q = abs(p) - vec3(1.02, 0.97, 0.16);
            return length(max(q, 0.0)) + min(max(q.x, max(q.y, q.z)), 0.0);
        }

        vec2 sd = sampleSdfBicubic(p.xy);
        const float bevelR = 0.086;
        float halfThick = 0.028 + 0.098 * pow(clamp(sd.y, 0.0, 1.0), 0.92);

        vec2 w = vec2(sd.x + bevelR, abs(p.z) - halfThick);
        return (min(max(w.x, w.y), 0.0) + length(max(w, 0.0)) - bevelR) * 0.84;
    }

    vec3 calcNormal(vec3 p) {
        const float h = 0.0032;
        const vec2 k = vec2(1.0, -1.0);
        return normalize(
            k.xyy * mapLogo(p + k.xyy * h) +
            k.yyx * mapLogo(p + k.yyx * h) +
            k.yxy * mapLogo(p + k.yxy * h) +
            k.xxx * mapLogo(p + k.xxx * h)
        );
    }

    vec3 srgbToLin(vec3 c) {
        return pow(max(c, vec3(0.0)), vec3(2.2));
    }

    float rectPanel(vec2 uv, vec2 lo, vec2 hi, float feather) {
        vec2 d = min(uv - lo, hi - uv);
        return smoothstep(0.0, feather, min(d.x, d.y));
    }

    // 3D box-projected studio softbox room environment
    vec2 sampleMirrorStudio(vec3 rIn, vec2 ptr) {
        vec3 r = normalize(rIn + vec3(ptr.x * 0.08, ptr.y * 0.08, 0.0));

        const vec3 roomHalf = vec3(4.0, 3.2, 4.0);
        vec3 invR = 1.0 / (sign(r) * max(abs(r), vec3(1e-4)));
        vec3 tWalls = roomHalf * invR;
        float tHit = min(min(tWalls.x, tWalls.y), tWalls.z);
        vec3 hp = r * tHit;

        float horizon = smoothstep(-0.32, -0.14, r.y);
        float roomTone = mix(0.32, 0.96, horizon);
        float windowHDR = 0.0;

        if (hp.z > 3.96) {
            float winL = rectPanel(hp.xy, vec2(-3.55, 0.55), vec2(-0.45, 2.90), 0.36);
            float winR = rectPanel(hp.xy, vec2(1.20, 0.92), vec2(3.55, 2.75), 0.38);
            float lowStrip = rectPanel(hp.xy, vec2(-2.70, -1.65), vec2(2.70, -1.15), 0.28) * 0.30;
            float darkBaffle = rectPanel(hp.xy, vec2(-3.80, -0.90), vec2(3.80, 0.20), 0.30);

            roomTone = mix(roomTone, 0.48, darkBaffle * 0.52);
            roomTone = max(roomTone, 1.18 * max(winL, winR) + 0.72 * lowStrip);
            windowHDR += winL * 1.18 + winR * 0.98 + lowStrip * 0.34;
        }

        if (hp.y > 3.16) {
            float bankL = rectPanel(hp.xz, vec2(-3.45, -3.20), vec2(-0.42, 3.35), 0.32);
            float bankR = rectPanel(hp.xz, vec2( 0.42, -3.20), vec2( 3.45, 3.35), 0.32);
            float banks = bankL + bankR;
            roomTone = mix(0.46, 1.26, banks);
            windowHDR += banks * 1.42;
        }

        if (abs(hp.x) > 3.96) {
            float sideTube1 = rectPanel(hp.zy, vec2(-2.85, -1.25), vec2(-0.45, 2.70), 0.30);
            float sideTube2 = rectPanel(hp.zy, vec2( 0.55, -1.00), vec2( 3.05, 2.70), 0.30);
            float tubes = sideTube1 + sideTube2;
            roomTone = mix(0.40, 1.25, tubes);
            windowHDR += tubes * 1.32;
        }

        if (hp.z < -3.96) {
            float backWin = rectPanel(hp.xy, vec2(-3.00, 0.40), vec2(3.00, 2.70), 0.32);
            roomTone = mix(roomTone * 0.74, 1.24, backWin);
            windowHDR += backWin * 1.28;
        }

        if (hp.y < -3.16) {
            float floorGlow = rectPanel(hp.xz, vec2(-2.8, -2.6), vec2(2.8, 2.6), 0.45);
            roomTone = mix(0.24, 0.68, floorGlow);
            windowHDR += floorGlow * 0.32;
        }

        return vec2(roomTone, windowHDR);
    }

    vec4 traceAndShade(vec2 fragCoord) {
        vec2 aspect = vec2(uResolution.x / min(uResolution.x, uResolution.y),
                           uResolution.y / min(uResolution.x, uResolution.y));
        vec2 ndc = (fragCoord / uResolution) * 2.0 - 1.0;
        vec2 pScreen = ndc * aspect;

        vec3 roWorld = vec3(-uBob.x, -uBob.y, 3.65);
        vec3 rdWorld = normalize(vec3(pScreen * 0.84, -1.95));

        float invScale = 1.0 / max(uScale, 0.2);
        vec3 ro = (uRotInv * roWorld) * invScale;
        vec3 rd = normalize(uRotInv * rdWorld);

        float b = dot(ro, rd);
        float c = dot(ro, ro) - 1.48 * 1.48;
        float disc = b * b - c;
        if (disc <= 0.0) return vec4(0.0);

        float sqrtDisc = sqrt(disc);
        float t = max(0.0, -b - sqrtDisc);
        float tMax = -b + sqrtDisc;

        bool hit = false;
        for (int iter = 0; iter < 64; iter++) {
            vec3 p = ro + rd * t;
            float d = mapLogo(p);
            if (d < 0.0002) {
                t += d;
                hit = true;
                break;
            }
            t += d;
            if (t > tMax) break;
        }

        if (!hit) return vec4(0.0);

        vec3 pObj = ro + rd * t;
        vec3 nObj = calcNormal(pObj);
        vec3 nWorld = normalize(uRot * nObj);
        vec3 vWorld = -rdWorld;

        // Uniform solid Xavier Brand Lime (#BFF549 dark / #4B8C00 light)
        vec3 baseCol = mix(
            srgbToLin(vec3(0.735, 0.955, 0.235)),
            srgbToLin(vec3(0.310, 0.575, 0.012)),
            uThemeLight
        );

        vec3 reflWorld = reflect(-vWorld, nWorld);
        vec2 studio = sampleMirrorStudio(reflWorld, uPointer);
        float roomTone  = studio.x;
        float windowHDR = studio.y;

        vec3 bodyL = normalize(vec3(-0.18 + uPointer.x * 0.15, 0.26 + uPointer.y * 0.14, 0.95));
        float wrapDiff = clamp((dot(nWorld, bodyL) + 0.55) / 1.55, 0.0, 1.0);
        float ndv = clamp(dot(nWorld, vWorld), 0.0, 1.0);

        vec3 deepTone = pow(max(baseCol, vec3(1e-4)), vec3(1.25)) * 0.22;
        vec3 solidDiffuse = mix(deepTone, baseCol * 0.96, smoothstep(0.04, 0.75, wrapDiff));
        vec3 tintedMirror = mix(deepTone * 0.94, baseCol * 1.07, clamp(roomTone * 0.78, 0.0, 1.0));
        vec3 litBody = mix(solidDiffuse, tintedMirror, 0.22);

        float bevelContrast = mix(0.66, 1.0, smoothstep(0.12, 0.60, ndv));
        litBody *= bevelContrast;
        litBody = litBody / (1.0 + max(vec3(0.0), litBody - 0.80) * 0.35);

        float fresnel = pow(1.0 - ndv, 3.8);
        float mirrorCoatF = 0.088 + 0.912 * fresnel;

        vec3 halfKey = normalize(normalize(vec3(-0.42 + uPointer.x * 0.16, 0.60 + uPointer.y * 0.14, 0.68)) + vWorld);
        vec3 halfRim = normalize(normalize(vec3( 0.56 - uPointer.x * 0.10, 0.54 + uPointer.y * 0.10, 0.62)) + vWorld);
        float glint = pow(max(dot(nWorld, halfKey), 0.0), 280.0) * 0.78
                    + pow(max(dot(nWorld, halfRim), 0.0), 220.0) * 0.62;

        vec3 mirrorWhite = vec3(0.98, 1.0, 0.97) * (windowHDR * mirrorCoatF + glint);
        vec3 rimSheen = mix(baseCol * 1.4, vec3(0.92, 1.0, 0.80), 0.40);

        vec3 linCol = mix(litBody, rimSheen, pow(1.0 - ndv, 5.0) * 0.42);
        linCol = linCol * (1.0 - min(0.60, windowHDR * mirrorCoatF * 0.30)) + mirrorWhite;

        vec3 srgbCol = pow(clamp(linCol, 0.0, 1.0), vec3(1.0 / 2.2));
        return vec4(srgbCol, 1.0);
    }

    void main() {
        vec2 fc = vUv * uResolution;
        vec2 aspect = vec2(uResolution.x / min(uResolution.x, uResolution.y),
                           uResolution.y / min(uResolution.x, uResolution.y));
        vec2 pScreen = (vUv * 2.0 - 1.0) * aspect;
        float r2 = dot(pScreen - uBob * 0.5, pScreen - uBob * 0.5);

        vec4 acc;
        if (r2 < 1.32) {
            // 4x Rotated Grid Super-Sampling for crisp anti-aliased bevel silhouettes
            acc = 0.25 * (
                traceAndShade(fc + vec2( 0.125,  0.375)) +
                traceAndShade(fc + vec2(-0.375,  0.125)) +
                traceAndShade(fc + vec2( 0.375, -0.125)) +
                traceAndShade(fc + vec2(-0.125, -0.375))
            );
        } else {
            acc = vec4(0.0);
        }

        fragColor = vec4(acc.rgb * acc.a, acc.a);
    }`;

    function compileShader(gl, type, src) {
        const sh = gl.createShader(type);
        gl.shaderSource(sh, src);
        gl.compileShader(sh);
        if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
            const log = gl.getShaderInfoLog(sh);
            gl.deleteShader(sh);
            throw new Error('XavierLogo3D shader error: ' + log);
        }
        return sh;
    }

    function createProgram(gl, vsSrc, fsSrc) {
        const vs = compileShader(gl, gl.VERTEX_SHADER, vsSrc);
        const fs = compileShader(gl, gl.FRAGMENT_SHADER, fsSrc);
        const prog = gl.createProgram();
        gl.attachShader(prog, vs);
        gl.attachShader(prog, fs);
        gl.linkProgram(prog);
        gl.deleteShader(vs);
        gl.deleteShader(fs);
        if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
            const log = gl.getProgramInfoLog(prog);
            gl.deleteProgram(prog);
            throw new Error('XavierLogo3D program link error: ' + log);
        }
        return prog;
    }

    function buildRotationMatrices(rx, ry, rz, outRot, outInv) {
        const cx = Math.cos(rx), sx = Math.sin(rx);
        const cy = Math.cos(ry), sy = Math.sin(ry);
        const cz = Math.cos(rz), sz = Math.sin(rz);

        const m00 = cy * cz + sy * sx * sz;
        const m01 = -cy * sz + sy * sx * cz;
        const m02 = sy * cx;

        const m10 = cx * sz;
        const m11 = cx * cz;
        const m12 = -sx;

        const m20 = -sy * cz + cy * sx * sz;
        const m21 = sy * sz + cy * sx * cz;
        const m22 = cy * cx;

        outRot[0] = m00; outRot[1] = m10; outRot[2] = m20;
        outRot[3] = m01; outRot[4] = m11; outRot[5] = m21;
        outRot[6] = m02; outRot[7] = m12; outRot[8] = m22;

        outInv[0] = m00; outInv[1] = m01; outInv[2] = m02;
        outInv[3] = m10; outInv[4] = m11; outInv[5] = m12;
        outInv[6] = m20; outInv[7] = m21; outInv[8] = m22;
    }

    function detectIsLightTheme() {
        return document.documentElement.getAttribute('data-theme') === 'light';
    }

    function mount(target) {
        const container = typeof target === 'string' ? document.querySelector(target) : target;
        if (!container) return null;

        const hoverZone = container.closest('.footer-mark') || container;

        const canvas = document.createElement('canvas');
        canvas.className = 'footer-logo-3d__canvas';
        canvas.style.cssText = 'width:100%;height:100%;display:block;touch-action:none;user-select:none;-webkit-user-select:none;';
        container.appendChild(canvas);

        const gl = canvas.getContext('webgl2', {
            alpha: true,
            antialias: false,
            depth: false,
            stencil: false,
            premultipliedAlpha: true,
            powerPreference: 'high-performance'
        });

        if (!gl) {
            const isLight = detectIsLightTheme();
            container.innerHTML = `<img src="assets/${isLight ? 'xlogo-light.svg' : 'xlogo.svg'}" alt="Xavier logo mark" class="footer-logo">`;
            return null;
        }

        const program = createProgram(gl, VERT_SRC, FRAG_SRC);
        const vao = gl.createVertexArray();
        gl.bindVertexArray(vao);

        const sdfData = buildLogoSdfTextureData();
        const sdfTex = gl.createTexture();
        gl.bindTexture(gl.TEXTURE_2D, sdfTex);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, SDF_SIZE, SDF_SIZE, 0, gl.RGBA, gl.FLOAT, sdfData);

        const uniforms = {
            uSdfTex: gl.getUniformLocation(program, 'uSdfTex'),
            uResolution: gl.getUniformLocation(program, 'uResolution'),
            uRotInv: gl.getUniformLocation(program, 'uRotInv'),
            uRot: gl.getUniformLocation(program, 'uRot'),
            uScale: gl.getUniformLocation(program, 'uScale'),
            uBob: gl.getUniformLocation(program, 'uBob'),
            uPointer: gl.getUniformLocation(program, 'uPointer'),
            uThemeLight: gl.getUniformLocation(program, 'uThemeLight')
        };

        const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

        const phys = {
            rx: 0.0,
            ry: 0.0,
            rz: 0.0,
            vx: 0.0,
            vy: 0.0,
            vz: 0.0,
            scale: 1.0,
            vScale: 0.0,
            hoverX: 0.0,
            hoverY: 0.0,
            smoothPtrX: 0.0,
            smoothPtrY: 0.0,
            isHovering: false,
            isDragging: false,
            pointerId: null,
            lastX: 0,
            lastY: 0,
            lastMoveTime: 0,
            dragDist: 0,
            hasPlayedIntro: reduceMotion,
            themeBlend: detectIsLightTheme() ? 1.0 : 0.0
        };

        let isVisible = false;
        const rotMat = new Float32Array(9);
        const rotInvMat = new Float32Array(9);

        function resize() {
            const rect = container.getBoundingClientRect();
            const dpr = Math.min(window.devicePixelRatio || 1, 2.0);
            const w = Math.max(1, Math.round(rect.width * dpr));
            const h = Math.max(1, Math.round(rect.height * dpr));
            if (canvas.width !== w || canvas.height !== h) {
                canvas.width = w;
                canvas.height = h;
            }
        }

        if (typeof ResizeObserver !== 'undefined') {
            new ResizeObserver(resize).observe(container);
        }
        window.addEventListener('resize', resize);
        resize();

        if (typeof IntersectionObserver !== 'undefined') {
            new IntersectionObserver((entries) => {
                const nowVisible = entries[0] ? entries[0].isIntersecting : true;
                if (nowVisible && !phys.hasPlayedIntro) {
                    phys.hasPlayedIntro = true;
                    phys.rx = -0.28;
                    phys.ry = -0.90;
                    phys.rz = 0.10;
                    phys.vx = 1.05;
                    phys.vy = 4.60;
                    phys.scale = 0.90;
                    phys.vScale = 0.75;
                }
                isVisible = nowVisible;
            }, { threshold: 0.05 }).observe(hoverZone);
        } else {
            isVisible = true;
        }

        function getNormPointer(e, el) {
            const rect = el.getBoundingClientRect();
            const nx = ((e.clientX - rect.left) / Math.max(1, rect.width)) * 2.0 - 1.0;
            const ny = -(((e.clientY - rect.top) / Math.max(1, rect.height)) * 2.0 - 1.0);
            return [Math.max(-1.2, Math.min(1.2, nx)), Math.max(-1.2, Math.min(1.2, ny)), rect];
        }

        function onZoneMove(e) {
            const [nx, ny] = getNormPointer(e, hoverZone);
            phys.hoverX = nx;
            phys.hoverY = ny;
            phys.isHovering = true;
        }

        function onZoneLeave() {
            if (!phys.isDragging) {
                phys.isHovering = false;
            }
            container.classList.remove('is-grab');
        }

        hoverZone.addEventListener('pointermove', onZoneMove);
        hoverZone.addEventListener('pointerleave', onZoneLeave);

        canvas.addEventListener('pointerenter', () => {
            container.classList.add('is-grab');
        });

        canvas.addEventListener('pointerleave', () => {
            if (!phys.isDragging) container.classList.remove('is-grab');
        });

        canvas.addEventListener('pointerdown', (e) => {
            if (e.button !== undefined && e.button !== 0) return;
            phys.isDragging = true;
            phys.pointerId = e.pointerId;
            phys.lastX = e.clientX;
            phys.lastY = e.clientY;
            phys.lastMoveTime = performance.now();
            phys.dragDist = 0;
            phys.vScale -= 0.45;
            document.body.classList.add('is-grabbing');
            try { canvas.setPointerCapture(e.pointerId); } catch (_) {}
        });

        canvas.addEventListener('pointermove', (e) => {
            if (!phys.isDragging || (phys.pointerId !== null && e.pointerId !== phys.pointerId)) return;

            const [, ny, rect] = getNormPointer(e, canvas);
            const now = performance.now();
            const dt = Math.max(0.004, Math.min(0.05, (now - phys.lastMoveTime) * 0.001));
            const dx = e.clientX - phys.lastX;
            const dy = e.clientY - phys.lastY;
            phys.dragDist += Math.hypot(dx, dy);

            const refSize = Math.max(140, Math.min(rect.width, rect.height));
            const dYaw = (dx / refSize) * 3.4;
            const dPitch = (dy / refSize) * 3.1;

            phys.ry += dYaw;
            phys.rx = Math.max(-1.42, Math.min(1.42, phys.rx + dPitch));
            phys.rz += -dx * ny * 0.0022;

            phys.vy = phys.vy * 0.35 + (dYaw / dt) * 0.65;
            phys.vx = phys.vx * 0.35 + (dPitch / dt) * 0.65;

            phys.lastX = e.clientX;
            phys.lastY = e.clientY;
            phys.lastMoveTime = now;
        });

        function onPointerUp(e) {
            if (!phys.isDragging) return;
            if (phys.pointerId !== null && e.pointerId !== phys.pointerId) return;

            if (performance.now() - phys.lastMoveTime > 65) {
                phys.vx *= 0.2;
                phys.vy *= 0.2;
            }

            if (phys.dragDist < 7) {
                const [nx, ny] = getNormPointer(e, canvas);
                phys.vy += Math.abs(nx) < 0.12 ? 7.2 : nx * 10.5;
                phys.vx += -ny * 8.5;
                phys.vz += -nx * ny * 3.2;
                phys.vScale += 1.35;
            } else {
                phys.vy = Math.max(-22.0, Math.min(22.0, phys.vy));
                phys.vx = Math.max(-16.0, Math.min(16.0, phys.vx));
                phys.vScale += 0.55;
            }

            phys.isDragging = false;
            phys.pointerId = null;
            document.body.classList.remove('is-grabbing');
            try { canvas.releasePointerCapture(e.pointerId); } catch (_) {}
        }

        canvas.addEventListener('pointerup', onPointerUp);
        canvas.addEventListener('pointercancel', onPointerUp);

        let lastTime = performance.now();

        function tick(now) {
            requestAnimationFrame(tick);
            if (!isVisible && !phys.isDragging) {
                lastTime = now;
                return;
            }

            const dt = Math.min(0.033, Math.max(0.001, (now - lastTime) * 0.001));
            lastTime = now;
            const tSec = now * 0.001;

            const wantLight = detectIsLightTheme() ? 1.0 : 0.0;
            phys.themeBlend += (wantLight - phys.themeBlend) * Math.min(1.0, dt * 8.0);

            const targetPtrX = phys.isHovering ? phys.hoverX : 0.0;
            const targetPtrY = phys.isHovering ? phys.hoverY : 0.0;
            phys.smoothPtrX += (targetPtrX - phys.smoothPtrX) * Math.min(1.0, dt * 9.0);
            phys.smoothPtrY += (targetPtrY - phys.smoothPtrY) * Math.min(1.0, dt * 9.0);

            if (!phys.isDragging) {
                const restRy = Math.round((phys.ry + phys.vy * 0.20) / TAU) * TAU;
                const idleYaw = reduceMotion ? 0.0 : Math.sin(tSec * 1.15) * 0.055;
                const idlePitch = reduceMotion ? 0.0 : Math.cos(tSec * 0.92) * 0.045;
                const hoverYaw = phys.isHovering ? phys.smoothPtrX * 0.26 : 0.0;
                const hoverPitch = phys.isHovering ? -phys.smoothPtrY * 0.22 : 0.0;

                const targetRy = restRy + idleYaw + hoverYaw;
                const targetRx = idlePitch + hoverPitch;
                const targetRz = phys.isHovering ? -phys.smoothPtrX * 0.05 : (reduceMotion ? 0.0 : Math.sin(tSec * 0.75) * 0.02);

                const spinSpeed = Math.hypot(phys.vx, phys.vy);
                const springGate = 1.0 / (1.0 + spinSpeed * 0.24);
                const stiffness = 20.0 * springGate + 3.2;
                const damping = 6.2 * springGate + 2.4;

                phys.vy += ((targetRy - phys.ry) * stiffness - phys.vy * damping) * dt;
                phys.vx += ((targetRx - phys.rx) * (stiffness * 1.1) - phys.vx * (damping * 1.05)) * dt;
                phys.vz += ((targetRz - phys.rz) * 22.0 - phys.vz * 7.5) * dt;

                phys.ry += phys.vy * dt;
                phys.rx += phys.vx * dt;
                phys.rz += phys.vz * dt;
            } else {
                phys.rz += -phys.rz * Math.min(1.0, dt * 4.0);
            }

            const targetScale = phys.isDragging ? 0.975 : (phys.isHovering ? 1.025 : 1.0);
            phys.vScale += ((targetScale - phys.scale) * 140.0 - phys.vScale * 15.5) * dt;
            phys.scale += phys.vScale * dt;

            const bobX = reduceMotion ? 0.0 : Math.sin(tSec * 0.9) * 0.015;
            const bobY = reduceMotion ? 0.0 : Math.sin(tSec * 1.45) * 0.032;

            buildRotationMatrices(phys.rx, phys.ry, phys.rz, rotMat, rotInvMat);

            gl.viewport(0, 0, canvas.width, canvas.height);
            gl.clearColor(0, 0, 0, 0);
            gl.clear(gl.COLOR_BUFFER_BIT);

            gl.useProgram(program);
            gl.bindVertexArray(vao);

            gl.activeTexture(gl.TEXTURE0);
            gl.bindTexture(gl.TEXTURE_2D, sdfTex);
            gl.uniform1i(uniforms.uSdfTex, 0);
            gl.uniform2f(uniforms.uResolution, canvas.width, canvas.height);
            gl.uniformMatrix3fv(uniforms.uRot, false, rotMat);
            gl.uniformMatrix3fv(uniforms.uRotInv, false, rotInvMat);
            gl.uniform1f(uniforms.uScale, phys.scale);
            gl.uniform2f(uniforms.uBob, bobX, bobY);
            gl.uniform2f(uniforms.uPointer, phys.smoothPtrX, phys.smoothPtrY);
            gl.uniform1f(uniforms.uThemeLight, phys.themeBlend);

            gl.drawArrays(gl.TRIANGLES, 0, 3);
        }

        requestAnimationFrame(tick);
        return {
            canvas,
            spin(impulseY = 13.5, impulseX = -2.2) {
                phys.vy += impulseY;
                phys.vx += impulseX;
                phys.vScale += 0.95;
            }
        };
    }

    const footerInstance = mount('#footer-logo-3d');
    window.XavierLogo3D = { mount, instance: footerInstance };
})();
