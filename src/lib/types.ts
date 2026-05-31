export interface Job {
  id: string;
  title: string;
  company: string;
  keyword: string;
  platform: "사람인" | "잡코리아" | "원티드" | "링크드인";
  location: string;
  salary: string;
  deadline: string;
  tags: string[];
  fit: number;
  jobUrl: string;       // 실제 공고 직링크
  status: JobStatus;
  memo: string;
  isNew: boolean;
  crawledAt: string;
}

export type JobStatus =
  | "미검토" | "관심" | "지원예정"
  | "지원완료" | "서류통과" | "불합격";

export interface SearchResult {
  jobs: Job[];
  keyword: string;
  error?: string;
}
