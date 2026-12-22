// Sine, cosine and arctangent built only from + - * /, which every browser rounds the same way. The built-in ones may differ in the
// last digit from one browser to another, and in an online match that would slowly pull the players' copies of the game apart.
// Polynomials: the classic fdlibm ones.
const P1 = 1.57079632673412561417, P2 = 6.07710050650619224932e-11, INV = .63661977236758134308;
const ks = (x: number) => { const z = x * x; return x + x * z * (-1.66666666666666324348e-01 + z * (8.33333333332248946124e-03 + z * (-1.98412698298579493134e-04 + z * (2.75573137070700676789e-06 + z * (-2.50507602534068634195e-08 + z * 1.58969099521155010221e-10))))); };
const kc = (x: number) => { const z = x * x; return 1 - z * .5 + z * z * (4.16666666666666019037e-02 + z * (-1.38888888888741095749e-03 + z * (2.48015872894767294178e-05 + z * (-2.75573143513906633035e-07 + z * (2.08757232129817482790e-09 + z * -1.13596475577881948265e-11))))); };
const turn = (x: number, q: number) => { const n = Math.floor(x * INV + .5), r = x - n * P1 - n * P2, k = (n + q) & 3; return k === 0 ? ks(r) : k === 1 ? kc(r) : k === 2 ? -ks(r) : -kc(r); };
export const sin = (x: number) => turn(x, 0);
export const cos = (x: number) => turn(x, 1);
const HI = [4.63647609000806093515e-01, 7.85398163397448278999e-01, 9.82793723247329054082e-01, 1.57079632679489655800];
const A = [3.33333333333329318027e-01, -1.99999999998764832476e-01, 1.42857142725034663711e-01, -1.11111104054623557880e-01, 9.09088713343650656196e-02, -7.69187620504482999495e-02, 6.66107313738753120669e-02, -5.83357013379057348645e-02, 4.97687799461593236017e-02, -3.65315727442169155270e-02, 1.62858201153657823623e-02];
function atan(v: number): number {
  const neg = v < 0; let x = neg ? -v : v, k = -1; if (x > 1e18) return neg ? -HI[3] : HI[3];
  if (x >= .4375) { if (x < .6875) { k = 0; x = (2 * x - 1) / (2 + x); } else if (x < 1.1875) { k = 1; x = (x - 1) / (x + 1); } else if (x < 2.4375) { k = 2; x = (x - 1.5) / (1 + 1.5 * x); } else { k = 3; x = -1 / x; } }
  const z = x * x; let s = 0; for (let i = 10; i >= 0; i--) s = s * z + A[i]; const r = x - x * z * s, o = k < 0 ? r : HI[k] + r; return neg ? -o : o;
}
export function atan2(y: number, x: number): number { if (x > 0) return atan(y / x); if (x < 0) return y >= 0 ? atan(y / x) + Math.PI : atan(y / x) - Math.PI; return y > 0 ? Math.PI / 2 : y < 0 ? -Math.PI / 2 : 0; }
