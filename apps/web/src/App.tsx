import { HashRouter, Route, Routes } from 'react-router-dom';
import { ProgressProvider } from './hooks/useProgress';
import { AppLayout } from './layouts/AppLayout';
import { AnalyticsPage } from './pages/AnalyticsPage';
import { DashboardPage } from './pages/DashboardPage';
import { DsaPage } from './pages/DsaPage';
import { MarkdownSectionPage } from './pages/MarkdownSectionPage';

export function App() {
  return (
    <ProgressProvider>
      <HashRouter>
        <AppLayout>
          <Routes>
            <Route path="/" element={<DashboardPage />} />
            <Route path="/dsa" element={<DsaPage />} />
            <Route
              path="/core-cs"
              element={
                <MarkdownSectionPage
                  title="Core CS"
                  subtitle="Operating Systems, DBMS, Computer Networks, OOP, SQL, and Computer Architecture."
                  prefixes={['content/core-cs']}
                />
              }
            />
            <Route
              path="/software-engineering"
              element={
                <MarkdownSectionPage
                  title="Software Engineering"
                  subtitle="C++, Linux, Git, Debugging & Testing, Backend, Databases, APIs, Cloud/DevOps, and System Design."
                  prefixes={['content/software-engineering']}
                />
              }
            />
            <Route
              path="/projects"
              element={
                <MarkdownSectionPage
                  title="Projects"
                  subtitle="Architecture, technical decisions, development logs, testing, and resume bullets."
                  prefixes={['content/projects']}
                />
              }
            />
            <Route
              path="/open-source"
              element={
                <MarkdownSectionPage
                  title="Open Source (LLVM)"
                  subtitle="Contribution history, merged PRs, technical notes, maintainer feedback, and interview prep."
                  prefixes={['content/open-source']}
                />
              }
            />
            <Route
              path="/interview-prep"
              element={
                <MarkdownSectionPage
                  title="Interview Preparation"
                  subtitle="DSA interviews, technical CS questions, project deep dives, behavioral stories, and mocks."
                  prefixes={['content/interview-preparation']}
                />
              }
            />
            <Route
              path="/applications"
              element={
                <MarkdownSectionPage
                  title="Career & Applications"
                  subtitle="Target companies, internship applications, networking, and resume notes."
                  prefixes={['career']}
                />
              }
            />
            <Route path="/analytics" element={<AnalyticsPage />} />
          </Routes>
        </AppLayout>
      </HashRouter>
    </ProgressProvider>
  );
}

export default App;
