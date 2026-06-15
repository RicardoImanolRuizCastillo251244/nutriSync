export const parseDate = (dateString: string): Date => new Date(dateString);

export const isWithinLastDays = (dateString: string, days: number): boolean => {
  const targetDate = new Date(dateString);
  const limitDate = new Date();
  limitDate.setDate(limitDate.getDate() - days);
  return targetDate >= limitDate;
};

export const isSameMonth = (dateString: string, date = new Date()): boolean => {
  const targetDate = new Date(dateString);
  return targetDate.getMonth() === date.getMonth() && targetDate.getFullYear() === date.getFullYear();
};
