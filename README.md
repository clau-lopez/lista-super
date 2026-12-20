# Lista del súper (Cloudflare Workers + KV)

Lista de compras compartida. Frontend estático en `public/`, API en `src/worker.js`,
y la lista guardada en Workers KV (una sola clave `items` con todo el JSON).

## Probar en local
```
npm install
npm run dev        # http://localhost:8787
```

## Deploy
```
npm install
npx wrangler login
npx wrangler kv namespace create LISTA   # copia el id en wrangler.toml
npx wrangler secret put PASSWORD         # opcional pero recomendado: clave compartida
npm run deploy
```
Te devuelve una URL `https://lista-super.<tu-subdominio>.workers.dev`. Compártela con tu pareja.

- Sin `PASSWORD`, cualquiera con el enlace puede editar la lista.
- Cada persona escribe su nombre la primera vez (se guarda en su navegador).
- Se sincroniza consultando cada 3 segundos.
- Limitación: si dos personas guardan en el mismo instante, el último gana. Para dos usuarios es raro.
