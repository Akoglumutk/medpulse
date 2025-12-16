"use client";

import React, { useEffect, useRef, useState } from "react";
import mermaid from "mermaid";

interface MermaidChartProps {
  chart: string;
}

export default function MermaidChart({ chart }: MermaidChartProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [svg, setSvg] = useState<string>("");

  useEffect(() => {
    // Mermaid'i Dark Tema ile başlat
    mermaid.initialize({
      startOnLoad: false,
      theme: "dark", // KRİTİK DEĞİŞİKLİK
      themeVariables: {
        darkMode: true,
        background: "#1e293b", // Slate 800
        primaryColor: "#6366f1", // Indigo
        lineColor: "#cbd5e1", // Light Grey
        textColor: "#f1f5f9", // White
      },
      fontFamily: "ui-sans-serif, system-ui, sans-serif",
    });

    const renderChart = async () => {
      if (ref.current && chart) {
        try {
          const id = `mermaid-${Math.random().toString(36).substr(2, 9)}`;
          const { svg } = await mermaid.render(id, chart);
          setSvg(svg);
        } catch (error) {
          console.error("Mermaid Render Hatası:", error);
          setSvg(`<div class="text-red-400 p-4 border border-red-900 bg-red-900/20 rounded">Grafik oluşturulamadı.</div>`);
        }
      }
    };

    renderChart();
  }, [chart]);

  return (
    // Container Dark
    <div 
      ref={ref} 
      className="w-full overflow-x-auto p-8 bg-slate-800 rounded-xl shadow-inner border border-slate-700 flex justify-center min-h-[400px]"
    >
      <div dangerouslySetInnerHTML={{ __html: svg }} className="w-full flex justify-center" />
    </div>
  );
}