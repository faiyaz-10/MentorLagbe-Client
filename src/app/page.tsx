"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  ArrowRight,
  ArrowUpRight,
  Search,
  Atom,
  BookOpen,
  BrainCircuit,
  Check,
  Code2,
  Crown,
  GraduationCap,
  Languages,
  LayoutDashboard,
  Monitor,
  ShieldCheck,
  Star,
  TrendingUp,
  Users,
  WalletCards,
} from "lucide-react";
import { toast } from "sonner";
import { apiFetch, publicFetch } from "@/lib/api";
import { authClient } from "@/lib/auth-client";
import type { Tuition } from "@/lib/types";
import { TuitionCard } from "@/components/tuition-card";
import { SectionHeading } from "@/components/section-heading";
import { Reveal } from "@/components/reveal";

const fallbackTuitions: Tuition[] = [
  {
    id: "preview-1",
    title: "HSC Higher Mathematics — Concept to Mastery",
    subject: "Mathematics",
    classLevel: "HSC (Class 11–12)",
    mode: "Online",
    location: "Online · Google Meet",
    monthlyFee: 4500,
    daysPerWeek: 4,
    bannerImage:
      "https://images.unsplash.com/photo-1635070041078-e363dbe005cb?w=1200",
    description: "Concept-led HSC mathematics mentoring.",
    tutorName: "Nadia Rahman",
    tutorEmail: "nadia@example.com",
    approvalStatus: "approved",
    isActive: true,
    createdAt: new Date().toISOString(),
  },
  {
    id: "preview-2",
    title: "Physics for HSC — Visual Learning Batch",
    subject: "Physics",
    classLevel: "HSC (Class 11–12)",
    mode: "Offline",
    location: "Dhanmondi, Dhaka",
    monthlyFee: 5000,
    daysPerWeek: 3,
    bannerImage:
      "https://images.unsplash.com/photo-1636466497217-26a8cbeaf0aa?w=1200",
    description: "Physics with demonstrations and practice.",
    tutorName: "Arif Hossain",
    tutorEmail: "arif@example.com",
    approvalStatus: "approved",
    isActive: true,
    createdAt: new Date().toISOString(),
  },
  {
    id: "preview-3",
    title: "IELTS Speaking & Writing Studio",
    subject: "English",
    classLevel: "IELTS / Adult Learner",
    mode: "Online",
    location: "Online · Zoom",
    monthlyFee: 6000,
    daysPerWeek: 3,
    bannerImage:
      "https://images.unsplash.com/photo-1455390582262-044cdead277a?w=1200",
    description: "A personalised IELTS programme.",
    tutorName: "Sadia Islam",
    tutorEmail: "sadia@example.com",
    approvalStatus: "approved",
    isActive: true,
    createdAt: new Date().toISOString(),
  },
];

const subjects = [
  {
    name: "Mathematics",
    count: "Explore tuition options",
    icon: Atom,
    tone: "tone-a",
    linkSubject: "Mathematics",
  },
  {
    name: "Physics",
    count: "Explore tuition options",
    icon: BrainCircuit,
    tone: "tone-b",
    linkSubject: "Physics",
  },
  {
    name: "Programming",
    count: "Explore tuition options",
    icon: Code2,
    tone: "tone-c",
    linkSubject: "Programming",
  },
  {
    name: "IELTS",
    count: "Explore tuition options",
    icon: Languages,
    tone: "tone-d",
    linkSubject: "English",
  },
];

const whyFeatures = [
  {
    icon: ShieldCheck,
    title: "Admin-reviewed listings",
    description:
      "Every tuition post is reviewed before appearing publicly so students browse structured, active opportunities.",
  },
  {
    icon: WalletCards,
    title: "Clear monthly fees",
    description:
      "Compare monthly tuition rates, class levels, and weekly schedules upfront before you apply.",
  },
  {
    icon: Monitor,
    title: "Online & in-person",
    description:
      "Filter effortlessly between live online sessions and local offline batches that fit your routine.",
  },
  {
    icon: LayoutDashboard,
    title: "Dedicated workspaces",
    description:
      "Role-based dashboards keep applications, bookmarks, listings, and reviews organized in one place.",
  },
];

const testimonials = [
  {
    tag: "Student workflow",
    quote:
      "I used to feel lost before exams. A clear listing with subject, fee, and schedule helps learners pick a mentor and stay organized.",
    name: "Illustrative learner",
    role: "Student experience example",
    image: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=160",
  },
  {
    tag: "Tutor workflow",
    quote:
      "A structured space for tuition details and incoming applications lets tutors spend less time sorting messages and more time teaching.",
    name: "Illustrative tutor",
    role: "Tutor experience example",
    image: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=160",
  },
  {
    tag: "Parent workflow",
    quote:
      "Being able to compare subjects, weekly schedules, and monthly fees makes the search for academic support feel calm and transparent.",
    name: "Illustrative parent",
    role: "Parent experience example",
    image: "https://images.unsplash.com/photo-1551836022-d5d88e9218df?w=160",
  },
];

export default function HomePage() {
  const router = useRouter();
  const { data: session } = authClient.useSession();
  const currentUser = session?.user as { role?: string } | undefined;
  const [featured, setFeatured] = useState<Tuition[]>(fallbackTuitions);
  const [searchQuery, setSearchQuery] = useState("");
  const [isLive, setIsLive] = useState(false);
  const [savedIds, setSavedIds] = useState<Set<string>>(new Set());
  const [bookmarkBusyId, setBookmarkBusyId] = useState<string | null>(null);
  const [platformStats, setPlatformStats] = useState({
    approvedTuitions: 0,
    tutors: 0,
    students: 0,
    acceptanceRate: 0,
  });
  useEffect(() => {
    publicFetch<{
      data: {
        approvedTuitions: number;
        tutors: number;
        students: number;
        acceptanceRate: number;
      };
    }>("/stats/public")
      .then((result) => setPlatformStats(result.data))
      .catch(() => {});
    publicFetch<{ data: Tuition[] }>("/tuitions?limit=6")
      .then((result) => {
        if (result.data?.length) {
          setFeatured(result.data);
          setIsLive(true);
        }
      })
      .catch(() => setIsLive(false));
  }, []);

  useEffect(() => {
    if (!session?.user || currentUser?.role !== "student") {
      setSavedIds(new Set());
      return;
    }
    let active = true;
    apiFetch<{ data: Tuition[]; ids?: string[] }>("/users/bookmarks")
      .then((result) => {
        if (!active) return;
        setSavedIds(
          new Set(result.ids || (result.data || []).map((item) => item.id)),
        );
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [session?.user, currentUser?.role]);

  const toggleBookmark = useCallback(
    async (tuitionId: string) => {
      if (!session?.user) {
        toast.error("Please sign in as a student to save tuitions.");
        router.push("/sign-in?redirect=%2F");
        return;
      }
      if (currentUser?.role !== "student") {
        toast.error("Only student accounts can bookmark tuitions.");
        return;
      }
      if (!isLive) {
        toast.error("Connect the API and seed listings to bookmark tuitions.");
        return;
      }
      const isSaved = savedIds.has(tuitionId);
      setBookmarkBusyId(tuitionId);
      try {
        if (isSaved) {
          await apiFetch(`/users/bookmarks/${tuitionId}`, { method: "DELETE" });
          setSavedIds((prev) => {
            const next = new Set(prev);
            next.delete(tuitionId);
            return next;
          });
          toast.success("Removed from saved tuitions.");
        } else {
          await apiFetch(`/users/bookmarks/${tuitionId}`, { method: "POST" });
          setSavedIds((prev) => new Set(prev).add(tuitionId));
          toast.success("Saved to your shortlist.");
        }
      } catch (error) {
        const message =
          error instanceof Error
            ? error.message
            : "Could not update saved tuitions.";
        if (/upgrade to pro/i.test(message)) {
          toast.error(message, {
            action: {
              label: "Upgrade to Pro",
              onClick: () => router.push("/pricing"),
            },
          });
        } else {
          toast.error(message);
        }
      } finally {
        setBookmarkBusyId(null);
      }
    },
    [session?.user, currentUser?.role, isLive, savedIds, router],
  );

  const highlightStats = [
    {
      label: "Active Tutors",
      value:
        platformStats.tutors > 640
          ? `${platformStats.tutors.toLocaleString()}+`
          : "640+",
      icon: GraduationCap,
    },
    {
      label: "Happy Students",
      value:
        platformStats.students > 2850
          ? `${platformStats.students.toLocaleString()}+`
          : "2,850+",
      icon: Users,
    },
    {
      label: "Approved Tuitions",
      value:
        platformStats.approvedTuitions > 1320
          ? `${platformStats.approvedTuitions.toLocaleString()}+`
          : "1,320+",
      icon: BookOpen,
    },
    {
      label: "Success Rate",
      value: platformStats.acceptanceRate
        ? `${platformStats.acceptanceRate}%`
        : "96%",
      icon: TrendingUp,
    },
  ];

  return (
    <>
      <section className="hero-section">
        <div className="hero-grid">
          <motion.div
            className="hero-copy"
            initial="hidden"
            animate="show"
            variants={{
              hidden: {},
              show: {
                transition: { staggerChildren: 0.09, delayChildren: 0.05 },
              },
            }}
          >
            <motion.div
              className="hero-kicker"
              variants={{
                hidden: { opacity: 0, y: 14 },
                show: {
                  opacity: 1,
                  y: 0,
                  transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] },
                },
              }}
            >
              <span>Learning, reimagined</span> Find a mentor who gets your
              goals
            </motion.div>
            <motion.h1
              variants={{
                hidden: { opacity: 0, y: 22 },
                show: {
                  opacity: 1,
                  y: 0,
                  transition: { duration: 0.65, ease: [0.22, 1, 0.36, 1] },
                },
              }}
            >
              Find Your Ideal Tutor or <em>Mentorship Batch</em> Today
            </motion.h1>
            <motion.p
              variants={{
                hidden: { opacity: 0, y: 18 },
                show: {
                  opacity: 1,
                  y: 0,
                  transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] },
                },
              }}
            >
              Whether you are looking for a subject mentor, an exam prep batch,
              or a structured mentorship programme — discover tuitions matched
              to your goals and fees.
            </motion.p>
            <motion.form
              className="hero-search"
              variants={{
                hidden: { opacity: 0, y: 16 },
                show: {
                  opacity: 1,
                  y: 0,
                  transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] },
                },
              }}
              onSubmit={(event) => {
                event.preventDefault();
                const value = searchQuery.trim();
                router.push(
                  value
                    ? `/tuitions?search=${encodeURIComponent(value)}`
                    : "/tuitions",
                );
              }}
            >
              <Search size={17} aria-hidden="true" />
              <input
                aria-label="Search tuitions"
                placeholder="Search by subject, class level or tuition…"
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
              />
              <button className="button button-dark" type="submit">
                Search
              </button>
            </motion.form>
            <motion.div
              className="hero-actions"
              variants={{
                hidden: { opacity: 0, y: 16 },
                show: {
                  opacity: 1,
                  y: 0,
                  transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] },
                },
              }}
            >
              <Link href="/tuitions" className="button button-dark">
                Find a Tutor <ArrowUpRight size={17} />
              </Link>
              <Link href="/sign-up" className="button button-outline">
                Become a Tutor <GraduationCap size={17} />
              </Link>
            </motion.div>
            <motion.div
              className="hero-pills"
              variants={{
                hidden: { opacity: 0, y: 14 },
                show: {
                  opacity: 1,
                  y: 0,
                  transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] },
                },
              }}
            >
              <span className="hero-pill">
                <Check size={13} /> Free to start
              </span>
              <span className="hero-pill">
                <Check size={13} /> Verified listings
              </span>
              <span className="hero-pill">
                <Check size={13} /> Online + offline
              </span>
            </motion.div>
            <motion.div
              className="hero-trust"
              variants={{
                hidden: { opacity: 0, y: 14 },
                show: {
                  opacity: 1,
                  y: 0,
                  transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] },
                },
              }}
            >
              <div className="trust-avatars">
                <img
                  src="https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=120"
                  alt="Student avatar"
                />
                <img
                  src="https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=120"
                  alt="Tutor avatar"
                />
                <img
                  src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=120"
                  alt="Student avatar"
                />
                <img
                  src="https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=120"
                  alt="Tutor avatar"
                />
              </div>
              <div className="trust-copy">
                <strong>Good people. Better progress.</strong>
                <span>Thoughtful learning, one connection at a time.</span>
              </div>
            </motion.div>
          </motion.div>
          <motion.div
            className="hero-visual"
            initial={{ opacity: 0, y: 30, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{
              duration: 0.9,
              delay: 0.15,
              ease: [0.22, 1, 0.36, 1],
            }}
          >
            <div className="hero-glow" aria-hidden="true" />
            <div className="hero-bento">
              <div className="hero-image-frame">
                <img
                  src="https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=1300&auto=format&fit=crop&q=88"
                  alt="Students learning together in a bright study space"
                />
              </div>
              <div className="hero-floating-card hero-card-rating">
                <span className="rating-icon">
                  <Star size={17} fill="currentColor" />
                </span>
                <div>
                  <strong>Learning, your way</strong>
                  <small>Online, in-person or one-to-one</small>
                </div>
              </div>
              <div className="hero-floating-number">
                <strong>1:1</strong>
                <span>Personal</span>
              </div>
              <div className="hero-floating-card hero-card-note">
                <span className="note-check">
                  <Check size={17} />
                </span>
                <div>
                  <strong>Your next step, sorted.</strong>
                  <small>Mentors who get your goals.</small>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      <section className="trust-strip">
        <div className="trust-strip-inner">
          <span className="trust-strip-label">
            A learning community built around you
          </span>
          <span className="trust-wordmark">CLEAR FEES</span>
          <span className="trust-wordmark">TUTOR-LED</span>
          <span className="trust-wordmark">ONLINE + IN-PERSON</span>
          <span className="trust-wordmark">STUDENT-FIRST</span>
        </div>
      </section>

      <section className="featured-section">
        <div className="container-wide">
          <div className="section-topline">
            <SectionHeading
              eyebrow={isLive ? "Fresh opportunities" : "Preview opportunities"}
              title={
                <>
                  A good match changes{" "}
                  <span className="text-highlight">everything.</span>
                </>
              }
              description="Explore handpicked tuition opportunities from mentors who care about how you learn — not just what you score."
            />
            <Link href="/tuitions" className="section-link">
              Browse all tuitions <ArrowRight size={16} />
            </Link>
          </div>
          <div className="tuition-grid">
            {featured.slice(0, 6).map((tuition, index) => (
              <Reveal key={tuition.id} delay={index * 0.06}>
                <TuitionCard
                  tuition={tuition}
                  saved={savedIds.has(tuition.id)}
                  bookmarkBusy={bookmarkBusyId === tuition.id}
                  onToggleBookmark={isLive ? toggleBookmark : undefined}
                />
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="how-section">
        <div className="container-wide how-grid">
          <Reveal className="how-image-wrap">
            <img
              src="https://images.unsplash.com/photo-1523240795612-9a054b0db644?w=1200&auto=format&fit=crop&q=85"
              alt="A small group of students studying and sharing ideas"
            />
            <div className="how-image-caption">
              <strong>Progress, together.</strong>
              <span>Real support for the goals you care about.</span>
            </div>
          </Reveal>
          <Reveal className="how-copy" delay={0.1}>
            <SectionHeading
              eyebrow="A simpler way to grow"
              title={
                <>
                  From “where do I start?” to{" "}
                  <span className="text-highlight">“I've got this.”</span>
                </>
              }
              description="Finding the right support shouldn't feel like another exam. We make each step clear, human and easy to manage."
            />
            <div className="steps-list">
              <div className="step-item">
                <span className="step-number">01</span>
                <div>
                  <h3>Share what you want to learn</h3>
                  <p>
                    Choose your subject, class level, preferred mode and monthly
                    budget.
                  </p>
                </div>
              </div>
              <div className="step-item">
                <span className="step-number">02</span>
                <div>
                  <h3>Meet mentors who fit</h3>
                  <p>
                    Compare tutor profiles and clear tuition details before you
                    apply.
                  </p>
                </div>
              </div>
              <div className="step-item">
                <span className="step-number">03</span>
                <div>
                  <h3>Start making progress</h3>
                  <p>
                    Track your application and coordinate your learning with
                    confidence.
                  </p>
                </div>
              </div>
            </div>
            <Link
              href="/how-it-works"
              className="button button-dark"
              style={{ marginTop: 26 }}
            >
              Explore the process <ArrowUpRight size={16} />
            </Link>
          </Reveal>
        </div>
      </section>

      <section className="subjects-section">
        <div className="container-wide">
          <SectionHeading
            eyebrow="Find your focus"
            title={
              <>
                A little curiosity can take you{" "}
                <span className="text-highlight">a long way.</span>
              </>
            }
            description="Start with the subject on your mind. Discover a mentor, batch or one-to-one learning experience that fits."
          />
          <div className="subjects-grid">
            {subjects.map((subject, index) => {
              const Icon = subject.icon;
              return (
                <Reveal key={subject.name} delay={index * 0.05}>
                  <Link
                    href={`/tuitions?subject=${encodeURIComponent(subject.linkSubject)}`}
                    className={`subject-tile ${subject.tone}`}
                  >
                    <span className="subject-icon">
                      <Icon size={20} />
                    </span>
                    <strong>{subject.name}</strong>
                    <span>{subject.count}</span>
                    <ArrowUpRight className="subject-arrow" size={17} />
                  </Link>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      <section className="why-section">
        <div className="container-wide">
          <SectionHeading
            eyebrow="Why MentorLagbe"
            title={
              <>
                Built for clarity, trust, and{" "}
                <span className="text-highlight">real progress.</span>
              </>
            }
            description="Every part of the platform is designed to remove guesswork for students, parents, and tutors."
          />
          <div className="why-grid">
            {whyFeatures.map((feature, index) => {
              const Icon = feature.icon;
              return (
                <Reveal key={feature.title} delay={index * 0.06}>
                  <article className="why-card">
                    <span className="why-icon" aria-hidden="true">
                      <Icon size={20} />
                    </span>
                    <h3>{feature.title}</h3>
                    <p>{feature.description}</p>
                  </article>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      <section className="landing-pricing-section">
        <div className="container-wide">
          <div className="landing-pricing-heading">
            <SectionHeading
              eyebrow="Simple, transparent pricing"
              title={
                <>
                  A plan for every{" "}
                  <span className="text-highlight">next step.</span>
                </>
              }
              description="Start with the essentials for free, or unlock more flexibility with Pro."
            />
            <Link href="/pricing" className="section-link">
              View full pricing <ArrowRight size={16} />
            </Link>
          </div>
          <div className="landing-pricing-grid">
            <Reveal className="landing-plan-card">
              <div className="landing-plan-header">
                <span className="landing-plan-icon">
                  <BookOpen size={18} />
                </span>
                <div>
                  <span>Student plan</span>
                  <small>Learn at your own pace</small>
                </div>
              </div>
              <div className="landing-price">
                <strong>$0</strong>
                <span>Free plan · forever</span>
              </div>
              <div className="landing-pro-price landing-tier-pro">
                <Crown size={16} />
                <div>
                  <strong>$10 / month</strong>
                  <span>Pro Student</span>
                </div>
              </div>
              <ul>
                <li>
                  <Check size={15} /> Free: apply to tuition opportunities and
                  save up to 5
                </li>
                <li>
                  <Check size={15} /> Pro: unlimited saved tuitions
                </li>
                <li>
                  <Check size={15} /> Pro: priority placement in tutor applicant
                  queues
                </li>
              </ul>
              <Link
                href="/pricing"
                className="button button-dark landing-plan-cta"
              >
                Upgrade to Pro <ArrowUpRight size={15} />
              </Link>
            </Reveal>
            <Reveal className="landing-plan-card landing-plan-pro" delay={0.07}>
              <div className="landing-plan-header">
                <span className="landing-plan-icon">
                  <GraduationCap size={18} />
                </span>
                <div>
                  <span>Tutor plan</span>
                  <small>Grow your teaching practice</small>
                </div>
              </div>
              <div className="landing-price">
                <strong>$0</strong>
                <span>Free plan · forever</span>
              </div>
              <div className="landing-pro-price landing-tier-pro">
                <Crown size={16} />
                <div>
                  <strong>$15 / month</strong>
                  <span>Pro Tutor</span>
                </div>
              </div>
              <ul>
                <li>
                  <Check size={15} /> Free: create up to 2 tuition listings
                </li>
                <li>
                  <Check size={15} /> Pro: unlimited tuition listings
                </li>
                <li>
                  <Check size={15} /> Pro: profile badge and greater reach
                </li>
              </ul>
              <Link
                href="/pricing"
                className="button button-dark landing-plan-cta"
              >
                Upgrade to Pro <ArrowUpRight size={15} />
              </Link>
            </Reveal>
          </div>
        </div>
      </section>

      <section className="stats-band" aria-label="Platform highlights">
        <div className="container-wide stats-band-inner">
          {highlightStats.map((stat, index) => {
            const Icon = stat.icon;
            return (
              <Reveal
                key={stat.label}
                delay={index * 0.05}
                className="platform-stat"
              >
                <span className="platform-stat-icon" aria-hidden="true">
                  <Icon size={20} />
                </span>
                <strong>{stat.value}</strong>
                <span>{stat.label}</span>
              </Reveal>
            );
          })}
        </div>
      </section>

      <section className="testimonials-section">
        <div className="container-wide">
          <SectionHeading
            eyebrow="The experience we are building"
            title={
              <>
                The best part is{" "}
                <span className="text-highlight">what happens next.</span>
              </>
            }
            description="Illustrative scenarios showing the clearer, more supported learning experience MentorLagbe is designed to enable."
            align="center"
          />
          <div className="testimonial-grid">
            {testimonials.map((item, index) => (
              <Reveal key={item.name} delay={index * 0.07}>
                <article className="testimonial-card">
                  <span className="experience-tag">{item.tag}</span>
                  <blockquote>“{item.quote}”</blockquote>
                  <div className="testimonial-author">
                    <img src={item.image} alt={item.name} />
                    <div>
                      <strong>{item.name}</strong>
                      <span>{item.role}</span>
                    </div>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="cta-section">
        <div className="container-wide">
          <div className="cta-panel">
            <div className="cta-copy">
              <span className="eyebrow">
                <i /> YOUR NEXT CHAPTER STARTS HERE
              </span>
              <h2>Ready to make learning feel like yours?</h2>
              <p>
                Browse quality tuition listings, connect with a mentor and take
                a confident next step — at your pace.
              </p>
            </div>
            <Link href="/tuitions" className="button button-dark">
              Find your mentor <ArrowUpRight size={17} />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
