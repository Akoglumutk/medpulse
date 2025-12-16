// src/app/api/chat/route.ts
import { NextResponse } from "next/server";
import { GoogleGenerativeAI } from "@google/generative-ai";

export async function POST(req: Request) {
  try {
    const { message, systemPrompt } = await req.json();
    const apiKey = process.env.GOOGLE_API_KEY;

    if (!apiKey) {
      return NextResponse.json(
        { error: "API Key bulunamadı. Lütfen .env dosyasını kontrol et." },
        { status: 500 }
      );
    }

    const genAI = new GoogleGenerativeAI(apiKey);

    // Modeli seçiyoruz: 'gemini-1.5-flash' hem çok hızlı hem de çok kapasitelidir.
    const model = genAI.getGenerativeModel({
      model: "gemini-flash-latest",
      // Gemini'de system prompt'u buraya "systemInstruction" olarak veriyoruz
      systemInstruction: systemPrompt || "Sen yardımcı bir asistansın.",
    });

    // Chat başlatma yerine direkt içerik üretimi (Single-turn) daha basittir
    const result = await model.generateContent(message);
    const response = await result.response;
    const text = response.text();

    return NextResponse.json({
      result: text || "",
    });

  } catch (error: any) {
    console.error("Gemini Hatası:", error);
    return NextResponse.json(
        { error: error.message || "Bir hata oluştu" },
        { status: 500 }
    );
  }
}