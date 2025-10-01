// Minimal SM-18-like spaced repetition model (simplified)

import { Flashcard, Grade } from "@/domain/entities/Flashcard.entity";
import { formatElapsedTime } from "./time.util";


export interface SM18Config {
  /** learning rate for increase stability when remember */
  alpha: number;
  /** Coefficient for stability when not remember */
  beta: number;
  /** tốc độ điều chỉnh Difficulty */
  gamma: number;
  /** ngưỡng retrievability mục tiêu để hẹn lịch */
  theta: number;
  /** giới hạn Stability để tránh trôi vô hạn */
  minS: number;
  maxS: number;
  /** giới hạn Difficulty (0=dễ, 1=khó) */
  minD: number;
  maxD: number;
}

export const DefaultConfig: SM18Config = {
  alpha: 0.25,
  beta: 0.01,
  gamma: 0.08,
  theta: 0.8,
  minS: 1e-3,
  maxS: 3650,
  minD: 0,
  maxD: 1,
};

export type CardState = Pick<Flashcard,
  "stability" | "difficulty" | "lastReview" | "nextReview" | "reviewCount"
>;

export interface ReviewInput {
  /** điểm người dùng chấm 0..5 */
  grade: Grade;
  /** thời điểm diễn ra review (epoch ms) */
  nowTs: number;
}

export interface ReviewResult {
  oldStability: number;
  oldDifficulty: number;
  newStability: number;
  newDifficulty: number;
  /** số ngày từ lần ôn gần nhất tới lần này */
  elapsedDays: number;
  /** khoảng lặp kế tiếp (ngày) */
  nextIntervalDays: number;
  /** retrievability tại thời điểm review (ước lượng trước update) */
  currentRetrievability: number;
  /** trạng thái thẻ sau update */
  newState: CardState;

  intervalFormat: string
}

/** Map grade -> hệ số ảnh hưởng khi đúng/sai */
function fGrade(grade: Grade): number {
  // 4,3: đúng mức độ khác nhau; 2,1,0: sai
  switch (grade) {
    case 4: return 1.0;
    case 3: return 0.7;
    case 2: return 0.1;
    case 1: return -1.0;
    case 0: return -3.0;
  }
}

/** Retrievability theo thời gian t (ngày) và Stability S */
export function retrievability(tDays: number, S: number): number {
  // R(t) = exp(-t / S), bảo vệ chia 0
  const Ssafe = Math.max(S, 1e-6);
  return Math.exp(-tDays / Ssafe);
}

/** Tính khoảng lặp sao cho R xuống tới theta */
export function intervalFromS(S: number, theta: number): number {
  const th = Math.min(Math.max(theta, 1e-6), 0.999999);
  return -S * Math.log(th);
}

/** Khởi tạo thẻ mới (prior) */
export function initCard(now: number, opts?: Partial<CardState>): CardState {
  const base: CardState = {
    stability: 1.0,               // mới học: nhớ rất ngắn
    difficulty: 0.3,               // mặc định khá dễ
    lastReview: now,
    nextReview: now,
    reviewCount: 0,
  };
  return { ...base, ...opts };
}

/** mili giây mỗi ngày */
export const DAY_MS = 24 * 60 * 60 * 1000;
const dayMs = (d: number) => Math.max(0, d) * DAY_MS;

/** Cập nhật sau một lần review theo SM-18 tối giản */
export function reviewCard(
  state: CardState,
  input: ReviewInput,
  cfg: SM18Config = DefaultConfig,
): ReviewResult {
  const { grade, nowTs } = input;
  const elapsedDays = Math.max(0, (nowTs - state.lastReview) / DAY_MS);

  // 1) Ước lượng retrievability hiện tại (trước khi update)
  const R_now = retrievability(elapsedDays, state.stability);

  // 2) Update Stability S
  // 3) Update Difficulty D

  // tăng S theo (1 + alpha * (1-D) * f(grade))
  let boost = 1 + cfg.alpha * (1 - state.difficulty) * fGrade(grade);

  if (state.stability < 1e-3) {
    boost = boost * 10
  } else if (state.stability < 1e-2) {
    boost = boost * 8
  } else if (state.stability < 2 && grade >= 2) {
    boost = boost * 5
  } else if (state.stability < 5) {
    boost = boost * 2
  } else if (state.stability > 95) {
    boost = boost * 0.9
  } else if (state.stability > 1000) {
    boost = boost * 0.8
  }

  let newS: number;
  let newD: number;

  newS = state.stability * Math.max(1e-6, boost);
  newD = state.difficulty - cfg.gamma * fGrade(grade)

  if (grade >= 2) {
    newD = newD * 0.9;
  } else {
    newS = newS * cfg.beta;
  }

  // clamp S
  newS = clamp(newS, cfg.minS, cfg.maxS);

  // co giãn để không vượt 0..1
  newD = clamp(newD, cfg.minD, cfg.maxD);

  // 4) Tính interval kế tiếp từ S mới & ngưỡng theta
  const nextIntervalDays = Math.max(1e-4, intervalFromS(newS, cfg.theta));

  // console.log('Boost: ', boost)
  // console.log('Interval: ', formatElapsedTime(dayMs(nextIntervalDays) / 1000))
  // console.log('Difficulty: ', newD);
  // console.log('Stability: ', newS);

  // 5) Cập nhật timestamps
  const nextReview = nowTs + dayMs(nextIntervalDays);


  const newState: CardState = {
    stability: newS,
    difficulty: newD,
    lastReview: nowTs,
    nextReview,
    reviewCount: state.reviewCount + 1,
  };


  return {
    oldStability: state.stability,
    oldDifficulty: state.difficulty,
    newStability: newS,
    newDifficulty: newD,
    elapsedDays,
    nextIntervalDays,
    currentRetrievability: R_now,
    newState: newState,
    intervalFormat: formatElapsedTime(dayMs(nextIntervalDays) / 1000, true)
  };
}

function clamp(x: number, lo: number, hi: number): number {
  return Math.min(Math.max(x, lo), hi);
}
