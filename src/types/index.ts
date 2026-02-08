export type UserRole = 'student' | 'chef' | 'admin';

export type MenuItem = {
  id: string;
  name: string;
  description: string;
  price: number;
};

export type DailyMenu = {
  id: string;
  date: string;
  items: MenuItem[];
  published: boolean;
};
