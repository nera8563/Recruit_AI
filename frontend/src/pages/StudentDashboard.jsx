import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Button } from "../components/Button";
import InterviewCard from "../components/InterviewCard";
import { Card, Chip, Spinner, StatCard, StatGrid, btnPrimary } from "../components/ui";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";

const StudentDashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [interviews, setInterviews] = useState([]);

  useEffect(() => {
    api.get("/student/stats").then((res) => setStats(res.data)).catch(() => setStats({}));
    api.get("/feedback").then((res) => setInterviews(res.data.feedbacks || [])).catch(() => {});
  }, []);

  if (!stats) return <Spinner />;

  return (
    <div>
      <div className="mt-4 sm:mt-8 text-center text-2xl sm:text-4xl font-bold text-fg">
        Welcome, {user?.name?.split(" ")[0]} 👋
      </div>

      <div className="flex flex-row bg-gradient-to-b from-hero-from to-hero-to rounded-3xl my-6 sm:my-10 items-center justify-between border border-line dark:border-transparent overflow-hidden">
        <div className="flex gap-10 w-full items-center justify-between py-6 sm:py-10">
          <section className="flex flex-col gap-4 px-5 sm:px-10 lg:px-16 items-start">
            <h1 className="text-2xl sm:text-3xl font-semibold">Prepare for real interviews with your AI buddy!</h1>
            <p className="text-base sm:text-lg text-muted">
              Practice real interview questions and receive instant feedback to improve.
            </p>
            <Button asChild className={`${btnPrimary} mt-2 w-fit`}>
              <Link to="/interview">Start Interview</Link>
            </Button>
          </section>
          <section className="flex justify-center items-center max-xl:hidden pr-10">
            <img src="/robot.png" alt="Robot" width={400} height={400} className="w-72 2xl:w-96 h-auto" />
          </section>
        </div>
      </div>

      <div>
        <StatGrid>
          <StatCard label="Applications" value={stats.applied ?? 0} />
          <StatCard label="Shortlisted" value={stats.shortlisted ?? 0} />
          <StatCard label="Selected" value={stats.selected ?? 0} />
          <StatCard label="Profile complete" value={`${stats.profileCompletion ?? 0}%`} hint={stats.profileCompletion < 100 ? "Finish your profile for better matches" : "All set"} />
        </StatGrid>

        {stats.profileCompletion < 100 && (
          <Card className="mb-8 flex items-center justify-between gap-4 flex-wrap">
            <p className="text-muted">Add your skills and upload a resume so AI matching can work for you.</p>
            <Button asChild className={btnPrimary}>
              <Link to="/profile">Complete profile</Link>
            </Button>
          </Card>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 mb-10">
          <Card>
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-semibold text-fg">Top job matches</h2>
              <Link to="/matches" className="text-sm text-accent">See all</Link>
            </div>
            {!stats.hasSkills ? (
              <p className="text-muted text-sm">Add skills to your profile to see matches.</p>
            ) : (
              <div className="flex flex-col gap-3">
                {stats.topMatches?.map((j) => (
                  <Link key={j.id} to={`/jobs/${j.id}`} className="flex justify-between items-center gap-3 hover:bg-surface-2 rounded-xl p-2 -m-2">
                    <div>
                      <p className="text-fg font-medium">{j.title}</p>
                      <p className="text-xs text-muted">{j.company}, {j.location}</p>
                    </div>
                    <Chip tone={j.matchScore >= 70 ? "good" : "info"}>{j.matchScore}%</Chip>
                  </Link>
                ))}
              </div>
            )}
          </Card>

          <Card>
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-semibold text-fg">Upcoming interviews</h2>
              <Link to="/interviews" className="text-sm text-accent">See all</Link>
            </div>
            {stats.upcomingInterviews?.length ? (
              <div className="flex flex-col gap-3">
                {stats.upcomingInterviews.map((i) => (
                  <div key={i.id}>
                    <p className="text-fg font-medium">{i.jobTitle}, {i.company}</p>
                    <p className="text-xs text-muted">{i.date} at {i.time}, {i.mode}</p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-muted text-sm">No interviews scheduled yet.</p>
            )}
          </Card>
        </div>

        <section className="flex flex-col gap-6 mb-10">
          <h2 className="text-2xl sm:text-3xl font-semibold">Your Practice Interviews</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5 w-full items-stretch">
            {interviews.length === 0 ? (
              <p className="text-muted col-span-full">You haven't taken any practice interviews yet.</p>
            ) : (
              interviews.map((i) => <InterviewCard {...i} key={i._id} />)
            )}
          </div>
        </section>
      </div>
    </div>
  );
};

export default StudentDashboard;
