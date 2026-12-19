const NG_UPSTREAM_URL = 'https://data.ng.ac.uk/es/public/_search';

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === '/api/ng' || url.pathname === '/api/ng/') {
      if (request.method === 'OPTIONS') {
        return new Response(null, {
          status: 204,
          headers: {
            Allow: 'GET, POST, OPTIONS',
          },
        });
      }

      if (request.method !== 'GET' && request.method !== 'POST') {
        return Response.json(
          { error: 'Method not allowed' },
          { status: 405, headers: { Allow: 'GET, POST, OPTIONS' } }
        );
      }

      const upstreamUrl = new URL(NG_UPSTREAM_URL);
      upstreamUrl.search = url.search;

      const upstreamHeaders = new Headers({
        Accept: 'application/json',
      });
      const contentType = request.headers.get('content-type');
      if (contentType) {
        upstreamHeaders.set('Content-Type', contentType);
      }

      try {
        // Stream request and response bodies directly without buffering
        const upstreamResponse = await fetch(upstreamUrl.toString(), {
          method: request.method,
          headers: upstreamHeaders,
          body: request.method === 'POST' ? request.body : undefined,
        });

        console.log(
          JSON.stringify({
            event: 'ng_api_proxy',
            method: request.method,
            status: upstreamResponse.status,
          })
        );

        const responseHeaders = new Headers();
        const upstreamContentType = upstreamResponse.headers.get('content-type');
        responseHeaders.set(
          'Content-Type',
          upstreamContentType || 'application/json; charset=utf-8'
        );
        responseHeaders.set('Cache-Control', 'public, max-age=60');

        return new Response(upstreamResponse.body, {
          status: upstreamResponse.status,
          statusText: upstreamResponse.statusText,
          headers: responseHeaders,
        });
      } catch (error) {
        console.error(
          JSON.stringify({
            event: 'ng_api_proxy_error',
            message: error instanceof Error ? error.message : String(error),
          })
        );
        return Response.json(
          { error: 'Upstream National Gallery API request failed' },
          { status: 502 }
        );
      }
    }

    if (env?.ASSETS) {
      return env.ASSETS.fetch(request);
    }

    return new Response('Not Found', { status: 404 });
  },
};
