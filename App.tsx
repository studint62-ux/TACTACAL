
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Activity, BarChart2, Layers, Shield, Home, ArrowLeft, Globe, Loader2, AlertCircle, Clock, Search } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import MatchCard from './components/MatchCard';
import TacticalPitch from './components/TacticalPitch';
import AnalysisPanel from './components/AnalysisPanel';
import MatchEvents from './components/MatchEvents';
import SearchModal from './components/SearchModal';
import LeagueStats from './components/LeagueStats';
import { getMockPositions } from './constants';
import { Match, GeminiAnalysisResult, MatchEvent, TeamLineup } from './types';
import { analyzeMatchTactics, generateFullArabicReport } from './services/geminiService';
import { getHeadToHeadHistory, getExclusiveMatches, getMatchEvents, getFixtureLineups, H2HResult } from './services/footballApi';
import './i18n';

const App: React.FC = () => {
  const { t, i18n } = useTranslation();
  
  // State for raw matches from API
  const [matches, setMatches] = useState<any[]>([]); 
  const [loadingMatches, setLoadingMatches] = useState(true);
  
  // Search State
  const [searchTerm, setSearchTerm] = useState("");
  const [showSearchModal, setShowSearchModal] = useState(false);
  const [selectedLeagueId, setSelectedLeagueId] = useState<number | null>(null);

  const [selectedMatch, setSelectedMatch] = useState<Match | null>(null);
  const [analysis, setAnalysis] = useState<GeminiAnalysisResult | null>(null);
  const [h2hHistory, setH2hHistory] = useState<H2HResult[]>([]);
  const [matchEvents, setMatchEvents] = useState<MatchEvent[]>([]);
  const [lineups, setLineups] = useState<TeamLineup[]>([]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [showHeatmap, setShowHeatmap] = useState(true);
  const [showPassing, setShowPassing] = useState(true);

  // Set direction and lang attribute on the html element for proper RTL support
  useEffect(() => {
    const dir = i18n.language === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.dir = dir;
    document.documentElement.lang = i18n.language;
  }, [i18n.language]);

  // Load Exclusive Matches on Mount
  useEffect(() => {
    const fetchMatches = async () => {
      setLoadingMatches(true);
      try {
        const vipData = await getExclusiveMatches();
        setMatches(vipData);
      } catch (e) {
        console.error("Error loading matches", e);
      } finally {
        setLoadingMatches(false);
      }
    };

    fetchMatches();
  }, []);

  const toggleLanguage = () => {
    const newLang = i18n.language === 'ar' ? 'en' : 'ar';
    i18n.changeLanguage(newLang);
  };

  // Mapper Function: Convert API Data to App Match Model
  const mapApiDataToMatch = (apiMatch: any): Match => ({
    id: apiMatch.fixture.id.toString(),
    homeTeam: apiMatch.teams.home.name,
    awayTeam: apiMatch.teams.away.name,
    homeTeamId: apiMatch.teams.home.id,
    awayTeamId: apiMatch.teams.away.id,
    homeScore: apiMatch.goals.home,
    awayScore: apiMatch.goals.away,
    date: new Date(apiMatch.fixture.date).toLocaleDateString(),
    league: apiMatch.league.name,
    leagueLogo: apiMatch.league.logo,
    status: apiMatch.fixture.status.short,
    time: new Date(apiMatch.fixture.date).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}),
    stadium: apiMatch.fixture.venue.name || "Main Stadium",
    possession: { home: 50, away: 50 },
    searchQuery: `${apiMatch.teams.home.name} vs ${apiMatch.teams.away.name} analysis`
  });

  // Handle Match Selection & Trigger Analysis
  const handleMatchSelect = async (match: Match) => {
    setSelectedMatch(match);
    setAnalysis(null);
    setH2hHistory([]);
    setMatchEvents([]);
    setLineups([]);
    setIsAnalyzing(true);
    
    try {
      // 1. Fetch Real H2H Data
      let h2hContext = "";
      try {
        const history = await getHeadToHeadHistory(match.homeTeamId, match.awayTeamId);
        setH2hHistory(history);
        
        if (history.length > 0) {
           h2hContext = history.slice(0, 5).map(h => 
             `${new Date(h.fixture.date).getFullYear()}: ${h.teams.home.name} ${h.goals.home} - ${h.goals.away} ${h.teams.away.name}`
           ).join('\n');
        }
      } catch (h2hError) {
        console.warn("Could not fetch H2H history", h2hError);
      }

      // 2. Fetch Match Events
      try {
          const events = await getMatchEvents(match.id, match.homeTeamId, match.awayTeamId);
          setMatchEvents(events);
      } catch (evtError) {
          console.warn("Could not fetch match events", evtError);
      }

      // 3. Fetch Lineups
      let currentLineups: TeamLineup[] = [];
      try {
          currentLineups = await getFixtureLineups(match.id, match.homeTeamId, match.awayTeamId);
          setLineups(currentLineups);
      } catch (lineupError) {
          console.warn("Could not fetch lineups", lineupError);
      }

      // 4. Fetch AI Analysis (General + Full Arabic Report)
      const [generalAnalysis, fullArabicReport] = await Promise.all([
          analyzeMatchTactics(match, h2hContext),
          currentLineups.length > 0 ? generateFullArabicReport(match, currentLineups) : Promise.resolve(null)
      ]);

      if (generalAnalysis) {
        generalAnalysis.fullReport = fullArabicReport;
        setAnalysis(generalAnalysis);
      }

    } catch (error) {
      console.error("Failed to analyze", error);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const closeDetail = () => {
    setSelectedMatch(null);
    setAnalysis(null);
    setH2hHistory([]);
    setMatchEvents([]);
    setLineups([]);
  };

  const homeLineup = lineups.find(l => l.team.id === selectedMatch?.homeTeamId);
  const homeFormation = homeLineup?.formation || "4-3-3";

  // Client-side filtering for today's matches
  const filteredMatches = matches.filter(m => 
    m.teams.home.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    m.teams.away.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    m.league.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-midnight text-white selection:bg-neon selection:text-black font-sans overflow-x-hidden">
      {/* Background Ambience */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] bg-electric/10 rounded-full blur-[120px]" />
        <div className="absolute bottom-[-20%] right-[-10%] w-[50%] h-[50%] bg-neon/10 rounded-full blur-[120px]" />
      </div>

      <header className="fixed top-0 left-0 right-0 z-50 p-6 bg-midnight/80 backdrop-blur-md border-b border-white/5 flex flex-col md:flex-row justify-between items-center gap-4">
        <div className="flex items-center gap-4 w-full md:w-auto justify-between md:justify-start">
            <button onClick={closeDetail} className="flex items-center gap-3 hover:opacity-80 transition-opacity text-start">
                <div className="w-10 h-10 bg-gradient-to-br from-neon to-green-800 rounded-lg flex items-center justify-center shadow-neon-glow">
                    <Activity className="text-black" />
                </div>
                <h1 className="text-2xl font-black tracking-tighter uppercase italic text-left" dir="ltr">
                    Tactical<span className="text-neon">Mind</span>
                </h1>
            </button>

            {/* Mobile Language Toggle */}
            <div className="flex md:hidden gap-2">
                 <button onClick={() => setShowSearchModal(true)} className="p-2 rounded-full bg-white/5 border border-white/10 text-white">
                    <Search size={18} />
                 </button>
                 <button
                   onClick={toggleLanguage}
                   className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/5 border border-white/10 text-white/70 text-xs font-bold"
                 >
                    <Globe size={14} />
                    {t('lang_btn')}
                 </button>
            </div>
        </div>

        {/* Global Search Trigger (Desktop) */}
        <div className="relative w-full max-w-md mx-auto hidden md:block group">
            <div className="absolute inset-y-0 start-0 pl-3 flex items-center pointer-events-none">
                <Search size={16} className="text-white/40 ltr:ml-3 rtl:mr-3" />
            </div>
            <input 
                type="text"
                readOnly
                onClick={() => setShowSearchModal(true)}
                placeholder={t('search_placeholder')}
                className="w-full bg-white/5 border border-white/10 group-hover:border-neon/50 cursor-pointer text-white text-sm rounded-full py-2 ltr:pl-10 rtl:pr-10 pr-4 focus:outline-none focus:ring-1 focus:ring-neon/20 transition-all placeholder:text-white/30"
            />
            <div className="absolute inset-y-0 end-0 flex items-center px-3 pointer-events-none">
                <span className="text-[10px] bg-white/10 px-2 rounded text-white/50 border border-white/5">Ctrl + K</span>
            </div>
        </div>

        <div className="hidden md:flex gap-4 items-center">
             {selectedMatch && (
                <button 
                  onClick={closeDetail}
                  className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/5 border border-white/10 hover:bg-white/10 hover:border-neon/50 text-white/70 hover:text-white transition-all group"
                >
                  <Home size={16} className="group-hover:text-neon transition-colors" />
                  <span className="text-xs font-bold uppercase hidden sm:inline">{t('home')}</span>
                </button>
             )}
             
             <button
               onClick={toggleLanguage}
               className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/5 border border-white/10 hover:bg-white/10 hover:border-electric/50 text-white/70 hover:text-white transition-all font-bold text-xs"
             >
                <Globe size={14} />
                {t('lang_btn')}
             </button>

             <div className="px-3 py-1 rounded-full bg-white/5 border border-white/10 text-xs font-mono text-white/50 flex items-center gap-2">
                <span className={`w-2 h-2 rounded-full ${process.env.API_KEY ? 'bg-green-500 shadow-[0_0_5px_lime]' : 'bg-red-500'}`}></span>
                {process.env.API_KEY ? t('api_online') : t('no_api')}
             </div>
        </div>
      </header>

      <main className="pt-32 md:pt-24 pb-12 px-6 max-w-7xl mx-auto relative z-10">
        
        {/* Intro Hero */}
        {!selectedMatch && !searchTerm && (
            <div className="mb-12 text-center space-y-4">
                <motion.h2 
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-4xl md:text-6xl font-black text-transparent bg-clip-text bg-gradient-to-r from-white via-white to-white/50"
                >
                    {t('subtitle')}
                </motion.h2>
                <p className="text-white/50 max-w-xl mx-auto">{t('desc')}</p>
                
                {/* Mobile Search Input Filter for Today's Matches */}
                <div className="md:hidden mt-6 relative">
                     <Search size={16} className="absolute top-3 left-3 text-white/40" />
                     <input 
                        type="text"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        placeholder="Filter today's games..."
                        className="w-full bg-white/5 border border-white/10 rounded-xl py-2 pl-10 pr-4 text-white placeholder:text-white/30 focus:outline-none focus:border-neon"
                     />
                </div>
            </div>
        )}

        {/* Loading State */}
        {loadingMatches && !selectedMatch && (
            <div className="text-center py-20">
                <div className="animate-spin w-10 h-10 border-4 border-neon border-t-transparent rounded-full mx-auto mb-4"></div>
                <p className="text-white/50 text-sm">جاري جلب القمم الحصرية...</p>
            </div>
        )}
        
        {/* Matches Grid */}
        <div className={`grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 transition-all duration-500 ${selectedMatch ? 'opacity-0 pointer-events-none hidden' : 'opacity-100'}`}>
            {!loadingMatches && filteredMatches.length === 0 && (
                 <div className="col-span-full flex flex-col items-center justify-center py-10 text-white/50 space-y-3">
                    <AlertCircle size={32} className="opacity-50" />
                    <p>{searchTerm ? t('no_results') : "لا توجد مباريات 'قمة' اليوم."}</p>
                 </div>
            )}
            
            {filteredMatches.map((apiMatch) => (
                <MatchCard 
                    key={apiMatch.fixture.id} 
                    match={mapApiDataToMatch(apiMatch)} 
                    onClick={handleMatchSelect} 
                />
            ))}
        </div>

        {/* Tactical Room (Detail View) */}
        <AnimatePresence>
            {selectedMatch && (
                <motion.div 
                    layoutId={`card-${selectedMatch.id}`}
                    className="fixed inset-0 z-40 bg-midnight/95 backdrop-blur-xl overflow-y-auto"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                >
                    <div className="max-w-7xl mx-auto p-4 md:p-8 min-h-screen flex flex-col">
                        {/* Header Controls */}
                        <div className="flex justify-between items-center mb-8">
                            <button 
                                onClick={closeDetail}
                                className="group flex items-center gap-2 text-white/60 hover:text-white transition-colors"
                            >
                                <div className="p-2 rounded-full border border-white/20 group-hover:border-neon transition-colors">
                                    <ArrowLeft size={20} className="rtl:rotate-180" />
                                </div>
                                <span className="uppercase text-sm font-bold tracking-widest">{t('back_home')}</span>
                            </button>
                            <div className="text-end" dir="ltr">
                                <h3 className="text-2xl font-black">{selectedMatch.homeTeam} <span className="text-neon">VS</span> {selectedMatch.awayTeam}</h3>
                                <p className="text-neon font-mono text-sm">{selectedMatch.league} • {selectedMatch.stadium}</p>
                            </div>
                        </div>

                        {/* Content Grid */}
                        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 flex-1">
                            
                            {/* Left Column: Visuals */}
                            <div className="lg:col-span-7 flex flex-col gap-6">
                                {/* Pitch Controls */}
                                <div className="flex gap-4 bg-white/5 p-2 rounded-xl border border-white/10 w-fit backdrop-blur-md">
                                    <button 
                                        onClick={() => setShowHeatmap(!showHeatmap)}
                                        className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-bold transition-all ${showHeatmap ? 'bg-neon/20 text-neon border border-neon/50' : 'text-white/50 hover:bg-white/10'}`}
                                    >
                                        <Activity size={16} /> {t('heatmap')}
                                    </button>
                                    <button 
                                        onClick={() => setShowPassing(!showPassing)}
                                        className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-bold transition-all ${showPassing ? 'bg-electric/20 text-electric border border-electric/50' : 'text-white/50 hover:bg-white/10'}`}
                                    >
                                        <Layers size={16} /> {t('network')}
                                    </button>
                                </div>

                                {/* The Pitch */}
                                <div className="relative">
                                    <TacticalPitch 
                                        positions={getMockPositions(selectedMatch.id)}
                                        showHeatmap={showHeatmap}
                                        showPassingLines={showPassing}
                                    />
                                    {/* Overlay Stats */}
                                    <div className="absolute top-4 left-4 rtl:left-auto rtl:right-4 bg-black/60 backdrop-blur-md p-3 rounded-xl border border-white/10 text-xs space-y-2">
                                        <div className="flex items-center gap-2 text-white">
                                            <Shield size={12} className="text-neon" />
                                            <span>{t('shape')}: {homeFormation}</span>
                                        </div>
                                    </div>
                                </div>

                                {/* Possession & Events */}
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    {/* Possession Bar (Only if stats available) */}
                                    {selectedMatch.possession && (selectedMatch.homeScore !== null) && (
                                        <div className="bg-white/5 rounded-xl p-6 border border-white/10 h-full">
                                            <h4 className="text-xs font-bold uppercase text-white/40 mb-4 flex items-center gap-2">
                                                <BarChart2 size={14} /> {t('momentum')}
                                            </h4>
                                            <div className="flex justify-between text-sm font-bold mb-2">
                                                <span className="text-neon">{selectedMatch.homeTeam} {selectedMatch.possession.home}%</span>
                                                <span className="text-electric">{selectedMatch.awayTeam} {selectedMatch.possession.away}%</span>
                                            </div>
                                            <div className="h-4 bg-white/10 rounded-full overflow-hidden flex shadow-inner">
                                                <motion.div 
                                                    initial={{ width: 0 }} 
                                                    animate={{ width: `${selectedMatch.possession.home}%` }}
                                                    transition={{ duration: 1, ease: "circOut" }}
                                                    className="h-full bg-gradient-to-r from-green-900 to-neon"
                                                />
                                                <motion.div 
                                                    initial={{ width: 0 }} 
                                                    animate={{ width: `${selectedMatch.possession.away}%` }}
                                                    transition={{ duration: 1, ease: "circOut" }}
                                                    className="h-full bg-gradient-to-l rtl:bg-gradient-to-r from-blue-900 to-electric"
                                                />
                                            </div>
                                        </div>
                                    )}

                                    {/* Match Events */}
                                    <div className="bg-white/5 rounded-xl p-6 border border-white/10 h-full">
                                        <h4 className="text-xs font-bold uppercase text-white/40 mb-4 flex items-center gap-2">
                                            <Clock size={14} /> {t('events')}
                                        </h4>
                                        <MatchEvents events={matchEvents} homeTeamId={selectedMatch.homeTeamId} />
                                    </div>
                                </div>
                            </div>

                            {/* Right Column: AI Analysis & History */}
                            <div className="lg:col-span-5 h-full">
                                <div className="h-full bg-white/5 border border-white/10 rounded-2xl p-6 backdrop-blur-lg shadow-2xl relative overflow-hidden flex flex-col">
                                     <AnalysisPanel 
                                        isLoading={isAnalyzing} 
                                        result={analysis} 
                                        history={h2hHistory} 
                                        lineups={lineups}
                                     />
                                </div>
                            </div>
                        </div>
                    </div>
                </motion.div>
            )}
        </AnimatePresence>

        {/* Global Search Modal */}
        <AnimatePresence>
            {showSearchModal && (
                <SearchModal 
                    onClose={() => setShowSearchModal(false)}
                    onSelectLeague={(id) => {
                        setSelectedLeagueId(id);
                        setShowSearchModal(false);
                    }}
                />
            )}
        </AnimatePresence>

        {/* League Stats Modal */}
        <AnimatePresence>
            {selectedLeagueId && (
                <LeagueStats 
                    leagueId={selectedLeagueId} 
                    onClose={() => setSelectedLeagueId(null)} 
                />
            )}
        </AnimatePresence>

      </main>
    </div>
  );
};

export default App;
