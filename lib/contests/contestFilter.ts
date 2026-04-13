export function getLastTwoMonthsRange() {
  const now = new Date();

  const start = new Date(now);
  start.setMonth(start.getMonth() - 2);
  start.setDate(1);
  start.setHours(0, 0, 0, 0);

  const end = new Date(now);
  end.setDate(0); // last day of previous month
  end.setHours(23, 59, 59, 999);

  return {
    start: start.getTime(),
    end: end.getTime(),
  };
}