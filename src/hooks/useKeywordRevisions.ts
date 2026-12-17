import { getKeywordRevisions } from "@/api/keywords.api";
import { useQuery } from "@tanstack/react-query";

/**
 * Keyword revisions for a subject + class, grouped by chapter.
 * Shared by the chapter list and the flashcard screen, so opening the
 * flashcards reads the same cached response instead of passing keywords
 * through route params.
 */
export const useKeywordRevisions = (subjectId?: string, classId?: string) => {
  const query = { page: 1, limit: 100, subjectId, classId };
  return useQuery({
    queryKey: ["keyword-revisions", query],
    queryFn: () => getKeywordRevisions(query),
    enabled: !!subjectId && !!classId,
  });
};
