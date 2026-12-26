import { getDbPool } from "@/lib/db";
import type { ResearchScope } from "@/lib/config";

export const CONTROLLER_NAME = "Elsadig";
export const DEFAULT_AUTHOR_NAME = "باحث NEXORA";

export type ResearchStatus = "PENDING" | "APPROVED" | "REJECTED";
export type ResearchImage = {
  title: string;
  imageUrl: string;
  sourceUrl: string;
};
export type ResearchSource = { title: string; url: string };
export type ResearchItem = {
  id: string;
  query: string;
  scope: ResearchScope;
  report: string;
  authorName: string;
  reviewedBy: string;
  sources: ResearchSource[];
  images: ResearchImage[];
  selectedImageUrls: string[];
  selectedSourceUrls: string[];
  status: ResearchStatus;
  reviewNote?: string;
  createdAt: string;
};

let schema: Promise<unknown> | undefined;

/** ينشئ الجدول تلقائياً عند أول استخدام */
async function db() {
  const pool = getDbPool();
  schema ??= pool
    .query(
      `CREATE TABLE IF NOT EXISTS research_items (
         id TEXT PRIMARY KEY,
         status TEXT NOT NULL,
         created_at TIMESTAMPTZ NOT NULL,
         data JSONB NOT NULL
       )`
    )
    .catch((error: unknown) => {
      schema = undefined;
      throw error;
    });
  await schema;
  return pool;
}

export async function getResearch(): Promise<ResearchItem[]> {
  const pool = await db();
  const res = await pool.query(
    "SELECT data FROM research_items ORDER BY created_at DESC LIMIT 100"
  );
  return res.rows.map((row: { data: ResearchItem }) => row.data);
}

export async function createResearchItem(item: ResearchItem): Promise<void> {
  const pool = await db();
  await pool.query(
    "INSERT INTO research_items (id, status, created_at, data) VALUES ($1, $2, $3, $4)",
    [item.id, item.status, item.createdAt, JSON.stringify(item)]
  );
}

export async function updateResearchReview(input: {
  id: string;
  status: ResearchStatus;
  report?: string;
  reviewNote?: string;
  selectedImageUrls?: string[];
  selectedSourceUrls?: string[];
}): Promise<ResearchItem | null> {
  const pool = await db();
  const res = await pool.query("SELECT data FROM research_items WHERE id = $1", [
    input.id,
  ]);
  const current = res.rows[0]?.data as ResearchItem | undefined;
  if (!current) return null;

  const imageUrls = new Set(current.images.map((i) => i.imageUrl));
  const sourceUrls = new Set(current.sources.map((s) => s.url));

  const updated: ResearchItem = {
    ...current,
    status: input.status,
    report: input.report ?? current.report,
    reviewNote: input.reviewNote ?? current.reviewNote,
    reviewedBy: CONTROLLER_NAME,
    selectedImageUrls:
      input.selectedImageUrls?.filter((u) => imageUrls.has(u)) ??
      current.selectedImageUrls,
    selectedSourceUrls:
      input.selectedSourceUrls?.filter((u) => sourceUrls.has(u)) ??
      current.selectedSourceUrls,
  };

  await pool.query(
    "UPDATE research_items SET status = $2, data = $3 WHERE id = $1",
    [updated.id, updated.status, JSON.stringify(updated)]
  );
  return updated;
}