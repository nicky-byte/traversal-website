import { useActiveSection } from './hooks/useActiveSection';
import { TopNav } from './components/TopNav';
import { HeroShowcase } from './components/HeroShowcase';
import { WorkspaceTour } from './components/WorkspaceTour';
import { EverydayMoments } from './components/EverydayMoments';
import { CapabilitiesSection } from './components/CapabilitiesSection';
import { SetupSection } from './components/SetupSection';
import { FinaleCta } from './components/FinaleCta';
import { Footer } from './components/Footer';

export function App() {
  const activeSection = useActiveSection();

  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>

      <TopNav activeSection={activeSection} />

      <main id="main">
        <HeroShowcase />
        <WorkspaceTour />
        <EverydayMoments />
        <CapabilitiesSection />
        <SetupSection />
        <FinaleCta />
      </main>

      <Footer />
    </>
  );
}
