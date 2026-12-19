import type { DrawboardEntry, InquiryFormData } from '../types/portfolio';

interface DrawingRow {
  id: string;
  author: string;
  image_url: string;
  created_at: string;
}

const PAGE_SIZE = 24;

export function createPortfolioDatabase(url?: string, key?: string) {
  const base = url?.trim().replace(/\/+$/, '');
  const apiKey = key?.trim();
  const configured = Boolean(base && apiKey && !apiKey.startsWith('sb_secret_'));

  async function request(path: string, payload?: object) {
    if (!configured || !apiKey) throw new Error('Supabase is unavailable.');
    const response = await fetch(`${base}/rest/v1/${path}`, {
      method: payload ? 'POST' : 'GET',
      headers: { apikey: apiKey, 'Content-Type': 'application/json' },
      body: payload ? JSON.stringify(payload) : undefined,
      signal: AbortSignal.timeout(15000),
      cache: 'no-store',
    });
    if (!response.ok) throw new Error(`Supabase returned ${response.status}`);
    return response.json();
  }

  async function loadDrawings(before?: { created_at: string; id: string }) {
    const query = new URLSearchParams({
      select: 'id,author,image_url,created_at',
      order: 'created_at.desc,id.desc',
      limit: String(PAGE_SIZE + 1),
    });
    if (before) {
      const { created_at, id } = before;
      query.set('or', `(created_at.lt.${created_at},and(created_at.eq.${created_at},id.lt.${id}))`);
    }
    const rows: DrawingRow[] = await request(`drawboard_entries?${query}`);
    const entries: DrawboardEntry[] = rows.slice(0, PAGE_SIZE)
      .filter(row => row.image_url.startsWith('data:image/png;base64,'))
      .map(row => ({
        id: row.id, author: row.author, dataUrl: row.image_url,
        createdAt: row.created_at.slice(0, 10),
      }));
    const last = rows[PAGE_SIZE - 1];
    return {
      entries,
      next: rows.length > PAGE_SIZE ? { created_at: last.created_at, id: last.id } : undefined,
    };
  }

  async function postDrawing(id: string, author: string, dataUrl: string): Promise<DrawboardEntry> {
    const created = await request('rpc/portfolio_post_drawing', {
      p_id: id, p_author: author, p_image: dataUrl,
    });
    if (typeof created !== 'string' || !Number.isFinite(Date.parse(created))) {
      throw new Error('Drawing was not confirmed.');
    }
    return { id, author, dataUrl, createdAt: created.slice(0, 10) };
  }

  async function requestCall(id: string, data: InquiryFormData) {
    const savedId = await request('rpc/portfolio_request_call', {
      p_id: id, p_name: data.name.trim(), p_email: data.email.trim(),
      p_role: data.role.trim(), p_message: data.message.trim(),
    });
    if (savedId !== id) throw new Error('Request was not confirmed.');
  }

  return { configured, loadDrawings, postDrawing, requestCall };
}

export const database = createPortfolioDatabase(
  import.meta.env?.VITE_SUPABASE_URL,
  import.meta.env?.VITE_SUPABASE_ANON_KEY,
);
