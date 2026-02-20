import { useParams, Link } from "wouter";
import { useSession } from "@/hooks/use-sessions";
import { useTests } from "@/hooks/use-tests";
import { useBenchmarkScore } from "@/hooks/use-benchmarks";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2, ArrowLeft, Share2, AlertTriangle, Trophy, TrendingUp } from "lucide-react";
import { motion } from "framer-motion";

export default function SessionResults() {
  const params = useParams();
  const id = Number(params.id);
  const { data: session, isLoading: loadingSession } = useSession(id);
  const { data: tests } = useTests();

  const test = tests?.find(t => t.id === session?.testId);

  // Fetch benchmark only if we have session data
  const { data: benchmark } = useBenchmarkScore(
    session && test ? {
      testId: test.id,
      score: session.score || 0,
      ageGroup: "18-25", // Mock - would come from user profile
      gender: "M" // Mock - would come from user profile
    } : null
  );

  if (loadingSession || !session) {
    return (
      <div className="h-screen flex items-center justify-center">
        <Loader2 className="h-10 w-10 animate-spin text-primary" />
      </div>
    );
  }

  const percentile = benchmark?.percentile || session.percentile || 0;

  return (
    <div className="container max-w-4xl mx-auto px-4 py-8">
      <Link href="/dashboard">
        <Button variant="ghost" className="mb-6 pl-0 hover:pl-2 transition-all">
          <ArrowLeft className="mr-2 h-4 w-4" /> Back to Dashboard
        </Button>
      </Link>

      <div className="text-center mb-10">
        <h1 className="text-4xl font-display font-bold uppercase mb-2">{test?.name} Results</h1>
        <p className="text-muted-foreground">Session ID: #{session.id.toString().padStart(6, '0')}</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
        {/* Score Card */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5 }}
        >
          <Card className="h-full border-primary/20 bg-gradient-to-br from-background to-primary/5">
            <CardHeader className="text-center pb-2">
              <CardTitle className="text-muted-foreground uppercase text-sm font-semibold tracking-wider">Your Score</CardTitle>
            </CardHeader>
            <CardContent className="text-center py-8">
              <span className="text-8xl font-display font-bold text-foreground block mb-2">
                {session.score}
              </span>
              <span className="text-muted-foreground font-medium uppercase tracking-widest">
                {test?.type.includes('jump') ? 'Inches' : 'Reps'}
              </span>
            </CardContent>
          </Card>
        </motion.div>

        {/* Percentile Card */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, delay: 0.2 }}
        >
          <Card className="h-full border-accent/20 bg-gradient-to-br from-background to-accent/5">
            <CardHeader className="text-center pb-2">
              <CardTitle className="text-muted-foreground uppercase text-sm font-semibold tracking-wider">Global Ranking</CardTitle>
            </CardHeader>
            <CardContent className="text-center py-8 flex flex-col items-center justify-center">
              <div className="relative w-32 h-32 flex items-center justify-center mb-4">
                <svg className="w-full h-full transform -rotate-90">
                  <circle
                    cx="64"
                    cy="64"
                    r="56"
                    stroke="currentColor"
                    strokeWidth="8"
                    fill="none"
                    className="text-muted/30"
                  />
                  <circle
                    cx="64"
                    cy="64"
                    r="56"
                    stroke="currentColor"
                    strokeWidth="8"
                    fill="none"
                    strokeDasharray={351.86}
                    strokeDashoffset={351.86 - (351.86 * percentile) / 100}
                    className="text-accent transition-all duration-1000 ease-out"
                  />
                </svg>
                <Trophy className="absolute w-12 h-12 text-accent" />
              </div>
              <p className="text-2xl font-bold">Top {100 - Math.round(percentile)}%</p>
              <p className="text-sm text-muted-foreground">Better than {Math.round(percentile)}% of users</p>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Analysis Details */}
      <Card className="mb-8">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-primary" />
            AI Performance Analysis
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 bg-muted/50 rounded-lg">
              <span className="font-medium">Form Quality</span>
              <span className="text-green-600 font-bold">95% Excellent</span>
            </div>
            
            <div className="flex items-center justify-between p-4 bg-muted/50 rounded-lg">
              <span className="font-medium">Tempo / Speed</span>
              <span className="text-blue-600 font-bold">Consistent</span>
            </div>

            {session.isCheatFlagged && (
              <div className="flex items-start gap-3 p-4 bg-destructive/10 border border-destructive/20 rounded-lg">
                <AlertTriangle className="w-5 h-5 text-destructive shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-bold text-destructive">Potential Form Issue Detected</h4>
                  <p className="text-sm text-destructive/80 mt-1">
                    {session.cheatReason || "Incomplete range of motion detected on reps 12, 13. Ensure full extension."}
                  </p>
                </div>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      <div className="flex gap-4">
        <Link href="/tests" className="flex-1">
          <Button size="lg" className="w-full">Start Another Test</Button>
        </Link>
        <Button variant="outline" size="lg" className="flex-1">
          <Share2 className="mr-2 h-4 w-4" /> Share Result
        </Button>
      </div>
    </div>
  );
}
