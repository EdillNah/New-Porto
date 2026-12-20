import { About } from './components/sections/About';
import { Contact } from './components/sections/Contact';
import { Experience } from './components/sections/Experience';
import { Hero } from './components/sections/Hero';
import { SelectedWorks } from './components/sections/SelectedWorks';
import { TechStack } from './components/sections/TechStack';
import { FluidCursor } from './components/ui/FluidCursor';
import { GlobalTvGrain } from './components/ui/GlobalTvGrain';
import { Navbar } from './components/ui/Navbar';
import { TechMarqueeDivider } from './components/ui/TechMarqueeDivider';
import { ThemeWaveOverlay } from './components/ui/ThemeWaveOverlay';
import { useLenis } from './hooks/useLenis';

export function App() {
  useLenis();

  return (
    <div className="relative min-h-dvh overflow-x-clip bg-canvas text-ink-primary">
      <GlobalTvGrain />
      <FluidCursor />
      <ThemeWaveOverlay />
      <Navbar />
      <main className="relative z-10">
        <Hero />
        <About />
        <SelectedWorks />
        <TechMarqueeDivider />
        <TechStack />
        <Experience />
      </main>
      <div className="relative z-10">
        <Contact />
      </div>
    </div>
  );
}

export default App;
