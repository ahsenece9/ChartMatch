import { GoogleGenAI, Type, Schema } from "@google/genai";
import { AnalysisResult } from "../types";

// Helper to get client (assumes process.env.API_KEY is available)
const getClient = () => new GoogleGenAI({ apiKey: process.env.API_KEY });

export const identifyChartType = async (base64Image: string): Promise<string> => {
  const ai = getClient();
  
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: 'image/png',
              data: base64Image
            }
          },
          {
            text: "Identify the specific data visualization chart type shown in this image. Return ONLY the chart type name (e.g., Bar Chart, Line Chart, Pie Chart, Scatter Plot, Heatmap). Do not add any other text."
          }
        ]
      }
    });

    const text = response.text;
    return text ? text.trim() : "Bilinmeyen Grafik";
  } catch (error) {
    console.error("Error identifying chart type:", error);
    throw new Error("Grafik türü belirlenemedi.");
  }
};

export const analyzeDataAndFeasibility = async (
  csvSample: string,
  columnTypes: Record<string, string>,
  targetChartType: string
): Promise<AnalysisResult> => {
  const ai = getClient();

  // Create a description of columns like "Price (number), Date (string)"
  const columnTypeDesc = Object.entries(columnTypes)
    .map(([col, type]) => `- ${col}: ${type}`)
    .join('\n');

  const prompt = `
    Elimde bir CSV veri seti var.
    
    Tespit Edilen Sütun Türleri:
    ${columnTypeDesc}

    Örnek Veri (İlk 5 satır):
    ${csvSample}

    Kullanıcı şu grafik türünü oluşturmak istiyor: "${targetChartType}".
    
    UYGULAMA TARAFINDAN DESTEKLENEN GRAFİK TÜRLERİ:
    [
      'BarChart', 'LineChart', 'AreaChart', 'ScatterChart', 'PieChart',
      'RadarChart', 'RadialBarChart', 'FunnelChart', 'ComposedChart',
      'StackedBarChart', 'StackedAreaChart'
    ]

    GÖREV:
    1. UYGUNLUK ANALİZİ (FEASIBILITY):
       - Kullanıcının istediği "${targetChartType}" türü desteklenen listede var mı?
       - Veya desteklenen bir türe dönüştürülebilir mi? (Örn: Donut -> PieChart, Streamgraph -> StackedAreaChart).
       - Veri sütunları bu grafik için uygun mu? (Örn: Sayısal sütun var mı?)
       
    2. KONFİGÜRASYON ÜRETİMİ (ÖNEMLİ):
       - Sadece istenen grafiği değil, bu veri seti ile anlamlı olabilecek **MÜMKÜN OLDUĞUNCA ÇOK SAYIDA (EN AZ 10 ADET)** grafik konfigürasyonu üret.
       - Listemizde 11 farklı grafik türü var. Veri uygunsa hepsini kullanmaya çalış.
       - Eğer 11 türe ulaşamıyorsan, aynı grafik türü için farklı veri sütunlarını (dataKeys) kullanarak varyasyonları çoğalt. (Örn: Hem "Satış" için BarChart, hem "Kâr" için BarChart).
       - Hedef kesinlikle 10 veya daha fazla grafik üretmek.

    KURALLAR:
    1. 'xAxisKey': Genelde 'string' türündeki sütunlar (kategoriler, tarihler). ScatterChart hariç.
    2. 'dataKeys': Sadece 'number' (sayısal) olarak işaretlenmiş sütunları içermeli.
    3. Dil: 'feasibilityReason', 'title' ve 'description' alanlarını mutlaka **TÜRKÇE** yaz.
    4. **ÇOK ÖNEMLİ - BAŞLIK KURALLARI**: 'title' alanı KISA ve NET olmalı (Maksimum 3-6 kelime). ASLA "Bunu seçtim çünkü...", "Daha iyi açıklama:", "Düzeltiyorum:" gibi düşünce süreci metinlerini veya parantez içi açıklamaları başlığa yazma. Sadece "Gelir Dağılımı Grafiği" gibi saf başlık yaz.
    5. 'description' alanı en fazla 1 cümle olsun.

    Aşağıdaki şemaya uygun JSON döndür.
  `;

  const schema: Schema = {
    type: Type.OBJECT,
    properties: {
      isFeasible: {
        type: Type.BOOLEAN,
        description: "İstenen grafik türü (veya mantıklı bir karşılığı) bu veriyle çizilebiliyorsa true.",
      },
      feasibilityReason: {
        type: Type.STRING,
        description: "Uygunluk durumunun TÜRKÇE açıklaması. Eşleştirme yapıldıysa belirt.",
      },
      generatedCharts: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            type: {
              type: Type.STRING,
              enum: [
                'BarChart', 'LineChart', 'AreaChart', 'ScatterChart', 'PieChart', 
                'RadarChart', 'RadialBarChart', 'FunnelChart', 'ComposedChart',
                'StackedBarChart', 'StackedAreaChart'
              ],
            },
            xAxisKey: { type: Type.STRING },
            dataKeys: { 
              type: Type.ARRAY, 
              items: { type: Type.STRING } 
            },
            title: { type: Type.STRING },
            description: { type: Type.STRING },
          },
          required: ["type", "xAxisKey", "dataKeys"],
        },
      },
    },
    required: ["isFeasible", "feasibilityReason", "generatedCharts"],
  };

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: schema,
      },
    });

    const text = response.text;
    if (!text) throw new Error("Yapay zekadan yanıt alınamadı.");

    const result = JSON.parse(text);
    
    return {
      identifiedChartType: targetChartType,
      ...result
    };

  } catch (error) {
    console.error("Error analyzing data:", error);
    throw new Error("Veri analizi yapılamadı.");
  }
};
