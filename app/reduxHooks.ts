export const getDaysLeft = (dateString: string): number => {
  const [day, month, year] = dateString.split('/').map(Number);
  const reminderDate = new Date(year, month - 1, day);
  const today = new Date();

  // נוודא שאין חישוב שליליים
  const diffTime = reminderDate.getTime() - today.getTime();
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

  return diffDays;
};
