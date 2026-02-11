import { MenuItem } from '../types';

export type StudentStackParamList = {
  DailyMenu: undefined;
  PreOrder: { menuId: string; menuDate: string; items: MenuItem[] };
  Preorders: undefined;
};

export type ChefStackParamList = {
  CreateMenu: undefined;
};

export type AdminStackParamList = {
  Dashboard: undefined;
  Preorders: undefined;
  ManageUsers: undefined;
  Analytics: undefined;
};
