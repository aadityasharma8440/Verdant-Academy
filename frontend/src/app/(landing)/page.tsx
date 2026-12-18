import Link from "next/link";
import { ArrowRight, Award, Clock, Infinity as InfinityIcon, Layers } from "lucide-react";
import { HeroSection } from "@/components/landing/home/HeroSection";
import { TestimonialsSection } from "@/components/landing/home/TestimonialsSection";
import { CallToActionSection } from "@/components/landing/home/CallToActionSection";
import { SectionHeading } from "@/components/common/SectionHeading";
import { CategoryCard } from "@/components/landing/categories/CategoryCard";
import { CourseCard } from "@/components/landing/courses/CourseCard";
import { InstructorCard } from "@/components/landing/instructors/InstructorCard";
import { Button } from "@/components/ui/button";
import { FadeInView } from "@/components/common/animations/FadeInView";
import { StaggerGrid, StaggerItem } from "@/components/common/animations/StaggerGrid";
import { getPopularCategoriesAsync } from "@/lib/services/category.service";
import { getFeaturedCoursesAsync } from "@/lib/services/course.service";
import { getTopInstructorsAsync } from "@/lib/services/instructor.service";
import { HOW_IT_WORKS, PLATFORM_STATS, WHY_CHOOSE_US } from "@/data/about";

const BENEFIT_ICONS = {
  Award,
  Layers,
  Infinity: InfinityIcon,
  Clock,
} as const;

export default async function HomePage() {
  const popularCategories = await getPopularCategoriesAsync(8);
  const featuredCourses = await getFeaturedCoursesAsync(6);
  const topInstructors = await getTopInstructorsAsync(4);

  return (
    <>
      {/* Section 2: Hero */}
      <HeroSection />

      {/* Section 3: Platform Statistics */}
      <section className="border-b border-[#E5E7EB] bg-white py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <StaggerGrid className="grid grid-cols-2 gap-4 lg:grid-cols-4 lg:gap-6">
            {PLATFORM_STATS.map((stat) => (
              <StaggerItem key={stat.label}>
                <div className="group relative overflow-hidden rounded-[16px] border border-[#E5E7EB] bg-gradient-to-b from-[#FAF8F3] to-white p-5 text-center shadow-[0_6px_20px_-8px_rgba(31,41,55,0.08)] transition-all duration-300 hover:-translate-y-1 hover:border-[#D5E1D7] hover:shadow-[0_18px_36px_-12px_rgba(47,72,53,0.16)] sm:p-6">
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-6 top-0 h-px bg-gradient-to-r from-transparent via-[#6B8F71]/40 to-transparent"
                  />
                  <p className="text-2xl font-extrabold tracking-tight text-[#2F4835] sm:text-3xl">
                    {stat.value}
                  </p>
                  <p className="mt-1 text-sm font-semibold text-[#6B8F71]">
                    {stat.label}
                  </p>
                  <p className="mt-1 hidden text-xs text-[#6B7280] sm:block">
                    {stat.description}
                  </p>
                </div>
              </StaggerItem>
            ))}
          </StaggerGrid>
        </div>
      </section>

      {/* Section 4: Popular Categories */}
      <section className="border-b border-[#E5E7EB] bg-[#F9FAF9] py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <FadeInView>
            <SectionHeading
              badge="Browse by Discipline"
              title="Popular Learning Categories"
              description="Choose a focused track designed to build practical fluency from first principles to production."
              action={
                <Button asChild variant="outline">
                  <Link href="/categories">
                    All Categories
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </Button>
              }
            />
          </FadeInView>

          <StaggerGrid className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {popularCategories.map((category) => (
              <StaggerItem key={category.id}>
                <CategoryCard category={category} />
              </StaggerItem>
            ))}
          </StaggerGrid>
        </div>
      </section>

      {/* Section 5: Featured Courses */}
      <section className="bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <FadeInView>
            <SectionHeading
              badge="Curated Curriculum"
              title="Featured Courses"
              description="Handpicked, high-impact courses taught by experienced engineers, designers, and strategists."
              action={
                <Button asChild>
                  <Link href="/courses">
                    View All Courses
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </Button>
              }
            />
          </FadeInView>

          <StaggerGrid className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {featuredCourses.map((course) => (
              <StaggerItem key={course.id}>
                <CourseCard course={course} />
              </StaggerItem>
            ))}
          </StaggerGrid>
        </div>
      </section>

      {/* Section 6: Why Choose Us */}
      <section className="border-y border-[#E5E7EB] bg-[#F9FAF9] py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <FadeInView>
            <SectionHeading
              badge="Why Verdant Academy"
              title="Designed for Focused, Lasting Mastery"
              description="We strip away visual noise and superficial tutorials so you can learn skills that genuinely compound."
              align="center"
            />
          </FadeInView>

          <StaggerGrid className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {WHY_CHOOSE_US.map((benefit) => {
              const Icon = BENEFIT_ICONS[benefit.iconName];
              return (
                <StaggerItem key={benefit.title}>
                  <div className="group relative h-full rounded-[16px] border border-[#E5E7EB] bg-white p-6 shadow-[0_8px_24px_-10px_rgba(31,41,55,0.08)] transition-all duration-300 hover:-translate-y-1.5 hover:border-[#D5E1D7] hover:shadow-[0_22px_42px_-14px_rgba(47,72,53,0.16)]">
                    <div className="relative inline-flex">
                      <div
                        aria-hidden="true"
                        className="absolute inset-0 translate-x-1 translate-y-1 rounded-[12px] bg-[#D5E1D7]/70 transition-transform duration-300 group-hover:translate-x-1.5 group-hover:translate-y-1.5 group-hover:rotate-3"
                      />
                      <div className="relative flex h-12 w-12 items-center justify-center rounded-[12px] border border-[#D5E1D7] bg-gradient-to-br from-[#EEF3EE] to-white text-[#2F4835] shadow-xs transition-all duration-300 group-hover:from-[#6B8F71] group-hover:to-[#2F4835] group-hover:text-white">
                        <Icon className="h-5 w-5" />
                      </div>
                    </div>
                    <h3 className="mt-5 text-base font-semibold text-[#1F2937]">
                      {benefit.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#6B7280]">
                      {benefit.description}
                    </p>
                  </div>
                </StaggerItem>
              );
            })}
          </StaggerGrid>
        </div>
      </section>

      {/* Section 7: How It Works */}
      <section className="bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <FadeInView>
            <SectionHeading
              badge="Simple Process"
              title="How Verdant Academy Works"
              description="Start learning in minutes with clear paths, free lesson previews, and lifetime access."
              align="center"
            />
          </FadeInView>

          <StaggerGrid className="relative mt-12 grid grid-cols-1 gap-6 md:grid-cols-3">
            {HOW_IT_WORKS.map((item) => (
              <StaggerItem key={item.step}>
                <div className="group relative h-full rounded-[16px] border border-[#E5E7EB] bg-gradient-to-b from-[#FAF8F3] to-white p-6 shadow-[0_8px_24px_-10px_rgba(31,41,55,0.08)] transition-all duration-300 hover:-translate-y-1.5 hover:border-[#D5E1D7] hover:shadow-[0_22px_42px_-14px_rgba(47,72,53,0.16)] sm:p-7">
                  <div className="relative inline-flex">
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 translate-x-1 translate-y-1 rounded-[10px] bg-[#D5E1D7]"
                    />
                    <span className="relative inline-flex h-11 w-11 items-center justify-center rounded-[10px] bg-gradient-to-br from-[#6B8F71] to-[#2F4835] text-sm font-bold text-white shadow-sm">
                      {item.step}
                    </span>
                  </div>
                  <h3 className="mt-5 text-lg font-semibold text-[#1F2937]">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#6B7280]">
                    {item.description}
                  </p>
                </div>
              </StaggerItem>
            ))}
          </StaggerGrid>
        </div>
      </section>

      {/* Section 8: Top Instructors */}
      <section className="border-t border-[#E5E7EB] bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <FadeInView>
            <SectionHeading
              badge="Meet Your Mentors"
              title="Learn from Top Practitioners"
              description="Our instructors bring years of production leadership, thoughtful pedagogy, and real-world case studies."
              action={
                <Button asChild variant="outline">
                  <Link href="/instructors">
                    View All Instructors
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </Button>
              }
            />
          </FadeInView>

          <StaggerGrid className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {topInstructors.map((instructor) => (
              <StaggerItem key={instructor.id}>
                <InstructorCard instructor={instructor} />
              </StaggerItem>
            ))}
          </StaggerGrid>
        </div>
      </section>

      {/* Section 9: Testimonials */}
      <TestimonialsSection />

      {/* Section 10: Call To Action */}
      <FadeInView>
        <CallToActionSection />
      </FadeInView>
    </>
  );
}
