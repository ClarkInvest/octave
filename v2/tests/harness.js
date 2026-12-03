/* Petit harnais de tests qui tourne dans le navigateur, sans rien installer. */
const cases = [];

export function test(name, fn) { cases.push({ name, fn }); }

export function eq(actual, expected, msg) {
  const a = JSON.stringify(actual), e = JSON.stringify(expected);
  if (a !== e) throw new Error((msg ? msg + ' : ' : '') + 'obtenu ' + a + ', attendu ' + e);
}

export function ok(cond, msg) { if (!cond) throw new Error(msg || 'condition fausse'); }

export function fakeStorage() {
  const m = new Map();
  return {
    getItem: (k) => (m.has(k) ? m.get(k) : null),
    setItem: (k, v) => { m.set(k, String(v)); },
    removeItem: (k) => { m.delete(k); },
    clear: () => m.clear(),
    get length() { return m.size; }
  };
}

export function failLoad(file, err) {
  cases.push({ name: 'chargement de ' + file, fn: () => { throw err; } });
}

export async function run(out) {
  let pass = 0, fail = 0;
  for (const c of cases) {
    const li = document.createElement('li');
    try { await c.fn(); pass++; li.className = 'ok'; li.textContent = '✓ ' + c.name; }
    catch (e) { fail++; li.className = 'ko'; li.textContent = '✗ ' + c.name + ' — ' + e.message; console.error(c.name, e); }
    out.appendChild(li);
  }
  return { pass, fail };
}
