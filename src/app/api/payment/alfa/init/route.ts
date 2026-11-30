import { NextResponse } from "next/server";

export async function POST(request: Request) {
  try {
    const { orderId, amountRub, description } = await request.json();

    const userName = process.env.ALFA_API_LOGIN;
    const password = process.env.ALFA_API_PASSWORD;
    const apiUrl = process.env.ALFA_API_URL;

    if (!userName || !password || !apiUrl) {
      return NextResponse.json({ error: "Платёжная система не настроена" }, { status: 503 });
    }

    const amountInKopecks = Math.round(amountRub * 100);

    const bodyParams = new URLSearchParams({
      userName: userName,
      password: password,
      orderNumber: String(orderId),
      amount: amountInKopecks.toString(),
      description: description || `Заказ №${orderId}`,
      returnUrl: `${process.env.NEXT_PUBLIC_SITE_URL}/orders?payment=success`,
      failUrl: `${process.env.NEXT_PUBLIC_SITE_URL}/orders?payment=fail`,
      language: "ru",
    });

    const response = await fetch(`${apiUrl}/register.do`, {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: bodyParams.toString(),
    });

    const text = await response.text();
    let data;
    
    try {
      data = JSON.parse(text);
    } catch (e) {
      console.error("Alfa Bank вернул не JSON:", text);
      return NextResponse.json({ error: "Ошибка формата ответа банка" }, { status: 500 });
    }

    if (data.errorCode && data.errorCode !== "0") {
      console.error("Alfa Bank Error:", data);
      return NextResponse.json({ error: data.errorMessage || "Ошибка банка" }, { status: 400 });
    }

    return NextResponse.json({ paymentUrl: data.formUrl });
    
  } catch (error) {
    console.error("Alfa Bank Exception:", error);
    return NextResponse.json({ error: "Внутренняя ошибка сервера" }, { status: 500 });
  }
}
