import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import api from "../api/axios";
import InputBox from "../components/InputBox";
import { AuthCard } from "../components/ui";

const ForgotPassword = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await api.post("/auth/forgot", { email });
      setSent(res.data);
    } catch (error) {
      toast.error(error?.response?.data?.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthCard title="Forgot password" subtitle="Enter your email and we will send you a reset link.">
      {sent ? (
        <div className="space-y-5 text-center">
          <p className="text-muted">{sent.message}</p>
          {sent.demoToken && (
            <button
              onClick={() => navigate(`/reset-password?token=${sent.demoToken}`)}
              className="w-full bg-brand hover:bg-brand/80 text-on-brand py-3 rounded-full font-semibold cursor-pointer"
            >
              Open reset link (demo)
            </button>
          )}
          <p className="text-xs text-muted">In the real app this link arrives by email.</p>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-6">
          <InputBox label="Email" name="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-brand hover:bg-brand/80 text-on-brand py-3 rounded-full font-semibold cursor-pointer disabled:opacity-60"
          >
            {loading ? "Sending..." : "Send reset link"}
          </button>
        </form>
      )}
      <p className="text-center mt-8 text-sm text-muted">
        <Link to="/sign-in" className="text-fg font-semibold">Back to sign in</Link>
      </p>
    </AuthCard>
  );
};

export default ForgotPassword;
