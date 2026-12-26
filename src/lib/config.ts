export type ResearchScope = "sudan-core" | "global";

export function getAppConfig() {
  const defaultScope: ResearchScope = "sudan-core";
  return {
    openaiApiKey: process.env.OPENAI_API_KEY?.trim() || "",
    openaiResearchModel:
      process.env.OPENAI_RESEARCH_MODEL?.trim() || "gpt-5-mini",
    braveSearchApiKey: process.env.BRAVE_SEARCH_API_KEY?.trim() || "",
    reviewAdminSecret: process.env.REVIEW_ADMIN_SECRET?.trim() || "",
    defaultScope,
  };
}