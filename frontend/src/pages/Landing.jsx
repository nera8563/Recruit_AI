import { Link } from "react-router-dom";
import { Button } from "../components/Button";
import { btnGhost, btnPrimary } from "../components/ui";
import ThemeToggle from "../components/ThemeToggle";

const features = [
  ["AI Resume Analyzer", "Get an instant resume score with clear fixes before you apply."],
  ["Smart Job Matching", "Every job is ranked by how well your skills fit, with missing skills shown."],
  ["Interview Practice", "Practice with an AI interviewer and get detailed feedback."],
  ["Career Suggestions", "See which career paths fit you and what to learn next."],
  ["Applicant Management", "Recruiters shortlist, reject, select and schedule interviews in one place."],
  ["Live Analytics", "Dashboards for students, recruiters and admins to track every step."],
];

const roles = [
  ["Students", "Build a profile, upload your resume, apply, and track every application."],
  ["Recruiters", "Post jobs, rank applicants by AI match score, and schedule interviews."],
  ["Admins", "Verify recruiters, moderate jobs and monitor platform analytics."],
];

const Landing = () => (
  <div className="min-h-screen bg-bg text-fg overflow-x-hidden">
    <header className="flex justify-between items-center gap-3 px-4 sm:px-6 lg:px-10 py-4 sm:py-6 max-w-[1400px] mx-auto">
      <span className="font-bold text-2xl sm:text-3xl">RecruitAI</span>
      <div className="flex items-center gap-2 sm:gap-3">
        <ThemeToggle />
        <Button asChild className={`${btnGhost} max-[400px]:!px-3 !text-sm`}>
          <Link to="/sign-in">Sign In</Link>
        </Button>
        <Button asChild className={`${btnPrimary} max-[400px]:!px-3 !text-sm`}>
          <Link to="/sign-up">Get Started</Link>
        </Button>
      </div>
    </header>

    <section className="mx-4 sm:mx-6 lg:mx-10 min-[1440px]:mx-auto max-w-[1320px] mt-2 sm:mt-6 rounded-3xl bg-gradient-to-b from-hero-from to-hero-to border border-line dark:border-transparent flex items-center justify-between gap-8 px-5 sm:px-10 lg:px-16 py-10 sm:py-16">
      <div className="max-w-2xl">
        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold leading-tight">
          Hire smarter. Get hired faster. <span className="text-accent">Powered by AI.</span>
        </h1>
        <p className="text-base sm:text-lg text-muted mt-4 sm:mt-5">
          RecruitAI connects students and recruiters with AI resume analysis, job matching and interview practice.
        </p>
        <div className="flex gap-3 mt-8 flex-wrap">
          <Button asChild className={btnPrimary}>
            <Link to="/sign-up">Create free account</Link>
          </Button>
          <Button asChild className={btnGhost}>
            <Link to="/sign-in">I already have an account</Link>
          </Button>
        </div>
      </div>
      <img src="/robot.png" alt="AI assistant" width={360} height={360} className="max-lg:hidden w-64 xl:w-80 h-auto shrink-0" />
    </section>

    <section className="mx-4 sm:mx-6 lg:mx-10 min-[1440px]:mx-auto max-w-[1320px] mt-12 sm:mt-16">
      <h2 className="text-2xl sm:text-3xl font-semibold mb-6 sm:mb-8">Everything in one platform</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {features.map(([title, text]) => (
          <div key={title} className="bg-surface border border-line rounded-2xl p-5 sm:p-6 shadow-sm dark:shadow-none">
            <h3 className="text-lg font-semibold text-fg mb-2">{title}</h3>
            <p className="text-sm text-muted">{text}</p>
          </div>
        ))}
      </div>
    </section>

    <section className="mx-4 sm:mx-6 lg:mx-10 min-[1440px]:mx-auto max-w-[1320px] mt-12 sm:mt-16">
      <h2 className="text-2xl sm:text-3xl font-semibold mb-6 sm:mb-8">Built for everyone in hiring</h2>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {roles.map(([title, text]) => (
          <div key={title} className="border border-line rounded-2xl p-6">
            <h3 className="text-xl font-semibold text-accent mb-2">{title}</h3>
            <p className="text-sm text-muted">{text}</p>
          </div>
        ))}
      </div>
    </section>

    <footer className="text-center text-sm text-muted px-4 py-10 sm:py-12 mt-10 border-t border-line">
      © {new Date().getFullYear()} RecruitAI. All rights reserved.
    </footer>
  </div>
);

export default Landing;
