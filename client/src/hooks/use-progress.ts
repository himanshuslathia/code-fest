import { useQuery } from "@tanstack/react-query";
import { api } from "@shared/routes";

export function useUserProgress() {
  return useQuery({
    queryKey: [api.user.progress.path],
    queryFn: async () => {
      const res = await fetch(api.user.progress.path, { credentials: "include" });
      if (res.status === 401) return null;
      if (!res.ok) throw new Error("Failed to fetch progress");
      return api.user.progress.responses[200].parse(await res.json());
    },
  });
}
