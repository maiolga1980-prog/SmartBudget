import { useQuery } from "@tanstack/react-query";

export interface UsageLimits {
  isPremium: boolean;
  usage: {
    transactions: number;
    savingsGoals: number;
    goals: number;
    calculator: number;
  };
  limits: {
    transactions: number; // -1 = unlimited
    savingsGoals: number;
    goals: number;
    calculator: number;
  };
  canCreate: {
    transactions: boolean;
    savingsGoals: boolean;
    goals: boolean;
    calculator: boolean;
  };
}

export function useUsageLimits() {
  return useQuery<UsageLimits>({
    queryKey: ['/api/usage-limits'],
    enabled: true,
    staleTime: 1000 * 60 * 5, // 5 minutes - much longer cache
    refetchInterval: false, // No automatic refetch
    refetchOnWindowFocus: false, // No refetch on focus
    retry: false, // No retries to prevent loops
  });
}

export function useFeatureLimit(feature: keyof UsageLimits['usage']) {
  const { data: limits } = useUsageLimits();
  
  if (!limits) return { canUse: true, usage: 0, limit: -1, remaining: -1, isPremium: false };
  
  const usage = limits.usage?.[feature] || 0;
  const limit = limits.limits?.[feature] || -1;
  const canUse = limits.canCreate?.[feature] || limits.isPremium;
  const remaining = limit === -1 ? -1 : Math.max(0, limit - usage);
  
  return {
    canUse,
    usage,
    limit,
    remaining,
    isPremium: limits.isPremium || false
  };
}