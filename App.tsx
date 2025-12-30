
import React, { useState, useCallback } from 'react';
import { analyzeShortage } from './services/geminiService';
import { ShortageAnalysis, AnalysisStatus } from './types';
import ChartSection from './components/ChartSection';

const App: React.FC = () => {
  const [medicine, setMedicine] = useState('');
  const [status, setStatus] = useState<AnalysisStatus>(AnalysisStatus.IDLE);
  const [result, setResult] = useState<ShortageAnalysis | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!medicine.trim()) return;

    setStatus(AnalysisStatus.LOADING);
    setError(null);
    try {
      const data = await analyzeShortage(medicine);
      setResult(data);
      setStatus(AnalysisStatus.SUCCESS);
    } catch (err) {
      console.error(err);
      setError('Failed to analyze shortage. Please ensure you have a valid API key and try again.');
      setStatus(AnalysisStatus.ERROR);
    }
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'Critical': return 'bg-red-100 text-red-700 border-red-200';
      case 'High': return 'bg-orange-100 text-orange-700 border-orange-200';
      case 'Moderate': return 'bg-yellow-100 text-yellow-700 border-yellow-200';
      case 'Low': return 'bg-green-100 text-green-700 border-green-200';
      default: return 'bg-slate-100 text-slate-700 border-slate-200';
    }
  };

  return (
    <div className="min-h-screen pb-12">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-10 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-indigo-600 p-2 rounded-lg">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
              </svg>
            </div>
            <h1 className="text-xl font-bold text-slate-900 tracking-tight">MedShortage <span className="text-indigo-600 font-normal">Insight</span></h1>
          </div>
          <div className="hidden md:flex items-center gap-4 text-sm font-medium text-slate-500">
            <span className="bg-emerald-50 text-emerald-700 px-2 py-1 rounded text-xs border border-emerald-100 uppercase tracking-wider">Live Analysis System</span>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8">
        {/* Search Bar */}
        <div className="max-w-3xl mx-auto mb-12">
          <div className="text-center mb-8">
            <h2 className="text-3xl font-extrabold text-slate-900 sm:text-4xl">
              Understand Why Medicines Go Out of Stock
            </h2>
            <p className="mt-3 text-lg text-slate-600">
              Input a medication name to analyze supply chain disruptions, seasonal demand shifts, and regulatory bottlenecks.
            </p>
          </div>
          <form onSubmit={handleSearch} className="flex gap-2">
            <div className="relative flex-grow">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <svg className="h-5 w-5 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </div>
              <input
                type="text"
                className="block w-full pl-11 pr-4 py-4 bg-white border border-slate-300 rounded-2xl text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition shadow-lg shadow-indigo-100"
                placeholder="Enter medicine name (e.g., Amoxicillin, Adderall, Ozempic)..."
                value={medicine}
                onChange={(e) => setMedicine(e.target.value)}
                disabled={status === AnalysisStatus.LOADING}
              />
            </div>
            <button
              type="submit"
              disabled={status === AnalysisStatus.LOADING || !medicine.trim()}
              className="bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 text-white font-bold py-4 px-8 rounded-2xl shadow-lg shadow-indigo-200 transition-all flex items-center gap-2"
            >
              {status === AnalysisStatus.LOADING ? (
                <>
                  <svg className="animate-spin h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Analyzing...
                </>
              ) : (
                'Diagnose'
              )}
            </button>
          </form>
        </div>

        {/* Loading State */}
        {status === AnalysisStatus.LOADING && (
          <div className="flex flex-col items-center justify-center py-20 space-y-4">
            <div className="flex gap-2">
              <div className="w-3 h-3 bg-indigo-600 rounded-full animate-bounce" style={{ animationDelay: '0s' }}></div>
              <div className="w-3 h-3 bg-indigo-600 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
              <div className="w-3 h-3 bg-indigo-600 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
            </div>
            <p className="text-slate-500 font-medium">Connecting to global pharma supply chains...</p>
          </div>
        )}

        {/* Error State */}
        {error && (
          <div className="max-w-2xl mx-auto p-4 bg-red-50 border border-red-100 rounded-xl flex items-start gap-3">
            <svg className="h-6 w-6 text-red-500 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
            <div>
              <h3 className="text-red-800 font-bold">Analysis Interrupted</h3>
              <p className="text-red-700 text-sm mt-1">{error}</p>
            </div>
          </div>
        )}

        {/* Results Section */}
        {status === AnalysisStatus.SUCCESS && result && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
            {/* Left Column: Summary and Causes */}
            <div className="lg:col-span-2 space-y-8">
              {/* Primary Insight */}
              <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-200">
                <div className="flex items-start justify-between mb-6">
                  <div>
                    <h2 className="text-2xl font-bold text-slate-900">{result.medicineName}</h2>
                    <p className="text-slate-500 mt-1">Shortage Diagnostic Analysis</p>
                  </div>
                  <span className={`px-4 py-1.5 rounded-full text-sm font-bold border ${getSeverityColor(result.severity)}`}>
                    {result.severity} Severity
                  </span>
                </div>
                
                <div className="bg-indigo-50 p-6 rounded-xl border border-indigo-100 mb-8">
                  <h3 className="text-indigo-900 font-bold mb-2 flex items-center gap-2">
                    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                    </svg>
                    Primary Cause
                  </h3>
                  <p className="text-indigo-800 leading-relaxed">
                    {result.primaryCause}
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {[
                    { label: 'Demand Surge', content: result.causes.demandIncrease, icon: '📈' },
                    { label: 'Supply Delay', content: result.causes.supplyDelay, icon: '🚚' },
                    { label: 'Seasonal Factor', content: result.causes.seasonalFactors, icon: '🌦️' },
                    { label: 'Regulatory', content: result.causes.regulatoryIssues, icon: '⚖️' },
                  ].map((item, i) => (
                    <div key={i} className="p-4 bg-slate-50 rounded-xl border border-slate-100 hover:border-indigo-200 transition-colors group">
                      <div className="flex items-center gap-2 mb-2">
                        <span className="text-xl group-hover:scale-110 transition-transform">{item.icon}</span>
                        <h4 className="font-bold text-slate-800">{item.label}</h4>
                      </div>
                      <p className="text-sm text-slate-600 line-clamp-3 hover:line-clamp-none transition-all">
                        {item.content}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Data Visualization */}
              <ChartSection data={result.trendData} />
            </div>

            {/* Right Column: Actions & Sources */}
            <div className="space-y-8">
              {/* Recovery Estimation */}
              <div className="bg-slate-900 text-white p-6 rounded-2xl shadow-lg overflow-hidden relative">
                <div className="relative z-10">
                  <h3 className="text-slate-400 uppercase tracking-widest text-xs font-bold mb-4">Estimated Recovery</h3>
                  <p className="text-3xl font-bold mb-2">{result.estimatedResolution}</p>
                  <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden mt-4">
                    <div className="bg-indigo-500 h-full w-[65%]" style={{ width: '65%' }}></div>
                  </div>
                </div>
                {/* Decorative circle */}
                <div className="absolute -right-12 -bottom-12 w-32 h-32 bg-indigo-500/20 rounded-full blur-3xl"></div>
              </div>

              {/* Alternatives */}
              <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
                <h3 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
                  <svg className="h-5 w-5 text-emerald-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  Clinical Alternatives
                </h3>
                <div className="space-y-3">
                  {result.therapeuticAlternatives.map((alt, i) => (
                    <div key={i} className="flex items-center gap-3 p-3 bg-emerald-50 rounded-lg border border-emerald-100 text-emerald-800 font-medium text-sm">
                      <span className="w-6 h-6 flex items-center justify-center bg-emerald-200 rounded-full text-xs font-bold">{i + 1}</span>
                      {alt}
                    </div>
                  ))}
                </div>
                <p className="mt-4 text-xs text-slate-400 italic">
                  Note: Always consult with a healthcare professional before switching medications.
                </p>
              </div>

              {/* Real-time Sources */}
              <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
                <h3 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
                  <svg className="h-5 w-5 text-indigo-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
                  </svg>
                  Verified Sources
                </h3>
                <div className="space-y-3">
                  {result.sources && result.sources.length > 0 ? (
                    result.sources.map((source, i) => (
                      <a
                        key={i}
                        href={source.uri}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="block p-3 rounded-lg border border-slate-100 hover:bg-slate-50 transition-colors"
                      >
                        <h4 className="text-sm font-bold text-slate-800 line-clamp-1">{source.title}</h4>
                        <p className="text-xs text-indigo-500 mt-1 flex items-center gap-1">
                          Visit Source 
                          <svg className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                          </svg>
                        </p>
                      </a>
                    ))
                  ) : (
                    <p className="text-sm text-slate-500 italic">No direct news links available for this specific query.</p>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Empty State */}
        {status === AnalysisStatus.IDLE && (
          <div className="flex flex-col items-center justify-center py-24 opacity-40">
            <svg className="h-32 w-32 text-slate-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
            </svg>
            <p className="mt-4 text-lg font-medium text-slate-400">Search for a drug to begin analysis</p>
          </div>
        )}
      </main>

      {/* Persistent CTA */}
      <footer className="fixed bottom-0 left-0 right-0 bg-white/80 backdrop-blur-md border-t border-slate-200 py-3 px-4 md:hidden">
        <button
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          className="w-full bg-slate-900 text-white py-3 rounded-xl font-bold text-sm"
        >
          Back to Top
        </button>
      </footer>
    </div>
  );
};

export default App;
