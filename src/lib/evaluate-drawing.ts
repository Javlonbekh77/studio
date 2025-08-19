// src/lib/evaluate-drawing.ts
export type Point = { x: number; y: number };

export type EvalOptions = {
  alphaThreshold?: number;     // [0..255] – siyoh bor deb hisoblash
  tolerancePx?: number;        // masofa tolerans (px) – pen qalinligidan kelib chiqib
  weights?: { coverage: number; overflow: number; smoothness: number };
  strokePoints?: Point[];      // ixtiyoriy: DrawingCanvas’dan
  canvasSize?: { w: number; h: number }; // smoothness normalizatsiyasi uchun
};

export type EvalResult = {
  score: number;               // 0..100
  coverage: number;            // 0..1
  overflow: number;            // 0..1
  smoothness: number;          // 0..1
  debug: {
    templateInk: number;
    userInk: number;
  }
};

/**
 * Optimal tekshirish: Signed-distance-ga yaqin “soft” qoplash/chiqish +
 * stroke silliqligi. WYSIWYG uchun robust: qalinlik, kichik siljish va titroqdan
 * kam ta’sirlanadi. O(n) ikki-pass masofa transformi ishlatiladi (tez).
 */
export function evaluateDrawing(
  templateCanvas: HTMLCanvasElement,
  userCanvas: HTMLCanvasElement,
  opts: EvalOptions = {}
): EvalResult {
  const w = templateCanvas.width;
  const h = templateCanvas.height;

  const alphaThr = opts.alphaThreshold ?? 20;
  const tol = Math.max(1, opts.tolerancePx ?? 6);
  // Asosiy e'tibor qoplash va silliqlikka, overflow esa alohida jazo sifatida
  const weights = opts.weights ?? { coverage: 0.85, overflow: 0, smoothness: 0.15 };

  // --- 1) Binary masklar (1 = siyoh bor, 0 = yo‘q)
  const T = getBinaryMask(templateCanvas, alphaThr); // Uint8Array, size w*h
  const U = getBinaryMask(userCanvas, alphaThr);

  const templateInk = sumU8(T);
  const userInk = sumU8(U);

  // Edge holatlar:
  if (templateInk === 0 && userInk === 0) {
    return {
      score: 100, coverage: 1, overflow: 0, smoothness: 1,
      debug: { templateInk, userInk }
    };
  }
  if (templateInk === 0) {
    // Andoza yo‘q – foydalanuvchi chizsa overflow sifatida baholanadi
    const overflow = userInk > 0 ? 1 : 0;
    const smoothness = computeSmoothness(opts.strokePoints, opts.canvasSize);
    const score = clamp01(weights.coverage*1 + weights.overflow*(1-overflow) + weights.smoothness*smoothness)*100;
    return { score, coverage: 1, overflow, smoothness, debug: { templateInk, userInk } };
  }
  if (userInk === 0) {
    // Hech narsa chizilmagan
    return {
      score: 0, coverage: 0, overflow: 0, smoothness: 0,
      debug: { templateInk, userInk }
    };
  }

  // --- 2) Masofa transformlari (8-yo‘nalishli, tez ikki-pass)
  const DT_U = distanceTransform(U, w, h); // har pikselning eng yaqin user-siyohga masofasi
  const DT_T = distanceTransform(T, w, h); // har pikselning eng yaqin andozaga masofasi

  // --- 3) Soft coverage: andozadagi har piksel qanchalik yaqin "qoplangan"?
  // weight = exp( -d^2 / (2 * tol^2) ), o‘rtacha qiymat
  const cov = softCoverage(T, DT_U, tol, templateInk);

  // --- 4) Soft overflow: foydalanuvchi siyohi andozadan qancha uzoqda?
  // weight_out = 1 - exp( -d^2 / (2 * tol^2) ), o‘rtacha qiymat
  const ovf = softOverflow(U, DT_T, tol, userInk);

  // --- 5) Smoothness: strokePoints bo‘lsa, yo‘nalishdagi titroqdan normalizatsiya
  const sm = computeSmoothness(opts.strokePoints, opts.canvasSize);

  // --- 6) Yakuniy ball
  // Asosiy ball (coverage + smoothness)
  const baseScore = weights.coverage * cov + weights.smoothness * sm;
  // Overflow jazo sifatida qo'llaniladi. Agar 50% overflow bo'lsa, ball 50% ga kamayadi.
  const finalScore = baseScore * (1 - ovf);

  return {
    score: Math.round(clamp01(finalScore) * 100),
    coverage: cov,
    overflow: ovf,
    smoothness: sm,
    debug: { templateInk, userInk }
  };
}

/* ================= Helpers ================= */

function getBinaryMask(canvas: HTMLCanvasElement, thr: number): Uint8Array {
  const w = canvas.width, h = canvas.height;
  const ctx = canvas.getContext('2d', { willReadFrequently: true })!;
  const { data } = ctx.getImageData(0, 0, w, h);
  const mask = new Uint8Array(w * h);
  for (let i = 0, p = 0; i < data.length; i += 4, p++) {
    const a = data[i + 3]; // alpha
    mask[p] = a > thr ? 1 : 0;
  }
  return mask;
}

function sumU8(a: Uint8Array): number { let s = 0; for (let i=0;i<a.length;i++) s += a[i]; return s; }

function clamp01(x: number) { return x < 0 ? 0 : x > 1 ? 1 : x; }

/** 8-yo‘nalishli chamfer (1, √2) ikki-pass masofa transformi; Float32Array qaytaradi. */
function distanceTransform(mask: Uint8Array, w: number, h: number): Float32Array {
  const INF = 1e9, SQ2 = Math.SQRT2;
  const D = new Float32Array(w * h);
  // init
  for (let i=0;i<D.length;i++) D[i] = mask[i] ? 0 : INF;

  // forward
  for (let y=0;y<h;y++){
    for (let x=0;x<w;x++){
      const i = y*w + x;
      let d = D[i];
      if (d === 0) continue;
      if (x>0) d = Math.min(d, D[i - 1] + 1);
      if (y>0) d = Math.min(d, D[i - w] + 1);
      if (x>0 && y>0) d = Math.min(d, D[i - w - 1] + SQ2);
      if (x < w-1 && y>0) d = Math.min(d, D[i - w + 1] + SQ2);
      D[i] = d;
    }
  }
  // backward
  for (let y=h-1;y>=0;y--){
    for (let x=w-1;x>=0;x--){
      const i = y*w + x;
      let d = D[i];
      if (x < w-1) d = Math.min(d, D[i + 1] + 1);
      if (y < h-1) d = Math.min(d, D[i + w] + 1);
      if (x < w-1 && y < h-1) d = Math.min(d, D[i + w + 1] + SQ2);
      if (x > 0 && y < h-1) d = Math.min(d, D[i + w - 1] + SQ2);
      D[i] = d;
    }
  }
  return D;
}

function softCoverage(T: Uint8Array, DT_U: Float32Array, tol: number, tmplInk: number): number {
  if (tmplInk === 0) return 1;
  const twoSigma2 = 2 * tol * tol;
  let s = 0;
  for (let i=0;i<T.length;i++){
    if (!T[i]) continue;
    const d = DT_U[i];
    const w = Math.exp(-(d*d)/twoSigma2); // 0..1
    s += w;
  }
  return s / tmplInk; // 0..1
}

function softOverflow(U: Uint8Array, DT_T: Float32Array, tol: number, userInk: number): number {
  if (userInk === 0) return 0;
  const twoSigma2 = 2 * tol * tol;
  let s = 0;
  for (let i=0;i<U.length;i++){
    if (!U[i]) continue;
    const d = DT_T[i];
    const wOut = 1 - Math.exp(-(d*d)/twoSigma2); // 0..1
    s += wOut;
  }
  return s / userInk; // 0..1
}

/**
 * Silliqlik (0..1): yo‘nalishdagi o‘rtacha burilish (titroq) qancha kam bo‘lsa – shuncha yuqori.
 * Decimation + yo‘nalish farqlari; uzunlik bo‘yicha ham normalizatsiya.
 */
function computeSmoothness(points?: Point[], canvasSize?: {w:number; h:number}): number {
  if (!points || points.length < 5) return 1;

  // decimate to reduce noise
  const step = Math.max(2, Math.floor(points.length / 200)); //  ≤200 nuqta
  let prevAng: number | null = null;
  let turns = 0, cnt = 0, length = 0;

  for (let i=step; i<points.length; i+=step){
    const a = points[i - step], b = points[i];
    const dx = b.x - a.x, dy = b.y - a.y;
    const seg = Math.hypot(dx, dy);
    if (seg === 0) continue;
    const ang = Math.atan2(dy, dx);
    if (prevAng !== null) {
      let d = Math.abs(ang - prevAng);
      while (d > Math.PI) d -= 2*Math.PI;
      d = Math.abs(d);
      turns += d;
      cnt++;
    }
    prevAng = ang;
    length += seg;
  }
  if (cnt === 0) return 1;

  const avgTurn = turns / cnt;                // rad
  const normTurn = clamp01(avgTurn / (Math.PI / 6)); // 30° – “keskin” deb olamiz

  // uzun yozuvlar biroz bonus oladi (kamtitraydi)
  const diag = canvasSize ? Math.hypot(canvasSize.w, canvasSize.h) : 1000;
  const lengthFactor = clamp01(length / (0.25 * diag)); // 0..1

  // 0 (yomon) .. 1 (yaxshi)
  return clamp01((1 - 0.7*normTurn) * (0.5 + 0.5*lengthFactor));
}
