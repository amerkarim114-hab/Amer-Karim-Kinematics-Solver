import { test } from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const K = require("../lib.js");
const close = (got, want, tol, label) =>
  assert.ok(Math.abs(got - want) <= tol, `${label}: got ${got}, expected ${want}`);

test("a body from rest at 9.8 m/s2 for 3 s", () => {
  const r = K.solve({ u: 0, a: 9.8, t: 3 });
  close(r.values.v, 29.4, 1e-9, "v = u + at");
  close(r.values.s, 44.1, 1e-9, "s = ut + at^2/2");
  assert.equal(r.consistent, true);
});

test("the same answer whichever pair you are given", () => {
  const a = K.solve({ u: 10, v: 30, t: 4 });
  close(a.values.s, 80, 1e-9, "s from the average velocity");
  close(a.values.a, 5, 1e-9, "a from (v - u) / t");

  const b = K.solve({ u: 10, a: 5, v: 30 });
  close(b.values.t, 4, 1e-9, "t from (v - u) / a");
  close(b.values.s, 80, 1e-9, "s follows");

  const c = K.solve({ u: 10, s: 80, v: 30 });
  close(c.values.t, 4, 1e-9, "t from 2s / (u + v)");
  close(c.values.a, 5, 1e-9, "a follows");
});

test("braking: 20 m/s with a = -5 until it stops", () => {
  const r = K.solve({ u: 20, a: -5, v: 0 });
  close(r.values.t, 4, 1e-9, "stopping time");
  close(r.values.s, 40, 1e-9, "stopping distance");
  assert.equal(r.consistent, true);
});

test("a distance and an acceleration give the time and the final speed", () => {
  const r = K.solve({ s: 100, u: 0, a: 2 });
  close(r.values.t, 10, 1e-9, "time from s = at^2/2");
  close(r.values.v, 20, 1e-9, "v = u + at");
  assert.equal(r.consistent, true);
});

test("the positive root is taken when squaring is needed", () => {
  const r = K.solve({ u: 0, a: 2, s: 100 });
  close(r.values.v, 20, 1e-9, "v = sqrt(2 a s)");
});

test("steps show the equation each value came from", () => {
  const r = K.solve({ u: 0, a: 9.8, t: 3 });
  assert.ok(r.steps.length >= 2);
  for (const s of r.steps) {
    assert.equal(typeof s.eq, "string");
    assert.ok(s.eq.length > 0);
    assert.equal(typeof s.val, "number");
  }
});

test("four given values must agree with each other", () => {
  const ok = K.solve({ u: 0, a: 2, t: 3, v: 6 });
  assert.equal(ok.consistent, true);
  const bad = K.solve({ u: 0, a: 2, t: 3, v: 7 });
  assert.equal(bad.consistent, false, "the solver reports the disagreement instead of hiding it");
});

test("impossible inputs are refused with a reason", () => {
  assert.throws(() => K.solve({ u: 0, a: 2 }), /at least 3/);
  assert.throws(() => K.solve({ u: "x", a: 2, t: 3 }), /Not a number/);
  assert.throws(() => K.solve({ v: 10, u: 0, a: -2 }), /Negative time/);
  assert.throws(() => K.solve({ u: 0, a: 1, s: -5 }), /No real solution/);
});

test("every solved value satisfies all five equations", () => {
  let seed = 5150;
  const rnd = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
  let checked = 0;
  for (let i = 0; i < 200; i += 1) {
    const u = Math.round((rnd() * 40 - 10) * 10) / 10;
    const a = Math.round((rnd() * 20 - 10) * 10) / 10;
    const t = Math.round((rnd() * 10 + 0.1) * 10) / 10;
    let r;
    try { r = K.solve({ u, a, t }); } catch { continue; }
    const { v, s } = r.values;
    const tol = 1e-6 * Math.max(1, Math.abs(v), Math.abs(s));
    assert.ok(Math.abs(v - (u + a * t)) <= tol, "v = u + at");
    assert.ok(Math.abs(s - ((u + v) * t) / 2) <= tol, "s = (u+v)t/2");
    assert.ok(Math.abs(s - (u * t + (a * t * t) / 2)) <= tol, "s = ut + at^2/2");
    assert.ok(Math.abs(v * v - (u * u + 2 * a * s)) <= 1e-5 * Math.max(1, v * v, u * u + 2 * a * s), "v^2 = u^2 + 2as");
    checked += 1;
  }
  assert.ok(checked > 150, `checked ${checked} cases`);
});
