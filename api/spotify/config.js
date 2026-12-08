module.exports = async function handler(_req, res) {
  const clientId = String(process.env.SPOTIFY_CLIENT_ID || '').trim();
  const payload = JSON.stringify({ ok: true, clientId: clientId, configured: !!clientId });
  if (typeof res.writeHead === 'function') {
    res.writeHead(200, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' });
    res.end(payload);
    return;
  }
  res.statusCode = 200;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(payload);
};
