// Supabase Edge Function. Each pending database row has a one-time token.
// The caller cannot supply an image, bucket or destination path.
const bucket = encodeURIComponent('Portfolio Drawboards');
const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function response(status: number, result: string) {
  return Response.json({ result }, { status });
}

Deno.serve(async (req: Request) => {
  const id = req.headers.get('x-drawing-id') ?? '';
  const token = req.headers.get('x-upload-token') ?? '';
  if (req.method !== 'POST' || !uuid.test(id) || !uuid.test(token)) {
    return response(403, 'unauthorized');
  }

  try {
    const base = Deno.env.get('SUPABASE_URL');
    const key = JSON.parse(Deno.env.get('SUPABASE_SECRET_KEYS') || '{}').default
      || Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
    if (!base || !key) return response(500, 'missing_configuration');
    const headers = new Headers({ apikey: key });
    if (!key.startsWith('sb_secret_')) headers.set('Authorization', 'Bearer ' + key);

    const pending = await fetch(
      base + '/rest/v1/drawboard_uploads?select=upload_token,drawboard_entries(image_url)&drawing_id=eq.' + id,
      { headers }
    );
    if (!pending.ok) return response(502, 'queue_read_failed');
    const [job] = await pending.json();
    if (!job || job.upload_token !== token) return response(403, 'unauthorized');

    const url = job.drawboard_entries?.image_url;
    if (typeof url !== 'string' || !url.startsWith('data:image/png;base64,') || url.length > 850000) {
      return response(422, 'invalid_png');
    }
    const png = Uint8Array.from(atob(url.slice(22)), c => c.charCodeAt(0));
    const path = bucket + '/' + id + '.png';
    const object = base + '/storage/v1/object/';
    const uploadHeaders = new Headers(headers);
    uploadHeaders.set('Content-Type', 'image/png');
    uploadHeaders.set('x-upsert', 'false');
    const upload = await fetch(object + path, {
      method: 'POST', headers: uploadHeaders, body: png,
    });
    // A retry may find the object written by an earlier run whose response was lost.
    const result = await upload.json().catch(() => ({}));
    if (!upload.ok && upload.status !== 409 && result.error !== 'Duplicate' && result.statusCode != 409) {
      return response(502, 'storage_upload_failed');
    }
    const download = await fetch(object + 'authenticated/' + path, { headers });
    if (!download.ok) return response(502, 'verification_failed');
    const copy = new Uint8Array(await download.arrayBuffer());
    if (copy.length !== png.length || !png.every((byte, i) => byte === copy[i])) {
      return response(409, 'content_mismatch');
    }
    return response(200, 'verified');
  } catch {
    return response(502, 'sync_error');
  }
});
