import { onRequest } from '../functions/api/contact.js';

/**
 * Worker d'hébergement du site statique Astro.
 *
 * - Les assets de `dist/` sont servis par le binding ASSETS.
 * - `www.gouv-mma.cd` est redirigé en 301 vers `gouv-mma.cd` pour ne garder
 *   qu'une seule URL canonique.
 * - `/api/contact` est traité par la même logique que la Pages Function,
 *   afin de conserver un seul point de vérité pour l'envoi Resend.
 */
export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const pathname = url.pathname.replace(/\/+$/, '') || '/';

    if (url.hostname === 'www.gouv-mma.cd') {
      url.protocol = 'https:';
      url.hostname = 'gouv-mma.cd';
      return Response.redirect(url.toString(), 301);
    }

    if (pathname === '/api/contact') {
      return onRequest({
        request,
        env,
        params: {},
        data: {},
        next: () => env.ASSETS.fetch(request),
        waitUntil: (promise) => ctx.waitUntil(promise),
      });
    }

    return env.ASSETS.fetch(request);
  },
};
