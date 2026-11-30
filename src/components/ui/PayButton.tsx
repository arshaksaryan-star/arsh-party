"use client";

import { useState } from "react";

type Props = {
  orderId: string;
  amountRub: number;
  description: string;
  className?: string;
  label?: string;
};

export function PayButton({ orderId, amountRub, description, className, label = "Оплатить онлайн" }: Props) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handlePay() {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/payment/alfa/init", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderId, amountRub, description }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Ошибка создания платежа");
      if (data.paymentUrl) {
        window.location.href = data.paymentUrl;
      } else {
        throw new Error("Банк не вернул ссылку на оплату");
      }
    } catch (e: any) {
      console.error(e);
      setError(e.message || "Не удалось создать платёж");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className={className}>
      <button
        onClick={handlePay}
        disabled={loading}
        style={{
          padding: "12px 24px",
          background: "#ef3124",
          color: "#fff",
          border: "none",
          borderRadius: "8px",
          fontSize: "16px",
          cursor: loading ? "wait" : "pointer",
          opacity: loading ? 0.7 : 1,
        }}
      >
        {loading ? "Создаём платёж..." : label}
      </button>
      {error && <p style={{ color: "red", marginTop: "8px", fontSize: "14px" }}>{error}</p>}
    </div>
  );
}
