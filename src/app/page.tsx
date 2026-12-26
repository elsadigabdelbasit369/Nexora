"use client";

import { useEffect, useState } from "react";
import DonateBox from "@/components/DonateBox";
import type { ResearchItem } from "@/lib/research-store";

export default function HomePage() {
  const [items, setItems] = useState<ResearchItem[]>([]);
  const [message, setMessage] = useState("جارٍ التحميل...");

  useEffect(() => {
    fetch("/api/research")
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((data: ResearchItem[]) => {
        setItems(data);
        setMessage(data.length ? "" : "لا توجد أبحاث منشورة بعد.");
      })
      .catch(() => setMessage("تعذر تحميل الأبحاث."));
  }, []);

  return (
    <main>
      <h1>NEXORA</h1>
      <p>أبحاث في تاريخ السودان وحضارات العالم، تُنشر بعد مراجعة بشرية.</p>
      {message && <p>{message}</p>}
      {items.map((item) => (
        <article key={item.id}>
          <h2>{item.query}</h2>
          <small>
            إعداد: {item.authorName} — مراجعة: {item.reviewedBy}
          </small>
          <p className="report">{item.report}</p>
          <div className="images">
            {item.images.map((i) => (
              <a key={i.imageUrl} href={i.sourceUrl} target="_blank" rel="noreferrer">
                <img src={i.imageUrl} alt={i.title} loading="lazy" />
              </a>
            ))}
          </div>
          <ul>
            {item.sources.map((s) => (
              <li key={s.url}>
                <a href={s.url} target="_blank" rel="noreferrer">{s.title}</a>
              </li>
            ))}
          </ul>
        </article>
      ))}
      <DonateBox />
    </main>
  );
}