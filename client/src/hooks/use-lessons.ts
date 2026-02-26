import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";

export function useLessons(slug: string) {
  return useQuery({
    queryKey: [api.lessons.list.path, slug],
    queryFn: async () => {
      const url = buildUrl(api.lessons.list.path, { slug });
      const res = await fetch(url, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch lessons");
      return api.lessons.list.responses[200].parse(await res.json());
    },
    enabled: !!slug,
  });
}

export function useLesson(id: number) {
  return useQuery({
    queryKey: [api.lessons.get.path, id],
    queryFn: async () => {
      const url = buildUrl(api.lessons.get.path, { id });
      const res = await fetch(url, { credentials: "include" });
      if (res.status === 404) return null;
      if (!res.ok) throw new Error("Failed to fetch lesson");
      return api.lessons.get.responses[200].parse(await res.json());
    },
    enabled: !!id,
  });
}

export function useCheckCode(lessonId: number) {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (code: string) => {
      const url = buildUrl(api.lessons.checkCode.path, { id: lessonId });
      const validated = api.lessons.checkCode.input.parse({ code });
      
      const res = await fetch(url, {
        method: api.lessons.checkCode.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(validated),
        credentials: "include",
      });
      
      if (!res.ok) {
        if (res.status === 401) throw new Error("Unauthorized");
        throw new Error("Failed to check code");
      }
      
      return api.lessons.checkCode.responses[200].parse(await res.json());
    },
    onSuccess: (data) => {
      if (data.success) {
        queryClient.invalidateQueries({ queryKey: [api.user.progress.path] });
        queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] }); // Invalidate user to update XP/Level
      }
    }
  });
}

export function useLessonHint(lessonId: number) {
  return useMutation({
    mutationFn: async ({ code, error }: { code: string; error?: string }) => {
      const url = buildUrl(api.lessons.getHint.path, { id: lessonId });
      const validated = api.lessons.getHint.input.parse({ code, error });
      
      const res = await fetch(url, {
        method: api.lessons.getHint.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(validated),
        credentials: "include",
      });
      
      if (!res.ok) {
        if (res.status === 401) throw new Error("Unauthorized");
        throw new Error("Failed to get hint");
      }
      
      return api.lessons.getHint.responses[200].parse(await res.json());
    }
  });
}
