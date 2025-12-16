// src/lib/pdfLoader.ts

export async function getTextFromPDF(file: File): Promise<string> {
  // Kütüphaneyi dinamik olarak al
  const pdfjsLib = await import("pdfjs-dist");

  // --- DÜZELTME BURADA ---
  // 1. "cdnjs" yerine sürümleri daha iyi yöneten "unpkg" kullanıyoruz.
  // 2. Uzantıyı ".min.js" yerine ".min.mjs" yapıyoruz (Modern Worker).
  // 3. Başına "https:" ekleyerek güvenli bağlantıyı zorluyoruz.
  pdfjsLib.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@${pdfjsLib.version}/build/pdf.worker.min.mjs`;

  // Dosyayı ArrayBuffer'a çevir
  const arrayBuffer = await file.arrayBuffer();
  
  // PDF'i yükle
  const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
  
  let fullText = "";

  // Sayfa sayfa gez
  for (let i = 1; i <= pdf.numPages; i++) {
    const page = await pdf.getPage(i);
    const textContent = await page.getTextContent();
    
    // Type hatasını önlemek için (any) kullanımı
    const pageText = textContent.items
      .map((item: any) => item.str)
      .join(" ");
      
    fullText += `--- Sayfa ${i} ---\n${pageText}\n\n`;
  }

  return fullText;
}