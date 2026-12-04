import type {
  AnalyticsOverview,
  AnalyticsParams,
  ApiResponse,
  ChaptersAnalyticsData,
  SubjectsAnalyticsData,
  TrendParams,
  TrendsData,
} from "@/types";
import { apiConnector } from "./apiConnector";
import { analyticsEndpoints } from "./apis";
import * as mock from "./mocks/analytics.mock";

/**
 * The backend doesn't serve /analytics yet. Flip this to false once it does —
 * nothing else needs to change; the mock module can then be deleted.
 */
export const USE_ANALYTICS_MOCKS = true;

const { OVERVIEW_API, SUBJECTS_API, CHAPTERS_API, TRENDS_API } =
  analyticsEndpoints;

// Drop undefined so they don't reach the query string
const toQuery = (params: object) =>
  Object.fromEntries(
    Object.entries(params).filter(([, v]) => v !== undefined && v !== ""),
  );

const get = async <T>(url: string, params: object): Promise<ApiResponse<T>> => {
  const { data } = await apiConnector({
    method: "GET",
    url,
    params: toQuery(params),
  });
  return data;
};

export const getAnalyticsOverview = (
  params: AnalyticsParams,
): Promise<ApiResponse<AnalyticsOverview>> =>
  USE_ANALYTICS_MOCKS
    ? mock.getOverview(params)
    : get(OVERVIEW_API, params);

export const getSubjectsAnalytics = (
  params: AnalyticsParams,
): Promise<ApiResponse<SubjectsAnalyticsData>> =>
  USE_ANALYTICS_MOCKS
    ? mock.getSubjects(params)
    : get(SUBJECTS_API, params);

/** Requires subjectId and classId */
export const getChaptersAnalytics = (
  params: AnalyticsParams,
): Promise<ApiResponse<ChaptersAnalyticsData>> =>
  USE_ANALYTICS_MOCKS
    ? mock.getChapters(params)
    : get(CHAPTERS_API, params);

export const getAnalyticsTrends = (
  params: TrendParams,
): Promise<ApiResponse<TrendsData>> =>
  USE_ANALYTICS_MOCKS ? mock.getTrends(params) : get(TRENDS_API, params);
