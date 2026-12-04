import Hero from "@/components/hero/Hero";
import About from "@/components/sections/About";
import Services from "@/components/sections/Services";
import Nursery from "@/components/sections/Nursery";
import Process from "@/components/sections/Process";
import Projects from "@/components/sections/ProjectsHome";
import Equipment from "@/components/sections/Equipment";
import Materials from "@/components/sections/Materials";
import Contact from "@/components/sections/Contact";
import type { PageProps } from "@/components/page/kit";

/** Главная: первый экран и восемь блоков; каждый блок ведёт на свою страницу. */
export default function Home({ onOpenPresentation }: PageProps) {
  return (
    <>
      <Hero onOpenPresentation={onOpenPresentation} />
      <About />
      <Services />
      <Nursery />
      <Process />
      <Projects />
      <Equipment />
      <Materials />
      <Contact />
    </>
  );
}
