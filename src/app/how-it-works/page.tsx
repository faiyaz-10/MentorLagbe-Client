import Link from "next/link";
import { ArrowUpRight, Search, Send, Sparkles, UserRoundCheck } from "lucide-react";
import { SectionHeading } from "@/components/section-heading";
import { Reveal } from "@/components/reveal";

const learnerSteps = [
  { number: "01", title: "Tell us what you're working towards", text: "Browse by subject, class level, mode and budget. Each listing gives you clear details before you reach out." },
  { number: "02", title: "Choose a mentor who fits", text: "Compare learning formats, schedules and tuition fees. Save opportunities that feel right for you." },
  { number: "03", title: "Send your application", text: "Share your contact details and preferred schedule. Your application appears in your student dashboard." },
  { number: "04", title: "Start learning with confidence", text: "Track your status and coordinate next steps with the tutor after your application is accepted." },
];
const tutorSteps = [
  { number: "01", title: "Create your tutor profile", text: "Introduce your experience, teaching style and the subjects you love to teach." },
  { number: "02", title: "Publish a tuition opportunity", text: "Add the class level, fee, mode, schedule and a clear description. Your listing goes to admin review." },
  { number: "03", title: "Review student applications", text: "See each applicant's schedule and learning note, then accept or reject the request from your dashboard." },
];

export default function HowItWorksPage() {
  return <><section className="page-hero"><div className="page-hero-inner"><div className="breadcrumbs"><Link href="/">Home</Link><span>·</span><strong>How it works</strong></div><span className="eyebrow"><i/> Clear steps. Meaningful progress.</span><h1>Less searching. More <span className="text-highlight">learning.</span></h1><p>MentorLagbe brings students and tutors into one organised space — from the first search to the first session.</p></div></section>
    <section className="how-page"><div className="container-wide how-page-grid"><div><img src="https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=1200&auto=format&fit=crop&q=85" alt="Students sharing ideas while learning together"/><div className="activity-callout" style={{ marginTop: 18 }}><span><Sparkles size={18}/></span><h3>Learning that feels more human.</h3><p>Clear details, direct applications and one place to keep track of your next step.</p><Link href="/tuitions">Explore opportunities <ArrowUpRight size={14}/></Link></div></div><div><SectionHeading eyebrow="For students and parents" title={<>Your search, made <span className="text-highlight">simpler.</span></>} description="A focused flow helps you find the right tutor without unnecessary back-and-forth."/>{learnerSteps.map((step, index) => <Reveal key={step.number} delay={index * .08}><div className="how-detail-step"><span>{step.number}</span><div><h3>{step.title}</h3><p>{step.text}</p></div></div></Reveal>)}<Link className="button button-dark" href="/tuitions" style={{ marginTop: 24 }}>Find a tuition <Search size={15}/></Link></div></div></section>
    <section className="how-section"><div className="container-wide how-grid"><div className="how-copy"><SectionHeading eyebrow="For tutors and mentors" title={<>Make your teaching <span className="text-highlight">discoverable.</span></>} description="A simple, professional way to share the learning experiences you offer and manage every enquiry."/>{tutorSteps.map((step, index) => <Reveal key={step.number} delay={index * .08}><div className="step-item"><span className="step-number">{step.number}</span><div><h3>{step.title}</h3><p>{step.text}</p></div></div></Reveal>)}<Link href="/sign-up" className="button button-dark" style={{ marginTop: 24 }}>Join as a tutor <UserRoundCheck size={15}/></Link></div><div className="how-image-wrap"><img src="https://images.unsplash.com/photo-1524178232363-1fb2b075b655?w=1200&auto=format&fit=crop&q=85" alt="Tutor guiding a small group of learners"/><div className="how-image-caption"><strong>Teach with purpose.</strong><span>Your skills deserve a thoughtful place to grow.</span></div></div></div></section>
    <section className="cta-section"><div className="container-wide"><div className="cta-panel"><div className="cta-copy"><span className="eyebrow"><i/> MAKE THE FIRST MOVE</span><h2>Ready when you are.</h2><p>Your next great learning connection could be just one search away.</p></div><Link href="/sign-up" className="button button-dark">Create your account <Send size={15}/></Link></div></div></section>
  </>;
}
