import { useCallback, useRef, useState } from "react";
import { useConversation } from "@11labs/react";
import { toast } from "sonner";
import api from "../api/axios";
import FeedbackDisplay from "./FeedbackDisplay";

const CallStatus = {
  INACTIVE: "INACTIVE",
  ACTIVE: "ACTIVE",
  CONNECTING: "CONNECTING",
  FINISHED: "FINISHED",
};


const END_COMMAND =
  /\b(end|stop|finish|terminate|quit|close|cancel|exit)\s+(?:(?:the|this|my|our|it|now|please|right now|mock)\s+){0,3}(interview|call|session|conversation)\b|\b(interview|call)\s+(band|khatam|khatm)\b/i;

const Agent = ({ userName }) => {
  const [callStatus, setCallStatus] = useState(CallStatus.INACTIVE);
  const [conversationHistory, setConversationHistory] = useState([]);
  const [showFeedback, setShowFeedback] = useState(false);
  const [feedbackResult, setFeedbackResult] = useState(null);
  const [loading, setLoading] = useState(false);
  // transcript kept when evaluation failed, so the interview is never lost and can be retried
  const [pendingHistory, setPendingHistory] = useState(null);

  // Refs so the voice callbacks (created once) always see the latest values.
  const historyRef = useRef([]);
  const activeRef = useRef(false); // true while a call is running
  const endingRef = useRef(false); // true once an end has started, so it only runs once
  const endCallRef = useRef(() => {});

  const conversation = useConversation({
    onConnect: () => console.log("✅ Connected to ElevenLabs agent"),
    onDisconnect: () => {
      console.log("🛑 Disconnected from agent");
      // The agent ended the call itself (for example its end_call tool): finish and evaluate normally.
      if (activeRef.current && !endingRef.current) endCallRef.current();
    },
    onMessage: (incoming) => {
      console.log("📩 Message received:", incoming);

      if (incoming?.message) {
        const transformedMessage = {
          role: incoming.source === "ai" ? "ai" : "user",
          content: incoming.message,
          timestamp: new Date().toISOString(),
        };

        // "End the interview" said out loud: do not store the command as an answer, just finish.
        if (transformedMessage.role === "user" && END_COMMAND.test(incoming.message)) {
          if (!endingRef.current) {
            toast.info("Ending the interview...");
            endCallRef.current();
          }
          return;
        }

        historyRef.current = [...historyRef.current, transformedMessage];
        setConversationHistory(historyRef.current);
      }
    },
    onError: (error) => {
      console.error("❌ Error from ElevenLabs:", error);
      toast.error("The voice connection had a problem. If it keeps happening, end the call and try again.");
    },
  });

  const { isSpeaking, status } = conversation;

  const handleStartCall = useCallback(async () => {
    try {
      await navigator.mediaDevices.getUserMedia({ audio: true });

      historyRef.current = [];
      endingRef.current = false;
      setConversationHistory([]);
      setPendingHistory(null);
      setCallStatus(CallStatus.ACTIVE);
      activeRef.current = true;
      setShowFeedback(false);
      setFeedbackResult(null);

      const sessionId = await conversation.startSession({
        agentId: import.meta.env.VITE_AI_AGENT_ID,
        // Optional: if you add a client tool named "end_interview" to the agent in the ElevenLabs dashboard,
        // the agent itself can end the interview when the candidate asks.
        clientTools: {
          end_interview: () => {
            if (!endingRef.current) endCallRef.current();
            return "Interview ended.";
          },
        },
      });

      console.log("🎤 Conversation started with ID:", sessionId);
    } catch (error) {
      console.error("🚫 Failed to start conversation:", error);
      activeRef.current = false;
      setCallStatus(CallStatus.INACTIVE);
      toast.error(
        error?.name === "NotAllowedError"
          ? "Microphone access was blocked. Allow the microphone in your browser and try again."
          : "Could not start the interview. Check your microphone and internet connection, then try again."
      );
    }
  }, [conversation]);

  const evaluate = useCallback(async (history) => {
    setLoading(true);
    try {
      const res = await api.post("/ai/evaluate", { conversation: history });
      setPendingHistory(null);
      setFeedbackResult(res.data.evaluation);
      setShowFeedback(true);
    } catch (error) {
      console.error("Error evaluating interview:", error);
      setPendingHistory(history); // keep the transcript so "Try again" can re-send it
      toast.error(error?.response?.data?.message || "We could not evaluate your interview. Your answers are saved here, so you can try again.");
    } finally {
      setLoading(false);
    }
  }, []);

  const handleEndCall = useCallback(async () => {
    if (endingRef.current) return;
    endingRef.current = true;
    activeRef.current = false;
    try {
      await conversation.endSession();
    } catch (error) {
      console.error("Error ending session:", error); // the transcript is still evaluated below
    }
    setCallStatus(CallStatus.INACTIVE);

    const history = historyRef.current;
    if (history.filter((m) => m.role === "user").length === 0) {
      toast.info("No answers were captured, so there is nothing to evaluate. Check your microphone and try again.");
      return;
    }
    await evaluate(history);
  }, [conversation, evaluate]);
  endCallRef.current = handleEndCall;

  if (showFeedback && feedbackResult) {
    return (
      <FeedbackDisplay
        feedback={feedbackResult}
        userName={userName}
        onRetry={() => {
          setFeedbackResult(null);
          setShowFeedback(false);
          setCallStatus(CallStatus.INACTIVE);
          historyRef.current = [];
          setConversationHistory([]);
          setPendingHistory(null);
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

      {pendingHistory && callStatus === CallStatus.INACTIVE && (
        <div className="w-full max-w-xl rounded-xl border border-yellow-500/40 p-4 text-sm text-yellow-700 dark:text-yellow-300 flex items-center justify-between gap-4 flex-wrap">
          <span>Your last interview was not evaluated. Your answers are still here.</span>
          <button
            onClick={() => evaluate(pendingHistory)}
            disabled={loading}
            className="px-4 py-2 rounded-full bg-brand text-white font-semibold cursor-pointer disabled:opacity-60"
          >
            Try again
          </button>
        </div>
      )}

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