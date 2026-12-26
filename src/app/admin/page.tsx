"use client";

import { useState } from "react";
import type { ResearchItem, ResearchStatus } from "@/lib/research-store";

export default function AdminPage() {
  const [secret, setSecret] = useState("");
  const [query, setQuery] = useState("");
  const [scope, setScope] = useState("sudan-core");
  const [items, setItems] = useState<ResearchItem[]>([]);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function call(url: string, body?: unknown) {
    const res = await fetch(url, {
      method: body ? "POST" : "GET",
      headers: {
        Authorization: `Bearer ${secret}`,
        "Content-Type": "application/json",
      },
      body: body ? JSON.stringify(body) : undefined,
      cache: "no-store",
    });
    const data = await res.json().catch(() => null);
    if (!res.ok) throw new Error(data?.error ?? `خطأ ${res.status}`);
    return data;
  }

  async function run(action: () => Promise<unknown>, done: string) {
    setBusy(true);
    setMessage("جارٍ التنفيذ...");
    try {
      await action();
      setMessage(done);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "حدث خطأ");
    } finally {
      setBusy(false);
    }
  }

  // ملاحظة: القراءة العامة تُرجع المعتمد فقط إذا كان السر خاطئاً
  const load = async () => setItems(await call("/api/research"));

  const edit = (id: string, patch: Partial<ResearchItem>) =>
    setItems((list) => list.map((i) => (i.id === id ? { ...i, ...patch } : i)));

  const toggle = (list: string[], url: string) =>
    list.includes(url) ? list.filter((u) => u !== url) : [...list, url];

  const review = (item: ResearchItem, status: ResearchStatus) =>
    run(async () => {
      await call("/api/research/review", {
        id: item.id,
        status,
        report: item.report,
        selectedImageUrls: item.selectedImageUrls,
        selectedSourceUrls: item.selectedSourceUrls,
      });
      await load();
    }, "تم الحفظ");

  return (
    <main>
      <h1>لوحة التحكم</h1>
      <input
        type="password"
        placeholder="كلمة سر المسؤول"
        value={secret}
        onChange={(e) => setSecret(e.target.value)}
      />
      <button disabled={busy} onClick={() => run(load, "تم التحميل")}>
        عرض الأبحاث
      </button>

      <h2>بحث جديد</h2>
      <input
        placeholder="موضوع البحث"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
      />
      <select value={scope} onChange={(e) => setScope(e.target.value)}>
        <option value="sudan-core">السودان</option>
        <option value="global">العالم</option>
      </select>
      <button
        disabled={busy}
        onClick={() =>
          run(async () => {
            await call("/api/research", { query, scope });
            await load();
          }, "تم إنشاء البحث وهو بانتظار المراجعة")
        }
      >
        ابدأ البحث
      </button>
      <p role="status">{message}</p>

      {items.map((item) => (
        <article key={item.id}>
          <h3>{item.query} — {item.status}</h3>
          <textarea
            value={item.report}
            onChange={(e) => edit(item.id, { report: e.target.value })}
          />
          <p>اختر الصور التي تملك حق نشرها:</p>
          <div className="images">
            {item.images.map((i) => (
              <label key={i.imageUrl}>
                <img src={i.imageUrl} alt={i.title} />
                <input
                  type="checkbox"
                  checked={item.selectedImageUrls.includes(i.imageUrl)}
                  onChange={() =>
                    edit(item.id, {
                      selectedImageUrls: toggle(item.selectedImageUrls, i.imageUrl),
                    })
                  }
                />
                <a href={i.sourceUrl} target="_blank" rel="noreferrer">المصدر</a>
              </label>
            ))}
          </div>
          {item.sources.map((s) => (
            <div key={s.url}>
              <input
                type="checkbox"
                checked={item.selectedSourceUrls.includes(s.url)}
                onChange={() =>
                  edit(item.id, {
                    selectedSourceUrls: toggle(item.selectedSourceUrls, s.url),
                  })
                }
              />
              <a href={s.url} target="_blank" rel="noreferrer">{s.title}</a>
            </div>
          ))}
          <button disabled={busy} onClick={() => review(item, "APPROVED")}>اعتماد</button>
          <button disabled={busy} onClick={() => review(item, "REJECTED")}>رفض</button>
        </article>
      ))}
    </main>
  );
}