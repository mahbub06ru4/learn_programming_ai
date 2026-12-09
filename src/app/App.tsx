import { lazy, Suspense } from 'react';
import { HashRouter, Route, Routes } from 'react-router-dom';
import { Layout } from '@/components/common/Layout';
import { Card, LinkButton } from '@/components/common/ui';
import { useI18n } from '@/hooks/useI18n';

const Home = lazy(() => import('@/pages/Home'));
const About = lazy(() => import('@/pages/About'));
const Paths = lazy(() => import('@/pages/Paths'));
const Track = lazy(() => import('@/pages/TrackPage'));
const Roadmap = lazy(() => import('@/pages/Roadmap'));
const Dashboard = lazy(() => import('@/pages/Dashboard'));
const Lesson = lazy(() => import('@/pages/LessonPlayer'));
const Playground = lazy(() => import('@/pages/Playground'));
const Games = lazy(() => import('@/pages/Games'));
const Projects = lazy(() => import('@/pages/Projects'));
const AssessmentCenter = lazy(() => import('@/pages/Assessments').then((m) => ({ default: m.AssessmentCenter })));
const AssessmentRun = lazy(() => import('@/pages/Assessments').then((m) => ({ default: m.AssessmentRun })));
const Report = lazy(() => import('@/pages/Report'));
const Parent = lazy(() => import('@/pages/Parent'));
const Settings = lazy(() => import('@/pages/Settings'));
const Help = lazy(() => import('@/pages/Help'));

function Loading() {
  const { x } = useI18n();
  return <p role="status" className="p-8 text-center font-semibold text-indigo-800">{x('লোড হচ্ছে…', 'Loading…')}</p>;
}
function NotFound() {
  const { x } = useI18n();
  return <Card><h1 className="text-2xl font-extrabold">404 🧭</h1><p className="mt-1">{x('এই পাতাটি খুঁজে পাওয়া যায়নি।', 'We could not find this page.')}</p><LinkButton to="/" className="mt-3">{x('হোমে ফিরি', 'Back to home')}</LinkButton></Card>;
}

export function App() {
  return (
    <HashRouter>
      <Suspense fallback={<Loading />}>
        <Routes>
          <Route element={<Layout />}>
            <Route index element={<Home />} />
            <Route path="about" element={<About />} />
            <Route path="paths" element={<Paths />} />
            <Route path="track/:id" element={<Track />} />
            <Route path="roadmap" element={<Roadmap />} />
            <Route path="dashboard" element={<Dashboard />} />
            <Route path="lesson/:id" element={<Lesson />} />
            <Route path="playground" element={<Playground />} />
            <Route path="games" element={<Games />} />
            <Route path="projects" element={<Projects />} />
            <Route path="projects/:id" element={<Projects />} />
            <Route path="assessments" element={<AssessmentCenter />} />
            <Route path="assessment/:id" element={<AssessmentRun />} />
            <Route path="report" element={<Report />} />
            <Route path="parent" element={<Parent />} />
            <Route path="settings" element={<Settings />} />
            <Route path="help" element={<Help />} />
            <Route path="*" element={<NotFound />} />
          </Route>
        </Routes>
      </Suspense>
    </HashRouter>
  );
}
