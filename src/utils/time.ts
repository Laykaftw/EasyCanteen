const isValidDate = (d: Date) => !Number.isNaN(d.getTime());

const parseDate = (value: string) => {
  const date = new Date(value);
  if (!isValidDate(date)) {
    throw new Error('Invalid date format');
  }
  return date;
};

export const ensureAfterNow = (value: string, message: string) => {
  const date = parseDate(value);
  if (date <= new Date()) {
    throw new Error(message);
  }
};

export const ensureBeforeCutoff = (cutoffIso: string, message: string) => {
  const cutoff = parseDate(cutoffIso);
  if (new Date() > cutoff) {
    throw new Error(message);
  }
};
