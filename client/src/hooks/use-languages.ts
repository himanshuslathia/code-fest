import { useQuery } from "@tanstack/react-query";
import { api } from "@shared/routes";

export function useLanguages() {
  return useQuery({
    queryKey: [api.languages.list.path],
    queryFn: async () => {
      const res = await fetch(api.languages.list.path, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch languages");
      return api.languages.list.responses[200].parse(await res.json());
    },
  });
}
