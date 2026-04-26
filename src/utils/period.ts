export const periodLabel = {
  day: "день",
  week: "неделю",
  month: "месяц",
} as const;

export type Period = keyof typeof periodLabel;

export const getSinceDate = (period: Period): Date => {
  const date = new Date();
  if (period === "day") {
    date.setDate(date.getDate() - 1);
  }
  if (period === "week") {
    date.setDate(date.getDate() - 7);
  }
  if (period === "month") {
    date.setMonth(date.getMonth() - 1);
  }
  return date;
};
