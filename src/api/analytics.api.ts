import type {
  AnalyticsOverview,
  AnalyticsParams,
  ApiResponse,
  RawChapterAnalytics,
  SubjectAnalytics,
  TrendParams,
  TrendPoint,
} from "@/types";
import { apiConnector } from "./apiConnector";
import { analyticsEndpoints } from "./apis";

const { OVERVIEW_API, SUBJECTS_API, CHAPTERS_API, TRENDS_API } =
  analyticsEndpoints;

export const getAnalyticsOverview = async (
  params: AnalyticsParams,
): Promise<ApiResponse<AnalyticsOverview>> => {
  const { data } = await apiConnector({
    method: "GET",
    url: OVERVIEW_API,
    params: { ...params },
  });

  return data;
};

export const getSubjectsAnalytics = async (
  params: AnalyticsParams,
): Promise<ApiResponse<SubjectAnalytics[]>> => {
  const { data } = await apiConnector({
    method: "GET",
    url: SUBJECTS_API,
    params: { ...params },
  });

  return data;
};

/** Requires subjectId and classId */
export const getChaptersAnalytics = async (
  params: AnalyticsParams,
): Promise<ApiResponse<RawChapterAnalytics[]>> => {
  const { data } = await apiConnector({
    method: "GET",
    url: CHAPTERS_API,
    params: { ...params },
  });

  return data;
};

export const getAnalyticsTrends = async (
  params: TrendParams,
): Promise<ApiResponse<TrendPoint[]>> => {
  const { data } = await apiConnector({
    method: "GET",
    url: TRENDS_API,
    params: { ...params },
  });

  return data;
};
