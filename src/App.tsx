import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { scenarios } from './data';
import { Heart, Bookmark, Repeat2, BrainCircuit, PlaySquare, CheckCircle2, ChevronRight, Activity, Search, AlertCircle, Sparkles, Link as LinkIcon, ThumbsUp, ThumbsDown } from 'lucide-react';

export default function App() {
  const [inputMode, setInputMode] = useState<'profile' | 'link'>('profile');
  const [liveLink, setLiveLink] = useState('');
  const [scenarioKey, setScenarioKey] = useState<keyof typeof scenarios>('software_engineering');
  const [displayReels, setDisplayReels] = useState<any[]>(scenarios['software_engineering']);
  
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [loadingStep, setLoadingStep] = useState(0);
  const [analysisResult, setAnalysisResult] = useState<any>(null);
  const [showReasoning, setShowReasoning] = useState(false);
  const [userFeedback, setUserFeedback] = useState<Record<string, 'interested' | 'not_interested'>>({});

  const toggleReelAction = (id: number, action: 'like' | 'save' | 'replay') => {
    setDisplayReels(prevReels => prevReels.map(reel => 
      reel.id === id ? { ...reel, [action]: !reel[action] } : reel
    ));
    // Clear analysis so user knows they need to re-analyze with new signals
    setAnalysisResult(null);
  };

  const handleAnalyze = async () => {
    setIsAnalyzing(true);
    setAnalysisResult(null);
    setShowReasoning(false);
    setLoadingStep(0);

    const steps = [
      "Analyzing viewing behavior...",
      "Finding semantic relationships...",
      "Inferring interests...",
      "Filtering low-value content...",
      "Generating recommendation..."
    ];

    for (let i = 0; i < steps.length; i++) {
      setLoadingStep(i);
      await new Promise(resolve => setTimeout(resolve, 800));
    }

    try {
      if (inputMode === 'link' && liveLink.trim()) {
        const response = await fetch('/api/analyze-link', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ url: liveLink.trim(), feedback: userFeedback })
        });
        const data = await response.json();
        setDisplayReels(data.reels);
        setAnalysisResult(data.analysis);
      } else {
        const response = await fetch('/api/analyze', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ reels: displayReels, feedback: userFeedback })
        });
        const data = await response.json();
        setAnalysisResult(data);
      }
    } catch (err) {
      console.error(err);
      alert("Failed to analyze.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const loadingMessages = [
    "Analyzing viewing behavior...",
    "Finding semantic relationships...",
    "Inferring interests...",
    "Filtering low-value content...",
    "Generating recommendation..."
  ];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans">
      {/* HEADER */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-10 shadow-sm">
        <div className="max-w-6xl mx-auto px-4 py-4 flex flex-col sm:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-3">
            <div className="bg-indigo-600 p-2 rounded-lg text-white">
              <BrainCircuit size={24} />
            </div>
            <div>
              <h1 className="text-xl font-bold text-slate-900 leading-tight">TechScroll AI</h1>
              <p className="text-sm text-slate-500">Turn scrolling into smarter learning.</p>
            </div>
          </div>
          
          <div className="flex items-center gap-4">
            <div className="bg-slate-100 p-1 rounded-lg flex items-center text-sm font-medium">
              <button 
                onClick={() => {
                  setInputMode('profile');
                  setDisplayReels(scenarios[scenarioKey]);
                  setAnalysisResult(null);
                }}
                className={`px-3 py-1.5 rounded-md transition-colors ${inputMode === 'profile' ? 'bg-white shadow-sm text-slate-800' : 'text-slate-500 hover:text-slate-700'}`}
              >
                Demo Profiles
              </button>
              <button 
                onClick={() => {
                  setInputMode('link');
                  setAnalysisResult(null);
                  if (displayReels.length > 1) {
                    setDisplayReels([]); // Clear reels if switching to live link mode
                  }
                }}
                className={`px-3 py-1.5 rounded-md transition-colors ${inputMode === 'link' ? 'bg-white shadow-sm text-slate-800' : 'text-slate-500 hover:text-slate-700'}`}
              >
                Live Link
              </button>
            </div>

            {inputMode === 'profile' ? (
              <select 
                id="scenario"
                value={scenarioKey} 
                onChange={(e) => {
                  const key = e.target.value as keyof typeof scenarios;
                  setScenarioKey(key);
                  setDisplayReels(scenarios[key]);
                  setAnalysisResult(null);
                }}
                className="bg-slate-100 border-none rounded-md px-3 py-1.5 text-sm font-medium text-slate-800 focus:ring-2 focus:ring-indigo-500"
              >
                <option value="software_engineering">Software Engineering Student</option>
                <option value="ai_ml">AI/ML Student</option>
                <option value="cybersecurity">Cybersecurity Student</option>
                <option value="hardware">Hardware/Gadget Student</option>
              </select>
            ) : (
              <div className="relative">
                <LinkIcon size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input 
                  type="text"
                  placeholder="Paste YouTube/Insta link..."
                  value={liveLink}
                  onChange={(e) => setLiveLink(e.target.value)}
                  className="pl-8 pr-3 py-1.5 bg-slate-100 border-none rounded-md text-sm w-64 focus:ring-2 focus:ring-indigo-500"
                />
              </div>
            )}
            <button 
              onClick={handleAnalyze}
              disabled={isAnalyzing || (inputMode === 'link' && !liveLink.trim())}
              className="bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2 rounded-lg font-medium transition-colors flex items-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed shadow-sm"
            >
              {isAnalyzing ? <Activity className="animate-spin" size={18} /> : <Sparkles size={18} />}
              {isAnalyzing ? "Analyzing..." : "Analyze"}
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-8 space-y-12">
        
        {/* SECTION 1: Student Reel Activity */}
        <section>
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
              <PlaySquare className="text-indigo-500" />
              Student Reel Activity
            </h2>
            <span className="bg-slate-200 text-slate-700 text-xs font-semibold px-2.5 py-1 rounded-full uppercase tracking-wide">
              Recent History
            </span>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {displayReels.map((reel) => (
              <motion.div 
                key={reel.id} 
                layoutId={`reel-${reel.id}`}
                className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm hover:shadow-md transition-shadow"
              >
                <div className="h-28 bg-gradient-to-br from-slate-800 to-slate-700 relative p-4 flex flex-col justify-end">
                  <span className="absolute top-3 right-3 bg-white/20 backdrop-blur-sm text-white text-xs px-2 py-1 rounded font-medium border border-white/10">
                    {reel.category}
                  </span>
                  <h3 className="text-white font-semibold line-clamp-2 shadow-sm">{reel.title}</h3>
                </div>
                <div className="p-4">
                  <p className="text-sm text-slate-600 mb-4 line-clamp-2 h-10">{reel.description}</p>
                  
                  <div className="space-y-3">
                    <div>
                      <div className="flex justify-between text-xs mb-1">
                        <span className="font-medium text-slate-500">Watch Time</span>
                        <span className={`font-bold ${reel.watchPercent >= 90 ? 'text-emerald-600' : reel.watchPercent < 70 ? 'text-rose-500' : 'text-amber-500'}`}>
                          {reel.watchPercent}%
                        </span>
                      </div>
                      <div className="w-full bg-slate-100 rounded-full h-1.5">
                        <div 
                          className={`h-1.5 rounded-full ${reel.watchPercent >= 90 ? 'bg-emerald-500' : reel.watchPercent < 70 ? 'bg-rose-400' : 'bg-amber-400'}`}
                          style={{ width: `${reel.watchPercent}%` }}
                        ></div>
                      </div>
                    </div>

                    <div className="flex justify-between items-center pt-2 border-t border-slate-100">
                      <div className="flex gap-3">
                        <button onClick={() => toggleReelAction(reel.id, 'like')} className="hover:scale-110 transition-transform">
                          <Heart size={16} className={reel.like ? "fill-rose-500 text-rose-500" : "text-slate-400"} />
                        </button>
                        <button onClick={() => toggleReelAction(reel.id, 'save')} className="hover:scale-110 transition-transform">
                          <Bookmark size={16} className={reel.save ? "fill-indigo-500 text-indigo-500" : "text-slate-400"} />
                        </button>
                        <button onClick={() => toggleReelAction(reel.id, 'replay')} className="hover:scale-110 transition-transform">
                          <Repeat2 size={16} className={reel.replay ? "text-emerald-500 font-bold" : "text-slate-400"} />
                        </button>
                      </div>
                      <div className="text-xs font-medium px-2 py-0.5 rounded bg-slate-100 text-slate-600">
                        {reel.watchPercent >= 90 && reel.like && reel.replay ? 'Strong Signal' : reel.watchPercent < 70 ? 'Weak Signal' : 'Medium Signal'}
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </section>

        {/* LOADING OVERLAY */}
        <AnimatePresence>
          {isAnalyzing && (
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="bg-indigo-50 border border-indigo-100 rounded-2xl p-8 flex flex-col items-center justify-center space-y-4 shadow-sm"
            >
              <Activity className="text-indigo-600 animate-spin" size={40} />
              <h3 className="text-lg font-semibold text-indigo-900">
                {loadingMessages[loadingStep] || "Processing..."}
              </h3>
              <div className="w-64 bg-indigo-200/50 rounded-full h-2 overflow-hidden">
                <motion.div 
                  className="bg-indigo-600 h-full"
                  initial={{ width: "0%" }}
                  animate={{ width: `${(loadingStep / (loadingMessages.length - 1)) * 100}%` }}
                  transition={{ duration: 0.5 }}
                />
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ANALYSIS RESULTS */}
        <AnimatePresence>
          {analysisResult && !isAnalyzing && (
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="space-y-8"
            >
              {/* Summary Banner */}
              <div className="bg-indigo-50 border border-indigo-100 rounded-xl p-4 text-indigo-900 shadow-sm flex items-start gap-3">
                <BrainCircuit className="text-indigo-600 shrink-0 mt-0.5" />
                <p className="font-medium text-sm sm:text-base leading-relaxed">{analysisResult.summary}</p>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* SECTION 2: AI Interest Profile */}
                <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm lg:col-span-1 space-y-6">
                  <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                    <Search className="text-indigo-500" size={20} />
                    AI Interest Profile
                  </h3>
                  
                  <div>
                    <h4 className="text-xs uppercase tracking-wider text-slate-500 font-semibold mb-4">🔥 Top Interests</h4>
                    <div className="space-y-4">
                      {analysisResult.interests?.map((interest: any, i: number) => (
                        <div key={i} className="group cursor-default">
                          <div className="flex justify-between items-end mb-1">
                            <span className="font-semibold text-slate-800 text-sm">{interest.name}</span>
                            <span className="font-bold text-indigo-600 text-sm">{Math.round(interest.confidence * 100)}%</span>
                          </div>
                          <div className="text-[10px] uppercase font-bold text-slate-400 mb-2 tracking-wide">{interest.category}</div>
                          <div className="w-full bg-slate-100 rounded-full h-1.5 mb-2 overflow-hidden">
                            <div className="bg-indigo-500 h-1.5 rounded-full transition-all duration-1000" style={{ width: `${interest.confidence * 100}%` }}></div>
                          </div>
                          <p className="text-xs text-slate-600 bg-slate-50 p-2.5 rounded-lg border border-slate-100 hidden group-hover:block transition-all shadow-inner">
                            <strong className="text-slate-700 block mb-1 flex items-center gap-1"><BrainCircuit size={12}/> Why:</strong> {interest.reason}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="pt-5 border-t border-slate-100">
                    <h4 className="text-xs uppercase tracking-wider text-slate-500 font-semibold mb-3">🌱 Emerging Interest</h4>
                    <div className="bg-emerald-50 text-emerald-800 font-bold px-4 py-2.5 rounded-lg border border-emerald-100 mb-2 inline-block">
                      {analysisResult.emerging_interest}
                    </div>
                    <p className="text-xs text-slate-600 leading-relaxed mt-2 bg-white p-3 rounded-lg border border-slate-100">
                      {analysisResult.why_emerging}
                    </p>
                  </div>
                </div>

                {/* SECTION 4 & 5: Personalized Recommendations */}
                <div className="lg:col-span-2 space-y-4">
                  <h3 className="text-xl font-bold text-slate-800 flex items-center gap-2 mb-4">
                    <Activity className="text-indigo-500" size={20} />
                    Personalized Recommendations
                  </h3>
                  
                  <div className="grid grid-cols-1 gap-4">
                    {analysisResult.recommendations?.map((rec: any, i: number) => {
                       const feedbackState = userFeedback[rec.title];
                       return (
                      <div key={i} className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm hover:shadow-md transition-shadow relative overflow-hidden">
                        {/* Background accent */}
                        <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-50 rounded-full blur-3xl -mr-10 -mt-10 opacity-50 z-0 pointer-events-none"></div>
                        
                        <div className="relative z-10 flex flex-col sm:flex-row gap-5 justify-between">
                          <div className="flex-1">
                            <div className="flex items-center gap-3 mb-2">
                              <span className="bg-indigo-100 text-indigo-700 text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider">
                                {rec.category}
                              </span>
                              <span className="text-xs text-slate-500 font-medium bg-slate-100 px-2 py-0.5 rounded-full">{rec.difficulty}</span>
                            </div>
                            <h4 className="text-lg font-bold text-slate-900 mb-3 leading-snug">{rec.title}</h4>
                            <div className="bg-slate-50 border border-slate-100 rounded-lg p-3 mb-4">
                              <h5 className="text-xs font-bold text-slate-700 mb-1 flex items-center gap-1.5">
                                <Sparkles size={14} className="text-indigo-500" />
                                Why recommended:
                              </h5>
                              <p className="text-sm text-slate-600 leading-relaxed">{rec.why_recommendation}</p>
                            </div>
                            
                            <div className="flex items-center gap-3">
                              <button 
                                onClick={() => window.open(`https://www.youtube.com/results?search_query=${encodeURIComponent(rec.title)}`, '_blank')}
                                className="bg-slate-900 text-white hover:bg-slate-800 px-4 py-2 rounded-lg text-sm font-semibold flex items-center gap-2 transition-colors shadow-sm"
                              >
                                <PlaySquare size={16} /> Watch Now
                              </button>
                            </div>
                          </div>
                          
                          <div className="sm:border-l sm:border-slate-100 sm:pl-5 flex flex-row sm:flex-col items-center sm:items-center justify-center sm:justify-start gap-3 pt-4 sm:pt-0 border-t sm:border-t-0 border-slate-100">
                            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1 hidden sm:block">Feedback</span>
                            <button 
                              onClick={() => setUserFeedback(prev => ({ ...prev, [rec.title]: 'interested' }))}
                              className={`p-2.5 rounded-full border transition-all ${feedbackState === 'interested' ? 'bg-emerald-50 border-emerald-300 text-emerald-600 shadow-sm' : 'bg-white border-slate-200 text-slate-400 hover:bg-slate-50 hover:text-emerald-500 hover:border-emerald-200'}`}
                              title="Interested"
                            >
                              <ThumbsUp size={18} />
                            </button>
                            <button 
                              onClick={() => setUserFeedback(prev => ({ ...prev, [rec.title]: 'not_interested' }))}
                              className={`p-2.5 rounded-full border transition-all ${feedbackState === 'not_interested' ? 'bg-rose-50 border-rose-300 text-rose-600 shadow-sm' : 'bg-white border-slate-200 text-slate-400 hover:bg-slate-50 hover:text-rose-500 hover:border-rose-200'}`}
                              title="Not Interested"
                            >
                              <ThumbsDown size={18} />
                            </button>
                          </div>
                        </div>
                      </div>
                    )})}
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}

