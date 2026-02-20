import { Test } from "@shared/schema";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Dumbbell, ArrowRight, Activity, TrendingUp } from "lucide-react";
import { Link } from "wouter";

interface TestCardProps {
  test: Test;
}

export function TestCard({ test }: TestCardProps) {
  // Determine icon based on test type (basic mapping)
  const getIcon = (type: string) => {
    if (type.includes('jump')) return <TrendingUp className="w-6 h-6 text-primary" />;
    if (type.includes('squat')) return <Dumbbell className="w-6 h-6 text-primary" />;
    return <Activity className="w-6 h-6 text-primary" />;
  };

  return (
    <Card className="hover:shadow-lg transition-all duration-300 border-2 hover:border-primary/20 group">
      <CardHeader className="pb-3">
        <div className="flex justify-between items-start">
          <div className="p-3 bg-primary/10 rounded-xl group-hover:bg-primary/20 transition-colors">
            {getIcon(test.type)}
          </div>
          <span className="text-xs font-bold px-2 py-1 bg-muted rounded-full text-muted-foreground uppercase tracking-wider">
            AI Analysis
          </span>
        </div>
        <CardTitle className="mt-4 text-xl">{test.name}</CardTitle>
      </CardHeader>
      <CardContent>
        <p className="text-muted-foreground text-sm line-clamp-2">
          {test.description}
        </p>
      </CardContent>
      <CardFooter>
        <Link href={`/test/${test.id}`} className="w-full">
          <Button className="w-full group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
            Start Test <ArrowRight className="w-4 h-4 ml-2" />
          </Button>
        </Link>
      </CardFooter>
    </Card>
  );
}
