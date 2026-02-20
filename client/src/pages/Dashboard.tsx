import { useAuth } from "@/hooks/use-auth";
import { useSessions } from "@/hooks/use-sessions";
import { useTests } from "@/hooks/use-tests";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2, TrendingUp, Calendar, AlertCircle, PlayCircle, Trophy } from "lucide-react";
import { Link } from "wouter";
import { format } from "date-fns";
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';

export default function Dashboard() {
  const { user } = useAuth();
  const { data: sessions, isLoading: loadingSessions } = useSessions();
  const { data: tests } = useTests();

  // Loading State
  if (loadingSessions) {
    return (
      <div className="flex justify-center items-center h-[calc(100vh-64px)]">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  // Calculate simple stats
  const totalSessions = sessions?.length || 0;
  const recentSessions = sessions?.slice(0, 5) || [];
  
  // Prepare chart data (mock progression if not enough data)
  const chartData = sessions?.slice(0, 10).map((s, i) => ({
    date: format(new Date(s.createdAt!), 'MM/dd'),
    score: s.score || 0
  })).reverse() || [];

  return (
    <div className="container max-w-7xl mx-auto px-4 py-8">
      {/* Welcome Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-10">
        <div>
          <h1 className="text-3xl md:text-4xl font-bold mb-2">Welcome back, {user?.firstName || 'Athlete'}</h1>
          <p className="text-muted-foreground">Here's your performance overview for this week.</p>
        </div>
        <Link href="/tests">
          <Button size="lg" className="shadow-lg shadow-primary/25 hover:shadow-primary/40 transition-all">
            <PlayCircle className="mr-2 h-5 w-5" /> Start New Test
          </Button>
        </Link>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <Card className="border-l-4 border-l-primary">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Total Workouts</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold font-display">{totalSessions}</div>
            <p className="text-xs text-muted-foreground mt-1">+2 from last week</p>
          </CardContent>
        </Card>
        
        <Card className="border-l-4 border-l-accent">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Best Percentile</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold font-display text-accent">Top 12%</div>
            <p className="text-xs text-muted-foreground mt-1">Vertical Jump Test</p>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-blue-500">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Next Goal</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold font-display">Top 10%</div>
            <p className="text-xs text-muted-foreground mt-1">Reach 28 inch vertical</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Recent Activity Chart */}
        <div className="lg:col-span-2">
          <Card className="h-full">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-primary" />
                Performance Trend
              </CardTitle>
            </CardHeader>
            <CardContent className="h-[300px]">
              {chartData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={chartData}>
                    <defs>
                      <linearGradient id="colorScore" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3}/>
                        <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <XAxis dataKey="date" stroke="#888888" fontSize={12} tickLine={false} axisLine={false} />
                    <YAxis stroke="#888888" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(value) => `${value}`} />
                    <Tooltip 
                      contentStyle={{ backgroundColor: 'hsl(var(--card))', borderRadius: '8px', border: '1px solid hsl(var(--border))' }}
                      itemStyle={{ color: 'hsl(var(--foreground))' }}
                    />
                    <Area type="monotone" dataKey="score" stroke="hsl(var(--primary))" strokeWidth={2} fillOpacity={1} fill="url(#colorScore)" />
                  </AreaChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-full flex flex-col items-center justify-center text-muted-foreground">
                  <BarChart3 className="w-12 h-12 mb-4 opacity-20" />
                  <p>Complete a test to see your progress</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Recent History List */}
        <div>
          <Card className="h-full">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calendar className="w-5 h-5 text-primary" />
                Recent Sessions
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {recentSessions.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">
                    <p>No recent sessions found.</p>
                  </div>
                ) : (
                  recentSessions.map((session) => {
                    const testName = tests?.find(t => t.id === session.testId)?.name || 'Unknown Test';
                    return (
                      <Link href={`/session/${session.id}`} key={session.id}>
                        <div className="flex items-center justify-between p-3 rounded-lg hover:bg-muted/50 transition-colors cursor-pointer border border-transparent hover:border-border">
                          <div className="flex flex-col">
                            <span className="font-semibold">{testName}</span>
                            <span className="text-xs text-muted-foreground">{format(new Date(session.createdAt!), 'MMM d, yyyy')}</span>
                          </div>
                          <div className="text-right">
                            <span className="block font-bold font-display text-lg">{session.score}</span>
                            {session.isCheatFlagged && (
                              <span className="flex items-center text-xs text-destructive">
                                <AlertCircle className="w-3 h-3 mr-1" /> Flagged
                              </span>
                            )}
                          </div>
                        </div>
                      </Link>
                    );
                  })
                )}
              </div>
              {recentSessions.length > 0 && (
                <Button variant="outline" className="w-full mt-6" size="sm">View All History</Button>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

function BarChart3(props: any) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M3 3v18h18" />
      <path d="M18 17V9" />
      <path d="M13 17V5" />
      <path d="M8 17v-3" />
    </svg>
  );
}
