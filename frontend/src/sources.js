// Must match the Source enum in the backend (model/Source.java).
export const SOURCES = [
  { value: "LINKEDIN", label: "LinkedIn" },
  { value: "COMPANY_SITE", label: "Company website" },
  { value: "REFERRAL", label: "Referral" },
  { value: "RECRUITER", label: "Recruiter" },
  { value: "JOB_BOARD", label: "Job board" },
  { value: "OTHER", label: "Other" },
];

export const sourceLabel = (value) =>
  SOURCES.find((s) => s.value === value)?.label ?? "-";
