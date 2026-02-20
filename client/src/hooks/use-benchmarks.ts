import { useQuery } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";

interface BenchmarkParams {
  testId: number;
  score: number;
  ageGroup: string;
  gender: string;
}

export function useBenchmarkScore(params: BenchmarkParams | null) {
  return useQuery({
    queryKey: [api.benchmarks.getScore.path, params],
    queryFn: async () => {
      if (!params) return null;
      
      // Manually construct query string since buildUrl is primarily for path params
      const queryParams = new URLSearchParams({
        testId: params.testId.toString(),
        score: params.score.toString(),
        ageGroup: params.ageGroup,
        gender: params.gender
      });

      const url = `${api.benchmarks.getScore.path}?${queryParams.toString()}`;
      
      const res = await fetch(url, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch benchmark score");
      
      return api.benchmarks.getScore.responses[200].parse(await res.json());
    },
    enabled: !!params,
  });
}
