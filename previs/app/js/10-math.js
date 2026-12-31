/* ===== 1. 數學小工具 ===== */
const PI = Math.PI, clamp = (x, a, b) => Math.min(b, Math.max(a, x)), mix = (a, b, t) => a + (b - a) * t, rad = d => d * PI / 180, deg = r => r * 180 / PI, smooth = t => t * t * (3 - 2 * t);
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], mul = (a, s) => [a[0] * s, a[1] * s, a[2] * s], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], len = a => Math.hypot(a[0], a[1], a[2]), unit = a => { const l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }, lerp3 = (a, b, t) => [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)];
/* 3×3 矩陣（列優先陣列 9） */
const M3 = {
  I: () => [1, 0, 0, 0, 1, 0, 0, 0, 1], mul: (a, b) => { const o = []; for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) o.push(a[i * 3] * b[j] + a[i * 3 + 1] * b[3 + j] + a[i * 3 + 2] * b[6 + j]); return o; }, T: a => [a[0], a[3], a[6], a[1], a[4], a[7], a[2], a[5], a[8]],
  v: (m, p) => [m[0] * p[0] + m[1] * p[1] + m[2] * p[2], m[3] * p[0] + m[4] * p[1] + m[5] * p[2], m[6] * p[0] + m[7] * p[1] + m[8] * p[2]],
  axis: (k, t) => { const c = Math.cos(t), s = Math.sin(t), v = 1 - c, [x, y, z] = k; return [c + x * x * v, x * y * v - z * s, x * z * v + y * s, y * x * v + z * s, c + y * y * v, y * z * v - x * s, z * x * v - y * s, z * y * v + x * s, c + z * z * v]; },
  x: t => M3.axis([1, 0, 0], t), y: t => M3.axis([0, 1, 0], t), z: t => M3.axis([0, 0, 1], t),
  from: (a, b) => { a = unit(a); b = unit(b); const c = dot(a, b); if (c > .99999) return M3.I(); if (c < -.9999) return M3.axis(Math.abs(a[0]) < .8 ? unit(cross(a, [1, 0, 0])) : [0, 1, 0], PI); return M3.axis(unit(cross(a, b)), Math.acos(clamp(c, -1, 1))); },
};
