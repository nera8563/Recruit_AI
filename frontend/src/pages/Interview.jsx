import Agent from "../components/Agent";
import { useAuth } from "../context/AuthContext";

const Interview = () => {
  const { user } = useAuth();

  return (
    <div className="min-h-[70vh]">
      <h3 className="text-center text-accent mt-5 text-2xl sm:text-3xl font-semibold mb-6 sm:mb-8">
       RecruitAI . . .
      </h3>
      <Agent userName={user?.name} />
    </div>
  );
};

export default Interview;
