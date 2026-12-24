import { useEffect } from "react";
import { HashRouter, Routes, Route, useLocation } from "react-router-dom";
import { Layout } from "./components/Layout";
import { NotFound } from "./components/Cards";
import Home from "./pages/Home";
import Program from "./pages/Program";
import Modules from "./pages/Modules";
import ModulePage from "./pages/ModulePage";
import LessonPage from "./pages/LessonPage";
import QuizPage from "./pages/QuizPage";
import Resources from "./pages/Resources";
import About from "./pages/About";
import { AnalysisIntro, AnalysisSurvey } from "./pages/Analysis";
import { ReportPage, PlanPage, PrintPage } from "./pages/AnalysisReport";
import { JourneyProvider } from "./journey/JourneyProvider";
import Login from "./pages/Login";
import MyJourney, { MyModules, MyTests, Bookmarks, GrowthPage } from "./pages/MyJourney";
import Notebook from "./pages/Notebook";
import AnalysisHistory from "./pages/AnalysisHistory";
import Account from "./pages/Account";
import MentorPanel from "./pages/MentorPanel";
import { MuhasabahProvider } from "./muhasabah/MuhasabahProvider";
import MuhasabahHome, { MuhasabahIntro, Diary, CalendarPage, WeeklyPage, GoalsPage } from "./pages/Muhasabah";
import MuhasabahReflect from "./pages/MuhasabahReflect";

function ScrollTop() {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);
  return null;
}

export default function App() {
  return (
    <HashRouter>
      <ScrollTop />
      <JourneyProvider>
      <MuhasabahProvider>
      <Layout>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/studieprogram" element={<Program />} />
          <Route path="/moduler" element={<Modules />} />
          <Route path="/moduler/:slug" element={<ModulePage />} />
          <Route path="/moduler/:slug/kunnskapstest" element={<QuizPage />} />
          <Route path="/moduler/:slug/:part" element={<LessonPage />} />
          <Route path="/hjerteanalyse" element={<AnalysisIntro />} />
          <Route path="/hjerteanalyse/sporsmal" element={<AnalysisSurvey />} />
          <Route path="/hjerteanalyse/rapport" element={<ReportPage />} />
          <Route path="/hjerteanalyse/slagplan" element={<PlanPage />} />
          <Route path="/hjerteanalyse/utskrift" element={<PrintPage />} />
          <Route path="/hjerteanalyse/historikk" element={<AnalysisHistory />} />
          <Route path="/logg-inn" element={<Login />} />
          <Route path="/min-reise" element={<MyJourney />} />
          <Route path="/min-reise/moduler" element={<MyModules />} />
          <Route path="/min-reise/tester" element={<MyTests />} />
          <Route path="/min-reise/notater" element={<Notebook />} />
          <Route path="/min-reise/bokmerker" element={<Bookmarks />} />
          <Route path="/min-reise/utvikling" element={<GrowthPage />} />
          <Route path="/konto" element={<Account />} />
          <Route path="/mentorpanel" element={<MentorPanel />} />
          <Route path="/muhasabah" element={<MuhasabahHome />} />
          <Route path="/muhasabah/om" element={<MuhasabahIntro />} />
          <Route path="/muhasabah/dagens" element={<MuhasabahReflect />} />
          <Route path="/muhasabah/dagbok" element={<Diary />} />
          <Route path="/muhasabah/kalender" element={<CalendarPage />} />
          <Route path="/muhasabah/ukentlig" element={<WeeklyPage />} />
          <Route path="/muhasabah/mal" element={<GoalsPage />} />
          <Route path="/ressursbank" element={<Resources />} />
          <Route path="/om" element={<About />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Layout>
      </MuhasabahProvider>
      </JourneyProvider>
    </HashRouter>
  );
}
