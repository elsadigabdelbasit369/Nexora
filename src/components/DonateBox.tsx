"use client";

import { useState } from "react";

const METHODS = [
  {
    id: "bok",
    label: "بنكك",
    field: "رقم الحساب (بنك الخرطوم)",
    value: "3370082",
    note: "باسم: الصادق",
  },
  {
    id: "binance",
    label: "Binance",
    field: "Binance ID (UID)",
    value: "1000766899",
    note: "التحويل من داخل Binance إلى هذا المعرّف.",
  },
  {
    id: "okx",
    label: "OKX",
    field: "OKX UID",
    value: "313168054588728780",
    note: "التحويل من داخل OKX إلى هذا المعرّف.",
  },
] as const;

export default function DonateBox() {
  const [selected, setSelected] = useState<(typeof METHODS)[number]>(METHODS[0]);
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(selected.value);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // المتصفح منع النسخ: يبقى الرقم ظاهراً للنسخ اليدوي
    }
  }

  return (
    <section
      dir="rtl"
      style={{
        maxWidth: 360,
        margin: "24px auto",
        padding: 20,
        border: "1px solid #ccc",
        borderRadius: 12,
        textAlign: "center",
      }}
    >
      <h2>ادعم NEXORA</h2>
      <p>اختر طريقة التبرع:</p>

      <div style={{ display: "flex", gap: 8, justifyContent: "center" }}>
        {METHODS.map((m) => (
          <button
            key={m.id}
            type="button"
            aria-pressed={m.id === selected.id}
            onClick={() => {
              setSelected(m);
              setCopied(false);
            }}
            style={{
              padding: "8px 14px",
              borderRadius: 8,
              border: "1px solid #0a7",
              background: m.id === selected.id ? "#0a7" : "transparent",
              color: m.id === selected.id ? "#fff" : "inherit",
            }}
          >
            {m.label}
          </button>
        ))}
      </div>

      <p>{selected.field}</p>
      <p
        dir="ltr"
        style={{ fontSize: 22, fontWeight: "bold", wordBreak: "break-all" }}
      >
        {selected.value}
      </p>
      <button type="button" onClick={copy} style={{ padding: "8px 20px" }}>
        {copied ? "تم النسخ ✓" : "نسخ"}
      </button>
      <p style={{ fontSize: 13 }}>{selected.note}</p>
      <p style={{ fontSize: 13 }}>لا ينشر الموقع أسماء المتبرعين ولا مبالغهم.</p>
    </section>
  );
}