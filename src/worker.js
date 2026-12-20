const CATS = ['Frutas y verduras','Panadería','Despensa','Bebidas','Limpieza','Carnes y pescado','Lácteos','Otros'];

const json = (data, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: { 'content-type': 'application/json' } });

function clean(b, partial) {
  const o = {};
  if (!partial || 'text' in b) {
    const t = String(b.text ?? '').trim().slice(0, 100);
    if (!t) return null;
    o.text = t;
  }
  if (!partial || 'cat' in b) o.cat = CATS.includes(b.cat) ? b.cat : 'Otros';
  if (!partial || 'qty' in b) o.qty = Math.min(99, Math.max(1, parseInt(b.qty, 10) || 1));
  if (!partial || 'author' in b) o.author = String(b.author ?? '').trim().slice(0, 40);
  if (!partial || 'done' in b) o.done = b.done ? 1 : 0;
  if (!partial || 'ts' in b) o.ts = Number(b.ts) || Date.now();
  return o;
}

export default {
  async fetch(req, env) {
    // Si defines el secreto PASSWORD, la API exige la clave en x-pass.
    if (env.PASSWORD && req.headers.get('x-pass') !== env.PASSWORD) {
      return json({ error: 'unauthorized' }, 401);
    }
    const m = new URL(req.url).pathname.match(/^\/api\/items(?:\/([\w-]{1,40}))?$/);
    if (!m) return json({ error: 'not found' }, 404);
    const id = m[1];

    // Toda la lista vive en una sola clave de KV.
    const read = async () => (await env.LISTA.get('items', 'json')) || [];
    const write = list => env.LISTA.put('items', JSON.stringify(list));

    try {
      if (!id && req.method === 'GET') {
        return json((await read()).sort((a, b) => a.ts - b.ts));
      }
      if (id && req.method === 'PUT') {
        const o = clean(await req.json(), false);
        if (!o) return json({ error: 'text required' }, 400);
        const list = (await read()).filter(i => i.id !== id);
        list.push({ id, ...o, done: !!o.done });
        await write(list);
        return json({ ok: true });
      }
      if (id && req.method === 'PATCH') {
        const o = clean(await req.json(), true);
        const list = await read();
        const it = list.find(i => i.id === id);
        if (it) {
          for (const k of ['qty', 'done', 'text', 'cat']) if (k in o) it[k] = k === 'done' ? !!o[k] : o[k];
          await write(list);
        }
        return json({ ok: true });
      }
      if (id && req.method === 'DELETE') {
        await write((await read()).filter(i => i.id !== id));
        return json({ ok: true });
      }
      return json({ error: 'method not allowed' }, 405);
    } catch (e) {
      return json({ error: 'bad request' }, 400);
    }
  },
};
