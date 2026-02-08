import { DailyMenu, MenuItem } from '../types';

export interface MenuRepository {
  fetchPublishedMenu(date: string): Promise<DailyMenu | null>;
  createMenu(menu: DailyMenu): Promise<DailyMenu>;
  updateMenu(menu: DailyMenu): Promise<DailyMenu>;
  publishMenu(menuId: string): Promise<void>;
  createMenuItems(menuId: string, items: MenuItem[]): Promise<void>;
}
