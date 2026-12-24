import Header from "@/src/components/Header";
import Footer from "@/src/components/Footer";
import Faq from "@/src/components/Faq";
import Hero from "./components/Hero";
import Mentorship from "./components/Mentorship";
import OurCourses from "./components/OurCourses";
import PreviewVideos from "./components/PreviewVideos";
import WhyChooseUs from "./components/WhyChooseUs";
import TestAcademyTools from "@/src/components/TestAcademyTools";

export default function AcademyPage() {
  return (
    <div className="site-shell min-h-screen bg-[#17253B]">
      <div className="relative z-10">
        <Header />
        <main>
          <div className="bg-white">
            <Hero />
            <WhyChooseUs />
            <PreviewVideos />
            <div className="mx-auto w-full max-w-[1200px] px-4 pb-10 sm:px-6">
              <TestAcademyTools />
            </div>
          </div>
          <div className="bg-black">
            <OurCourses />
            <Mentorship />
          </div>
          <div className="bg-[#17253B]">
            <Faq />
          </div>
        </main>
      </div>
      <Footer />
    </div>
  );
}
