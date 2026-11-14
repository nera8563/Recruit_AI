import { useCallback, useState } from "react";
import { useConversation } from "@11labs/react";
import api from "../api/axios";
import FeedbackDisplay from "./FeedbackDisplay";

const CallStatus = {
  INACTIVE: "INACTIVE",
  ACTIVE: "ACTIVE",
  CONNECTING: "CONNECTING",
  FINISHED: "FINISHED",
};

const Agent = ({ userName }) => {
  const [callStatus, setCallStatus] = useState(CallStatus.INACTIVE);
  const [conversationHistory, setConversationHistory] = useState([]);
  const [showFeedback, setShowFeedback] = useState(false);
  const [feedbackResult, setFeedbackResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const conversation = useConversation({
    onConnect: () => console.log("✅ Connected to ElevenLabs agent"),
    onDisconnect: () => console.log("🛑 Disconnected from agent"),
    onMessage: (incoming) => {
      console.log("📩 Message received:", incoming);

      if (incoming?.message) {
        const transformedMessage = {
          role: incoming.source === "ai" ? "ai" : "user",
          content: incoming.message,
          timestamp: new Date().toISOString(),
        };

        setConversationHistory((prev) => [...prev, transformedMessage]);
      }
    },
    onError: (error) => {
      console.error("❌ Error from ElevenLabs:", error);
    },
  });

  const { isSpeaking, status } = conversation;

  const handleStartCall = useCallback(async () => {
    try {
      await navigator.mediaDevices.getUserMedia({ audio: true });

      setConversationHistory([]);
      setCallStatus(CallStatus.ACTIVE);
      setShowFeedback(false);
      setFeedbackResult(null);

      const sessionId = await conversation.startSession({
        agentId: import.meta.env.VITE_AI_AGENT_ID,
      });

      console.log("🎤 Conversation started with ID:", sessionId);
    } catch (error) {
      console.error("🚫 Failed to start conversation:", error);
      setCallStatus(CallStatus.INACTIVE);
    }
  }, [conversation]);

  const handleEndCall = useCallback(async () => {
    try {
      setLoading(true);
      await conversation.endSession();
      setCallStatus(CallStatus.INACTIVE);

      let historyToEvaluate = conversationHistory;
      if (conversationHistory.length === 0) {
        historyToEvaluate = [
          {
            role: "user",
            content: "No conversation captured.",
            timestamp: new Date().toISOString(),
          },
        ];
      }

      const res = await api.post("/ai/evaluate", { conversation: historyToEvaluate });
      const evaluationJSON = res.data.evaluation;

      setFeedbackResult(evaluationJSON);
      setShowFeedback(true);
    } catch (error) {
      console.error("Error ending call or evaluating:", error);
    } finally {
      setLoading(false);
    }
  }, [conversation, conversationHistory]);

  if (showFeedback && feedbackResult) {
    return (
      <FeedbackDisplay
        feedback={feedbackResult}
        userName={userName}
        onRetry={() => {
          setFeedbackResult(null);
          setShowFeedback(false);
          setCallStatus(CallStatus.INACTIVE);
          setConversationHistory([]);
        }}
      />
    );
  }

  return (
    <div className="relative flex flex-col items-center gap-6 w-full">
      {loading && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-60 pointer-events-auto">
          <div className="text-white text-lg font-semibold text-center px-6">
            Please wait while we process your interview...
          </div>
        </div>
      )}

      <div className="flex flex-col sm:flex-row gap-6 lg:gap-10 items-center justify-between w-full">
        {/* AI Interviewer */}
        <div className="flex flex-col items-center justify-center p-4 sm:p-7 h-[300px] sm:h-[400px] bg-gradient-to-b from-hero-from to-hero-to rounded-lg border-2 border-brand/50 flex-1 sm:basis-1/2 w-full">
          <div className="relative z-10 flex items-center justify-center bg-gradient-to-l from-[#FFFFFF] to-[#CAC5FE] rounded-full size-[140px] sm:size-[200px]">
            <img src="/ai.png" alt="AI" width={200} height={200} />
            {callStatus !== CallStatus.INACTIVE && isSpeaking && (
              <span className="absolute inline-flex size-[120px] sm:size-[180px] animate-ping rounded-full bg-brand opacity-75" />
            )}
          </div>
          <h3 className="text-center text-accent mt-6 text-2xl sm:text-3xl font-semibold">
            AI Interviewer
          </h3>
        </div>

        {/* User */}
        <div className="flex flex-col items-center justify-center p-4 sm:p-7 h-[300px] sm:h-[400px] bg-gradient-to-b from-hero-from to-hero-to rounded-lg border-2 border-brand/50 flex-1 sm:basis-1/2 w-full">
          <div className="relative z-10 flex items-center justify-center bg-gradient-to-l from-[#FFFFFF] to-[#CAC5FE] rounded-full size-[140px] sm:size-[200px]">
            <img src="/user.png" alt="User" width={110} height={110} />
            {callStatus !== CallStatus.INACTIVE && !isSpeaking && (
              <span className="absolute inline-flex size-[120px] sm:size-[180px] animate-ping rounded-full bg-brand opacity-75" />
            )}
          </div>
          <h3 className="text-center text-accent mt-6 text-2xl sm:text-3xl font-semibold">
            {userName}
          </h3>
        </div>
      </div>

      <div className="w-full flex justify-center mt-4">
        {callStatus !== CallStatus.ACTIVE ? (
          <button
            onClick={handleStartCall}
            disabled={status === "connected" || loading}
            className="relative inline-block px-7 py-3 font-bold text-sm leading-5 text-white transition-colors duration-150 bg-success-100 border border-transparent rounded-full shadow-sm focus:outline-none focus:shadow-2xl active:bg-success-200 hover:bg-success-200 min-w-28 cursor-pointer"
          >
            <span className="relative">Call</span>
          </button>
        ) : (
          <button
            onClick={handleEndCall}
            disabled={loading}
            className="inline-block px-7 py-3 text-sm font-bold leading-5 text-white transition-colors duration-150 bg-destructive-100 border border-transparent rounded-full shadow-sm focus:outline-none focus:shadow-2xl active:bg-destructive-200 hover:bg-destructive-200 min-w-28 cursor-pointer"
          >
            {loading ? "Ending..." : "End"}
          </button>
        )}
      </div>
    </div>
  );
};

export default Agent;
