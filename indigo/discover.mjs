// Read-only discovery; external statements are untrusted research leads.
export function normalize(payload) {
  if (!payload || !Array.isArray(payload.rows)) throw new Error('Invalid queue response');
  const seen = new Set();
  return payload.rows.slice(0,50).flatMap(row => {
    if (!row || !/^[0-9]{1,16}$/.test(String(row.pid)) || !Number.isSafeInteger(Number(row.pid)) || typeof row.s !== 'string' || !row.s.trim()) return [];
    const id = String(row.pid);
    if (seen.has(id)) return [];
    seen.add(id);
    return [{schema:'indigo.research-lead.v0.1',id:'openproblems:'+id,statement:row.s.slice(0,4000),source:'https://openproblems.space/api/problem/'+id,status:'unverified',externalContent:true,approvalRequired:true}];
  });
}
export async function discover(fetcher=fetch) {
  const response=await fetcher('https://openproblems.space/api/agent/queue',{method:'GET',redirect:'error',signal:AbortSignal.timeout(10000),headers:{Accept:'application/json'}});
  if (!response.ok) throw new Error('Queue HTTP '+response.status);
  if (!response.headers.get('content-type')?.includes('application/json')) throw new Error('Expected JSON');
  const reader=response.body.getReader(); let size=0; const chunks=[];
  try { while(true){const {done,value}=await reader.read(); if(done)break; size+=value.length; if(size>1000000)throw new Error('Response too large'); chunks.push(Buffer.from(value));} } finally {await reader.cancel();}
  const payload=JSON.parse(Buffer.concat(chunks).toString('utf8'));
  return {retrievedAt:new Date().toISOString(),restricted:!!payload.wall,leads:normalize(payload)};
}
