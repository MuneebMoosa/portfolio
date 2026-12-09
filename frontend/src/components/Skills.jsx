import { CodeXml, FolderKanban } from "lucide-react";
import { FaReact, FaJs, FaServer, FaNodeJs, FaDatabase, FaGitAlt, FaGithub, FaDocker, FaAws, } from "react-icons/fa";
import { SiTailwindcss, SiRedux, SiFramer, SiExpress, SiMongodb, SiMysql, SiPostman, } from "react-icons/si";
import { VscVscode } from "react-icons/vsc";
import { useLayoutEffect, useRef, useState } from "react";
import { motion as Motion, useScroll, useTransform } from "framer-motion";

import SkillBar from "./skills/SkillBar";
import { useGetSkillsQuery } from "../services/portfolioApi";

const iconRegistry = {
  FaReact,
  FaJs,
  FaServer,
  FaNodeJs,
  FaDatabase,
  FaGitAlt,
  FaGithub,
  FaDocker,
  FaAws,
  SiTailwindcss,
  SiRedux,
  SiFramer,
  SiExpress,
  SiMongodb,
  SiMysql,
  SiPostman,
  VscVscode,
  CodeXml,
  FolderKanban,
};

const Skills = () => {
  const {
    data: response,
    isLoading,
    isError,
    refetch,
  } = useGetSkillsQuery();

  // Expected API response: { success: true, data: [...] }
  const skills = Array.isArray(response?.data)
    ? response.data
    : [];

  if (isLoading) {
    return (
      <section
        id="skills"
        className="min-h-[50vh] flex items-center justify-center text-[#9CA3AF]"
      >
        Loading skills...
      </section>
    );
  }

  if (isError) {
    return (
      <section
        id="skills"
        className="min-h-[50vh] flex flex-col items-center justify-center gap-4 text-[#9CA3AF]"
      >
        <p>Unable to load skills.</p>

        <button
          onClick={() => refetch()}
          className="rounded-sm border border-[#28313d] px-4 py-2 hover:border-[#E84A4A]"
        >
          Retry
        </button>
      </section>
    );
  }

  return <SkillsScroller skills={skills} />;
};

function SkillsScroller({ skills }) {
  const containerRef = useRef(null);
  const introRef = useRef(null);
  const trackRef = useRef(null);
  const [distance, setDistance] = useState(0);
  const [stacked, setStacked] = useState(false);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"],
  });
  const x = useTransform(() => -scrollYProgress.get() * distance);

  useLayoutEffect(() => {
    const track = trackRef.current;
    const intro = introRef.current;
    if (!track) return;

    function measure() {
      const tallestCard = Math.max(...Array.from(track.children, card => card.offsetHeight));
      setStacked(intro.offsetHeight + tallestCard > window.innerHeight);
      setDistance(Math.max(0, track.scrollWidth - track.clientWidth));
    }

    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(track);
    observer.observe(intro);
    window.addEventListener("resize", measure);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [skills]);

  const pinned = skills.length > 0 && !stacked && distance > 0;

  return (
    <div
      ref={containerRef}
      className="mb-[50px] md:mb-[100px]"
      id="skills"
    >
      <div className={pinned ? "h-[250vh] md:h-[300vh]" : ""}>
        <div className={`flex flex-col items-center justify-center px-6 ${pinned ? "sticky top-0 h-screen" : "min-h-screen"}`}>
          <div ref={introRef} className="flex w-full flex-col items-center">
            <h1 className="text-3xl md:text-5xl font-extrabold text-center">
              CORE{" "}
              <span className="text-[#9CA3AF]">
                COMPETENCIES
              </span>
            </h1>

            <p className="mt-6 md:mt-10 mb-10 md:mb-20 text-sm md:text-base text-[#9CA3AF] font-[family-name:var(--font-kosugi)] text-center max-w-2xl">
              The tools and technologies I use to build scalable,
              high-performance digital experiences.
            </p>
          </div>

          {skills.length === 0 ? (
            <p className="text-[#9CA3AF]">
              No skills available yet.
            </p>
          ) : (
            <div className="w-full max-w-[1200px] mx-auto px-6 md:px-10 overflow-hidden">
              <Motion.div
                ref={trackRef}
                style={{ x: pinned ? x : 0 }}
                className={`flex gap-4 md:gap-6 ${stacked ? "flex-col items-center" : ""}`}
              >
                {skills
                  .slice()
                  .sort(
                    (a, b) => (a.order ?? 0) - (b.order ?? 0)
                  )
                  .map((category) => {
                    const CategoryIcon =
                      iconRegistry[category.icon] ?? FolderKanban;

                    const categorySkills = Array.isArray(
                      category.skills
                    )
                      ? category.skills
                      : [];

                    return (
                      <div
                        key={category._id ?? category.category}
                        className="w-[300px] max-w-full md:w-[400px] flex-shrink-0 h-max p-5 bg-[#111114] border rounded-xl border-[#111827] flex flex-col items-center justify-center hover:border-[#E84A4A] hover:shadow-[0_0_30px_rgba(212,183,131,0.2)] transition-[border-color,box-shadow] duration-300"
                      >
                        {/* Category heading */}
                        <div className="flex items-center gap-3 font-[family-name:var(--font-kosugi)] mb-6 md:mb-10 mt-[10px]">
                          <div className="w-[40px] h-[40px] md:w-[50px] md:h-[50px] rounded-lg bg-[#242220] text-[#D4B783] flex justify-center items-center">
                            <CategoryIcon
                              size={20}
                              className="md:w-6 md:h-6"
                            />
                          </div>

                          <h2 className="text-xl md:text-3xl font-bold">
                            {category.category}
                          </h2>
                        </div>

                        {/* Skills and percentage bars */}
                        <div className="w-full">
                          {categorySkills.map((skill) => {
                            const Icon =
                              iconRegistry[skill.icon] ?? CodeXml;

                            return (
                              <SkillBar
                                key={skill._id ?? skill.name}
                                name={skill.name}
                                percent={skill.percent}
                                Icon={Icon}
                              />
                            );
                          })}

                          {categorySkills.length === 0 && (
                            <p className="text-sm text-[#9CA3AF] text-center">
                              No skills in this category yet.
                            </p>
                          )}
                        </div>
                      </div>
                    );
                  })}
              </Motion.div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default Skills;
