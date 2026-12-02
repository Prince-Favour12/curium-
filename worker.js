import { DurableObject } from 'cloudflare:workers';

export class WaitlistStore extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    ctx.storage.sql.exec('CREATE TABLE IF NOT EXISTS signups (email TEXT PRIMARY KEY, name TEXT NOT NULL, institution TEXT NOT NULL, created_at TEXT NOT NULL)');
  }
  async fetch(request) {
    const url = new URL(request.url);
    if (request.method === 'POST' && url.pathname === '/signup') {
      let data; try { data = await request.json(); } catch { return Response.json({error:'Invalid request'}, {status:400}); }
      if (!data || typeof data.name !== 'string' || typeof data.email !== 'string' || typeof data.institution !== 'string') return Response.json({error:'Invalid details'}, {status:400});
      const name=data.name.trim(), email=data.email.trim().toLowerCase(), institution=data.institution.trim();
      if (!name || name.length>150 || email.length>254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || institution.length>200) return Response.json({error:'Invalid details'}, {status:400});
      const found=this.ctx.storage.sql.exec('SELECT email FROM signups WHERE email = ?',email).toArray();
      if(found.length) return Response.json({error:'duplicate'}, {status:409});
      this.ctx.storage.sql.exec('INSERT INTO signups (email,name,institution,created_at) VALUES (?,?,?,?)', email,name,institution,new Date().toISOString());
      return Response.json({success:true}, {status:201});
    }
    if(request.method === 'GET' && url.pathname === '/export') {
      return Response.json({signups:this.ctx.storage.sql.exec('SELECT name,email,institution,created_at FROM signups ORDER BY created_at DESC').toArray()},{headers:{'Cache-Control':'no-store'}});
    }
    return new Response('Not found',{status:404});
  }
}
export default {
  async fetch(request,env) {
    const url = new URL(request.url);
    if (url.pathname === '/api/waitlist' && request.method === 'POST') {
      if(request.headers.get('origin') && request.headers.get('origin') !== url.origin) return Response.json({error:'Forbidden'},{status:403});
      if(Number(request.headers.get('content-length') || 0)>4096) return Response.json({error:'Request too large'},{status:413});
      const stub=env.WAITLIST.get(env.WAITLIST.idFromName('curium-waitlist'));
      return stub.fetch(new Request('https://waitlist.internal/signup',request));
    }
    if (url.pathname === '/api/waitlist/export' && request.method === 'GET') {
      if (!env.WAITLIST_ADMIN_TOKEN) return Response.json({error:'Export not configured'}, {status:503});
      if (request.headers.get('Authorization') !== `Bearer ${env.WAITLIST_ADMIN_TOKEN}`) return Response.json({error:'Unauthorized'}, {status:401});
      return env.WAITLIST.get(env.WAITLIST.idFromName('curium-waitlist')).fetch('https://waitlist.internal/export');
    }
    if(url.pathname.startsWith('/api/')) return Response.json({error:'Not found'},{status:404});
    const assetResponse=await env.ASSETS.fetch(request);
    if(assetResponse.status!==404) return assetResponse;
    if((request.method==='GET'||request.method==='HEAD')&&request.headers.get('accept')?.includes('text/html')) return env.ASSETS.fetch(new URL('/index.html',request.url));
    return assetResponse;
  }
};
