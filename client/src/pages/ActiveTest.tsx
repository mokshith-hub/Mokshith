import { useParams, useLocation } from "wouter";
import { useTest } from "@/hooks/use-tests";
import { useCreateSession } from "@/hooks/use-sessions";
import { useAuth } from "@/hooks/use-auth";
import Webcam from "react-webcam";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Loader2, Play, Square, RefreshCcw, AlertTriangle, CheckCircle2 } from "lucide-react";
import { useState, useRef, useEffect, useCallback } from "react";
import { useToast } from "@/hooks/use-toast";

export default function ActiveTest() {
  const params = useParams();
  const id = Number(params.id);
  const [, setLocation] = useLocation();
  const { user } = useAuth();
  const { data: test, isLoading: loadingTest } = useTest(id);
  const { mutate: createSession, isPending: saving } = useCreateSession();
  const { toast } = useToast();
  
  const webcamRef = useRef<Webcam>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [count, setCount] = useState(0);
  const [timer, setTimer] = useState(0);
  const [isFinished, setIsFinished] = useState(false);
  
  // Simulation of AI detection state
  const [aiStatus, setAiStatus] = useState<"searching" | "locked" | "active">("searching");

  // Timer logic
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isRecording) {
      interval = setInterval(() => {
        setTimer(t => t + 1);
        
        // Mocking rep counting logic for the prototype
        // In a real app, this would be triggered by PoseNet/MediaPipe
        if (Math.random() > 0.85) {
          setCount(c => c + 1);
          // Simulate flash effect on rep count
          const overlay = document.getElementById('rep-overlay');
          if (overlay) {
            overlay.classList.add('scale-150', 'text-green-400');
            setTimeout(() => overlay.classList.remove('scale-150', 'text-green-400'), 200);
          }
        }
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isRecording]);

  // Simulate AI "locking on" to the user
  useEffect(() => {
    if (!loadingTest) {
      const timer = setTimeout(() => setAiStatus("locked"), 2000);
      return () => clearTimeout(timer);
    }
  }, [loadingTest]);

  const handleStart = () => {
    setIsRecording(true);
    setAiStatus("active");
    setCount(0);
    setTimer(0);
    setIsFinished(false);
  };

  const handleStop = () => {
    setIsRecording(false);
    setIsFinished(true);
  };

  const handleSave = () => {
    if (!test || !user) return;

    // Create session payload
    const sessionData = {
      testId: test.id,
      score: count,
      isCheatFlagged: false, // In real app, this comes from AI
      videoUrl: "https://example.com/video-placeholder.mp4", // Mock
      rawMetrics: { duration: timer, accuracy: 0.95 },
      percentile: 0, // Backend calculates this
    };

    createSession(sessionData, {
      onSuccess: (data) => {
        setLocation(`/session/${data.id}`);
      }
    });
  };

  if (loadingTest || !test) {
    return (
      <div className="h-screen flex items-center justify-center bg-black">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
      </div>
    );
  }

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="h-[100dvh] bg-black text-white flex flex-col relative overflow-hidden">
      {/* Top HUD */}
      <div className="absolute top-0 left-0 right-0 z-20 p-4 flex justify-between items-start bg-gradient-to-b from-black/80 to-transparent">
        <div>
          <h2 className="text-xl font-display font-bold uppercase">{test.name}</h2>
          <div className="flex items-center gap-2 mt-1">
            <span className={`w-2 h-2 rounded-full ${aiStatus === 'locked' || aiStatus === 'active' ? 'bg-green-500 animate-pulse' : 'bg-yellow-500'}`} />
            <span className="text-xs font-mono opacity-80 uppercase">
              {aiStatus === 'searching' ? 'Calibrating AI...' : 'AI Tracking Active'}
            </span>
          </div>
        </div>
        <div className="text-right">
          <div className="text-4xl font-mono font-bold">{formatTime(timer)}</div>
        </div>
      </div>

      {/* Main Camera View */}
      <div className="flex-grow relative flex items-center justify-center bg-neutral-900">
        <Webcam
          ref={webcamRef}
          audio={false}
          className="absolute inset-0 w-full h-full object-cover opacity-80"
          mirrored
        />
        
        {/* Skeletal Overlay (Mock) */}
        {(aiStatus === 'locked' || aiStatus === 'active') && (
          <div className="absolute inset-0 pointer-events-none">
            {/* Scanline effect */}
            <div className="scanline"></div>
            
            {/* Center Focus Frame */}
            <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-64 h-64 border-2 border-primary/50 rounded-lg">
              <div className="absolute top-0 left-0 w-4 h-4 border-t-4 border-l-4 border-primary -mt-1 -ml-1"></div>
              <div className="absolute top-0 right-0 w-4 h-4 border-t-4 border-r-4 border-primary -mt-1 -mr-1"></div>
              <div className="absolute bottom-0 left-0 w-4 h-4 border-b-4 border-l-4 border-primary -mb-1 -ml-1"></div>
              <div className="absolute bottom-0 right-0 w-4 h-4 border-b-4 border-r-4 border-primary -mb-1 -mr-1"></div>
            </div>
          </div>
        )}

        {/* Big Center Counter */}
        <div 
          id="rep-overlay"
          className="relative z-10 text-9xl font-display font-bold drop-shadow-lg transition-transform duration-200"
        >
          {count}
        </div>
      </div>

      {/* Bottom Controls */}
      <div className="absolute bottom-0 left-0 right-0 z-20 p-6 bg-gradient-to-t from-black/90 to-transparent pt-20">
        <div className="max-w-md mx-auto flex items-center justify-center gap-6">
          {!isRecording && !isFinished && (
            <Button 
              size="lg" 
              className="h-20 w-20 rounded-full bg-primary hover:bg-primary/90 shadow-[0_0_30px_rgba(59,130,246,0.5)] border-4 border-white/20"
              onClick={handleStart}
            >
              <Play className="h-8 w-8 ml-1" />
            </Button>
          )}

          {isRecording && (
            <Button 
              size="lg" 
              variant="destructive"
              className="h-20 w-20 rounded-full shadow-[0_0_30px_rgba(239,68,68,0.5)] border-4 border-white/20"
              onClick={handleStop}
            >
              <Square className="h-8 w-8" />
            </Button>
          )}

          {isFinished && (
            <div className="flex gap-4 w-full">
               <Button 
                variant="outline" 
                size="lg"
                className="flex-1 bg-white/10 border-white/20 text-white hover:bg-white/20"
                onClick={() => {
                  setCount(0);
                  setTimer(0);
                  setIsFinished(false);
                }}
              >
                <RefreshCcw className="mr-2 h-5 w-5" /> Retake
              </Button>
              <Button 
                size="lg"
                className="flex-1 bg-green-600 hover:bg-green-700 text-white"
                onClick={handleSave}
                disabled={saving}
              >
                {saving ? (
                  <Loader2 className="h-5 w-5 animate-spin" />
                ) : (
                  <>
                    <CheckCircle2 className="mr-2 h-5 w-5" /> Save Result
                  </>
                )}
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
