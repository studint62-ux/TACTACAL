
import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';

const resources = {
  ar: {
    translation: {
      subtitle: "تكتيكات",
      desc: "اختر مباراة للدخول إلى غرفة التحليل التكتيكي. مدعوم بذكاء Gemini 2.5.",
      close: "إغلاق الغرفة",
      back_home: "العودة للرئيسية",
      home: "الرئيسية",
      home_team: "المضيف",
      away_team: "الضيف",
      heatmap: "الخريطة الحرارية",
      network: "شبكة التمريرات",
      shape: "الشكل",
      possession: "الاستحواذ",
      momentum: "زخم المباراة",
      events: "أحداث المباراة",
      event_quiet: "المباراة هادئة حتى الآن...",
      ai_insight: "رؤية الذكاء الاصطناعي",
      real_history: "تاريخ المواجهات (بيانات حقيقية)",
      analyzing: "جاري تحليل البيانات التكتيكية...",
      api_online: "النظام متصل",
      no_api: "لا يوجد مفتاح API",
      lang_btn: "English",
      coach_rating: "التقييم التكتيكي",
      prediction: "التوقع التكتيكي",
      analyze_match: "تحليل المباراة",
      winning_reason: "عامل الفوز",
      key_sub: "نقطة تحول",
      match_report: "تقرير المباراة",
      sources: "المصادر المستخدمة",
      no_history: "لا توجد بيانات تاريخية متاحة أو تم الوصول للحد الأقصى.",
      select_match_prompt: "اختر مباراة لعرض التحليل التكتيكي.",
      powered_by: "مدعوم بواسطة Gemini 2.5 و بحث Google",
      
      // New Keys
      search_placeholder: "ابحث عن فريق، لاعب، أو بطولة...",
      standings: "جدول الترتيب",
      top_scorers: "الهدافين",
      stats: "الإحصائيات",
      goals: "أهداف",
      assists: "صناعة",
      points: "ن",
      played: "ل",
      won: "ف",
      drawn: "ت",
      lost: "خ",
      search_results: "نتائج البحث",
      no_results: "لا توجد نتائج",
      player: "لاعب",
      team: "فريق",
      league: "دوري"
    }
  },
  en: {
    translation: {
      subtitle: "The Fixture Hub",
      desc: "Select a match to enter the Tactical Room. Powered by Gemini 2.5 real-time search grounding.",
      close: "Close Room",
      back_home: "Back to Home",
      home: "Home",
      home_team: "Home",
      away_team: "Away",
      heatmap: "Heatmaps",
      network: "Passing Network",
      shape: "Shape",
      possession: "Possession",
      momentum: "Match Momentum",
      events: "Match Timeline",
      event_quiet: "Quiet match so far...",
      ai_insight: "AI Tactical Coach",
      real_history: "Last Head-to-Head (Real Data)",
      analyzing: "Analyzing Tactical Data...",
      api_online: "SYSTEM ONLINE",
      no_api: "NO API KEY",
      lang_btn: "عربي",
      coach_rating: "Tactical Rating",
      prediction: "Tactical Prediction",
      analyze_match: "Analyze Match",
      winning_reason: "Key Factor",
      key_sub: "Game Changer",
      match_report: "Match Report",
      sources: "Sources used",
      no_history: "No historical data available.",
      select_match_prompt: "Select a match to generate tactical analysis.",
      powered_by: "Powered by Gemini 2.5 Flash & Google Search",
      
      // New Keys
      search_placeholder: "Search for teams, players, leagues...",
      standings: "Standings",
      top_scorers: "Top Scorers",
      stats: "Statistics",
      goals: "Goals",
      assists: "Assists",
      points: "Pts",
      played: "P",
      won: "W",
      drawn: "D",
      lost: "L",
      search_results: "Search Results",
      no_results: "No results found",
      player: "Player",
      team: "Team",
      league: "League"
    }
  }
};

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources,
    fallbackLng: "en",
    detection: {
      order: ['querystring', 'localStorage', 'navigator'],
      caches: ['localStorage']
    },
    interpolation: { escapeValue: false }
  });

export default i18n;
