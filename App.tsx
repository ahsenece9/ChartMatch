import React, { useState } from 'react';
import { FileUpload } from './components/FileUpload';
import { ChartRenderer } from './components/ChartRenderer';
import { identifyChartType, analyzeDataAndFeasibility } from './services/geminiService';
import { readFileAsBase64, readFileAsText, parseCSV, detectColumnTypes } from './utils/csvHelper';
import { AnalysisResult, DataRow } from './types';
import { Activity, AlertCircle, CheckCircle, Loader2, Search, Info } from 'lucide-react';

const App: React.FC = () => {
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [csvFile, setCsvFile] = useState<File | null>(null);
  
  const [loading, setLoading] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string>("");
  const [error, setError] = useState<string | null>(null);
  
  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null);
  const [chartData, setChartData] = useState<DataRow[]>([]);

  const handleAnalyze = async () => {
    if (!imageFile || !csvFile) {
      setError("Lütfen hem resim hem de CSV dosyası yükleyiniz.");
      return;
    }

    setLoading(true);
    setError(null);
    setAnalysisResult(null);
    setChartData([]);

    try {
      // Step 1: Parse CSV locally first to ensure it's valid
      setStatusMessage("CSV verisi okunuyor...");
      const csvText = await readFileAsText(csvFile);
      const parsedData = parseCSV(csvText);
      
      if (parsedData.length === 0) {
        throw new Error("CSV dosyası boş veya hatalı formatta.");
      }
      setChartData(parsedData);
      
      // Analyze types
      const columnTypes = detectColumnTypes(parsedData);
      console.log("Detected Column Types:", columnTypes);

      // Take a sample of the CSV for the AI (header + 5 rows)
      const csvLines = csvText.split('\n');
      const csvSample = csvLines.slice(0, 6).join('\n');

      // Step 2: Identify Image Chart Type
      setStatusMessage("Resimdeki grafik türü analiz ediliyor...");
      const base64Image = await readFileAsBase64(imageFile);
      const identifiedType = await identifyChartType(base64Image);
      
      setStatusMessage(`Tespit edilen tür: ${identifiedType}. Veri uyumluluğu kontrol ediliyor...`);

      // Step 3: Check Feasibility and Generate Configs
      const result = await analyzeDataAndFeasibility(csvSample, columnTypes, identifiedType);
      
      setAnalysisResult(result);

    } catch (err: any) {
      setError(err.message || "Bir hata oluştu.");
      console.error(err);
    } finally {
      setLoading(false);
      setStatusMessage("");
    }
  };

  const getFeasibilityStatus = () => {
    if (!analysisResult) return null;
    
    if (analysisResult.isFeasible) {
      return {
        style: 'bg-green-50 border-green-200 text-green-800',
        icon: <CheckCircle className="w-8 h-8 mr-4 flex-shrink-0 mt-0.5" />,
        title: "Veri Uyumu Başarılı"
      };
    } else if (analysisResult.generatedCharts.length > 0) {
       // Not perfectly feasible (exact match) but we have alternatives
       return {
        style: 'bg-blue-50 border-blue-200 text-blue-800',
        icon: <Info className="w-8 h-8 mr-4 flex-shrink-0 mt-0.5" />,
        title: "Alternatif Grafikler Oluşturuldu"
      };
    } else {
      return {
        style: 'bg-orange-50 border-orange-200 text-orange-800',
        icon: <AlertCircle className="w-8 h-8 mr-4 flex-shrink-0 mt-0.5" />,
        title: "Veri Uyumu Sağlanamadı"
      };
    }
  };

  const status = getFeasibilityStatus();

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans pb-20">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center">
          <Activity className="h-6 w-6 text-indigo-600 mr-2" />
          <h1 className="text-xl font-bold text-slate-800">ChartMatch AI</h1>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {/* Intro */}
        <div className="mb-8 text-center sm:text-left">
          <h2 className="text-3xl font-bold text-slate-900 mb-2">Görsel ve Veri Analizi</h2>
          <p className="text-slate-600 max-w-2xl">
            Bir grafik resmi ve veri setinizi (CSV) yükleyin. Yapay zeka resimdeki grafik türünü belirlesin ve verinizle bu grafiği (veya alternatiflerini) oluşturup oluşturamayacağını test etsin.
          </p>
        </div>

        {/* Upload Section */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
            <h3 className="font-semibold text-lg mb-4 flex items-center">
              <span className="bg-indigo-100 text-indigo-700 w-6 h-6 rounded-full flex items-center justify-center text-xs mr-2">1</span>
              Hedef Resim
            </h3>
            <FileUpload 
              label="Örnek grafik resmini yükle" 
              accept="image/*" 
              file={imageFile} 
              onFileSelect={setImageFile} 
              icon="image"
            />
          </div>

          <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
            <h3 className="font-semibold text-lg mb-4 flex items-center">
              <span className="bg-indigo-100 text-indigo-700 w-6 h-6 rounded-full flex items-center justify-center text-xs mr-2">2</span>
              Veri Seti (CSV)
            </h3>
            <FileUpload 
              label="Veri setini yükle (.csv)" 
              accept=".csv" 
              file={csvFile} 
              onFileSelect={setCsvFile} 
              icon="csv"
            />
          </div>
        </div>

        {/* Action Bar */}
        <div className="flex flex-col items-center justify-center mb-12 space-y-4">
          <button
            onClick={handleAnalyze}
            disabled={loading || !imageFile || !csvFile}
            className={`
              flex items-center justify-center px-8 py-4 rounded-full text-lg font-bold shadow-lg transition-all transform hover:scale-105
              ${loading || !imageFile || !csvFile 
                ? 'bg-slate-300 text-slate-500 cursor-not-allowed' 
                : 'bg-indigo-600 text-white hover:bg-indigo-700 hover:shadow-indigo-200'}
            `}
          >
            {loading ? (
              <>
                <Loader2 className="animate-spin mr-2 h-5 w-5" />
                Analiz Ediliyor...
              </>
            ) : (
              "Analiz Et ve Oluştur"
            )}
          </button>
          
          {statusMessage && (
            <p className="text-sm text-indigo-600 animate-pulse font-medium">
              {statusMessage}
            </p>
          )}

          {error && (
            <div className="flex items-center text-red-600 bg-red-50 px-4 py-2 rounded-lg border border-red-100">
              <AlertCircle className="w-5 h-5 mr-2" />
              {error}
            </div>
          )}
        </div>

        {/* Results Section */}
        {analysisResult && status && (
          <div className="animate-fade-in-up space-y-6">
            
            {/* Identified Type Card */}
            <div className="bg-gradient-to-r from-indigo-500 to-purple-600 rounded-2xl p-6 text-white shadow-lg flex items-center justify-between">
              <div className="flex items-center">
                <div className="p-3 bg-white/20 rounded-full mr-4">
                  <Search className="w-8 h-8 text-white" />
                </div>
                <div>
                  <h3 className="text-indigo-100 text-sm font-medium uppercase tracking-wider">Tespit Edilen Grafik Türü</h3>
                  <p className="text-3xl font-bold">{analysisResult.identifiedChartType}</p>
                </div>
              </div>
            </div>

            {/* Feasibility Alert */}
            <div className={`p-6 rounded-xl border flex items-start shadow-sm ${status.style}`}>
              {status.icon}
              <div>
                <h4 className="font-bold text-xl mb-2">
                  {status.title}
                </h4>
                <p className="text-base opacity-90 leading-relaxed">{analysisResult.feasibilityReason}</p>
              </div>
            </div>

            {/* Charts Grid */}
            {analysisResult.generatedCharts.length > 0 && (
              <div className="mt-8">
                <div className="flex items-center mb-6">
                   <h3 className="text-2xl font-bold text-slate-800">
                    {analysisResult.isFeasible ? "Oluşturulan Grafikler" : "Alternatif Görselleştirmeler"}
                   </h3>
                </div>
                
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                  {analysisResult.generatedCharts.map((config, idx) => (
                    <ChartRenderer 
                      key={idx} 
                      config={config} 
                      data={chartData} 
                    />
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
};

export default App;
