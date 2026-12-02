import { useActiveSection } from './hooks/useActiveSection';
import { TopNav } from './components/TopNav';
import { HeroShowcase } from './components/HeroShowcase';
import { HowItWorksBento } from './components/HowItWorksBento';
import { EverydayMoments } from './components/EverydayMoments';
import { FeaturesBento } from './components/FeaturesBento';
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
        <HowItWorksBento />
        <EverydayMoments />
        <FeaturesBento />
        <SetupSection />
        <FinaleCta />
      </main>

      <Footer />
    </>
  );
}
