import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { HomeIcon, ArrowLeftIcon } from "@heroicons/react/24/solid";
import api from "../api/axios";

const FeedbackItem = ({ label, score, color }) => (
  <div className="bg-surface p-5 rounded-md border border-line">
    <div className="text-muted text-sm mb-1">{label}</div>
    <div className={`text-3xl font-bold ${color}`}>{score}/100</div>
  </div>
);

const getColor = (score) => {
  if (score >= 85) return "text-green-500";
  if (score >= 60) return "text-yellow-500";
  return "text-red-500";
};

const parseScore = (value) => (value ? Math.round(parseFloat(value)) : 0);

const FeedbackPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [interview, setInterview] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const res = await api.get(`/feedback/${id}`);
        setInterview(res.data.feedback);
      } catch (error) {
        console.error("Error fetching data:", error);
        setNotFound(true);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [id]);

  if (loading) {
    return <p className="text-fg text-center mt-10">Loading...</p>;
  }

  if (notFound || !interview) {
    return <p className="text-red-500 text-center mt-10">Interview not found.</p>;
  }

  const parsedSuggestions =
    interview.suggestions?.split(",").map((s) => s.trim()).filter((s) => s !== "") || [];

  return (
    <div className="flex flex-col items-center gap-8 w-full max-w-3xl mx-auto p-6">
      <button
        onClick={() => navigate(-1)}
        className="flex items-center gap-2 px-4 py-2 bg-surface-2 text-fg rounded-md font-semibold hover:bg-surface-3 cursor-pointer shadow-md self-start"
        aria-label="Go back"
      >
        <ArrowLeftIcon className="w-5 h-5" />
        Back
      </button>

      <h2 className="text-3xl sm:text-4xl font-bold text-center w-full">
        Interview Feedback for {interview.role}
      </h2>

      <p className="text-md text-muted mt-2 text-center">
        Name: <span className="text-fg font-medium">{interview.name}</span>
      </p>

      <p className="text-md text-muted mt-0 text-center">
        Email: <span className="text-fg font-medium">{interview.email}</span>
      </p>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 w-full">
        <FeedbackItem
          label="Communication Skills"
          score={parseScore(interview.communication)}
          color={getColor(parseScore(interview.communication))}
        />
        <FeedbackItem
          label="Technical Knowledge"
          score={parseScore(interview.technical)}
          color={getColor(parseScore(interview.technical))}
        />
        <FeedbackItem
          label="Problem-Solving"
          score={parseScore(interview.problem_solving)}
          color={getColor(parseScore(interview.problem_solving))}
        />
        <FeedbackItem
          label="Cultural & Role Fit"
          score={parseScore(interview.cultural_fit)}
          color={getColor(parseScore(interview.cultural_fit))}
        />
        <FeedbackItem
          label="Confidence & Clarity"
          score={parseScore(interview.confidence)}
          color={getColor(parseScore(interview.confidence))}
        />
      </div>

      <div className="w-full bg-surface-2 p-6 rounded-lg border border-line-2 text-fg">
        <h3 className="text-xl font-semibold mb-2">Overall Feedback</h3>
        <p className="text-muted">{interview.summary || "No summary available."}</p>

        {parsedSuggestions.length > 0 && (
          <>
            <h4 className="mt-4 text-lg font-semibold">Suggestions for Improvement</h4>
            <ul className="list-disc list-inside mt-2 space-y-1 text-muted">
              {parsedSuggestions.map((s, idx) => (
                <li key={idx}>{s}</li>
              ))}
            </ul>
          </>
        )}
      </div>

      <button
        onClick={() => navigate("/")}
        className="flex items-center gap-2 px-6 py-3 bg-surface-2 text-fg rounded-full font-semibold hover:bg-surface-3 cursor-pointer"
      >
        <HomeIcon className="w-5 h-5" />
        Go to Home
      </button>
    </div>
  );
};

export default FeedbackPage;
