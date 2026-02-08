import { supabase } from '../supabase/client';
import { PreOrder } from '../domain/PreOrder';
import { PreOrderRepository } from './PreOrderRepository';
import { MenuRepository } from './MenuRepository';
import { AdminRepository } from './AdminRepository';
import { DailyMenu } from '../types';

const handleError = (error: unknown) => {
  console.error('Supabase error:', error);
  // If Supabase (or Cloudflare) returns an HTML error page, sanitize it
  try {
    if (error && typeof error === 'object' && 'message' in error) {
      const msg = String((error as any).message);
      if (msg.includes('<!DOCTYPE html') || msg.includes('<html')) {
        throw new Error('Supabase service error (500). Please try again later.');
      }
      throw new Error(msg || 'Database operation failed');
    }
  } catch (e) {
    // fallthrough to generic
  }
  if (error instanceof Error) {
    throw error;
  }
  throw new Error('Unexpected Supabase error');
};

export class SupabasePreOrderRepository implements PreOrderRepository {
  async create(preOrder: PreOrder): Promise<PreOrder> {
    const { data, error } = await supabase
      .from('preorders')
      .insert({
        student_id: preOrder.studentId,
        menu_id: preOrder.menuId,
        menu_date: preOrder.menuDate,
        items: preOrder.items,
        pickup_time: preOrder.pickupTime ?? null,
        notes: preOrder.notes ?? null,
        status: preOrder.status
      })
      .select()
      .single();

    if (error) {
      handleError(error);
    }
    return data as PreOrder;
  }

  async listByStudent(studentId: string): Promise<PreOrder[]> {
    const { data, error } = await supabase
      .from('preorders')
      .select('*')
      .eq('student_id', studentId)
      .order('created_at', { ascending: false });

    if (error) {
      handleError(error);
    }
    return (data as PreOrder[]) ?? [];
  }

  async getById(id: string): Promise<PreOrder | null> {
    const { data, error } = await supabase
      .from('preorders')
      .select('*')
      .eq('id', id)
      .single();

    if (error) {
      if (error.code === 'PGRST116') return null;
      handleError(error);
    }
    return (data as PreOrder) ?? null;
  }
}

export class SupabaseMenuRepository implements MenuRepository {
  async fetchPublishedMenu(date: string): Promise<DailyMenu | null> {
    console.log('[SupabaseMenuRepository] fetchPublishedMenu start for date:', date);
    
    // Fetch published menus for the date (may be multiple)
    // Get the MOST RECENT menu (descending order)
    const { data, error } = await supabase
      .from('menus')
      .select('id, date, published, created_at, items:menu_items(id, name, description, price)')
      .eq('date', date)
      .eq('published', true)
      .order('created_at', { ascending: false })
      .limit(1);

    console.log('[SupabaseMenuRepository] Query returned:', { 
      dataType: typeof data,
      isArray: Array.isArray(data),
      dataLength: Array.isArray(data) ? data.length : 'not-array',
      error: error ? JSON.stringify(error) : null
    });

    if (Array.isArray(data) && data.length > 0) {
      console.log('[SupabaseMenuRepository] First menu row:', JSON.stringify(data[0]));
    }

    if (error) {
      console.error('[SupabaseMenuRepository] Query error:', error);
      handleError(error);
    }

    // data is an array when using limit() without .single()
    if (!Array.isArray(data) || data.length === 0) {
      console.log('[SupabaseMenuRepository] No published menu found for', date);
      return null;
    }

    const menuData = data[0];
    console.log('[SupabaseMenuRepository] Extracted menu:', { 
      id: menuData.id, 
      date: menuData.date,
      itemsIsArray: Array.isArray(menuData.items),
      itemCount: Array.isArray(menuData.items) ? menuData.items.length : 0
    });

    if (!Array.isArray(menuData.items)) {
      console.warn('[SupabaseMenuRepository] items is not an array:', typeof menuData.items, menuData.items);
    }

    return {
      id: menuData.id,
      date: menuData.date,
      items: Array.isArray(menuData.items) ? menuData.items : [],
      published: menuData.published
    } as DailyMenu;
  }

  async createMenu(menu: DailyMenu): Promise<DailyMenu> {
    // Get current user ID for chef_id
    console.log('[SupabaseMenuRepository] createMenu called, getting current user...');
    const { data: { user }, error: userError } = await supabase.auth.getUser();
    
    if (userError) {
      console.error('[SupabaseMenuRepository] Error getting user:', userError);
      throw new Error(`Failed to get current user: ${userError.message}`);
    }
    
    if (!user) {
      console.error('[SupabaseMenuRepository] User not authenticated');
      throw new Error('User not authenticated');
    }

    console.log('[SupabaseMenuRepository] Current user ID:', user.id);

    const { data, error } = await supabase
      .from('menus')
      .insert({ 
        chef_id: user.id,
        date: menu.date, 
        published: menu.published 
      })
      .select()
      .single();

    if (error) {
      console.error('[SupabaseMenuRepository] Error inserting menu:', error);
      handleError(error);
    }

    console.log('[SupabaseMenuRepository] Menu created successfully with ID:', data?.id);
    return { ...menu, id: data?.id ?? menu.id };
  }

  async updateMenu(menu: DailyMenu): Promise<DailyMenu> {
    const { data, error } = await supabase
      .from('menus')
      .update({ published: menu.published })
      .eq('id', menu.id)
      .select()
      .single();

    if (error) {
      handleError(error);
    }

    return { ...menu, id: data?.id ?? menu.id };
  }

  async publishMenu(menuId: string): Promise<void> {
    const { error } = await supabase
      .from('menus')
      .update({ published: true })
      .eq('id', menuId);

    if (error) {
      handleError(error);
    }
  }

  async createMenuItems(menuId: string, items: Array<{ name: string; description?: string; price: number }>): Promise<void> {
    console.log('[SupabaseMenuRepository] createMenuItems called for menu:', menuId, 'item count:', items.length);
    
    if (!items || items.length === 0) {
      console.warn('[SupabaseMenuRepository] No items to insert');
      return;
    }

    const itemsToInsert = items.map(item => ({
      menu_id: menuId,
      name: item.name,
      description: item.description || '',
      price: item.price
    }));

    console.log('[SupabaseMenuRepository] Items to insert:', JSON.stringify(itemsToInsert));

    const { data, error } = await supabase
      .from('menu_items')
      .insert(itemsToInsert)
      .select();

    console.log('[SupabaseMenuRepository] Insert response:', { dataLength: data?.length, error });

    if (error) {
      console.error('[SupabaseMenuRepository] Error creating menu items:', error);
      handleError(error);
    }
    console.log('[SupabaseMenuRepository] Menu items created successfully:', data?.length ?? 0, 'items');
  }
}

export class SupabaseAdminRepository implements AdminRepository {
  async getUserCount(): Promise<number> {
    try {
      const { count, error } = await supabase
        .from('users')
        .select('*', { count: 'exact', head: true })
        .eq('role', 'student');
      
      if (error) {
        console.log('No users data yet:', error);
        return 0;
      }
      
      return count ?? 0;
    } catch (error) {
      console.error('getUserCount error:', error);
      return 0;
    }
  }

  async getChefCount(): Promise<number> {
    try {
      const { count, error } = await supabase
        .from('users')
        .select('*', { count: 'exact', head: true })
        .eq('role', 'chef');
      
      if (error) {
        console.log('No users data yet:', error);
        return 0;
      }
      
      return count ?? 0;
    } catch (error) {
      console.error('getChefCount error:', error);
      return 0;
    }
  }

  async getTodayOrderCount(): Promise<number> {
    try {
      const today = new Date().toISOString().split('T')[0];
      
      const { count, error } = await supabase
        .from('preorders')
        .select('*', { count: 'exact', head: true })
        .eq('menu_date', today);
      
      if (error) {
        console.log('No orders for today yet');
        return 0;
      }
      
      return count ?? 0;
    } catch (error) {
      console.error('getTodayOrderCount error:', error);
      return 0;
    }
  }

  async getAllUsers(): Promise<Array<{ id: string; email: string; role: string; createdAt: string }>> {
    // Since we can't query auth.users directly, we'll return users from preorders
    const { data, error } = await supabase
      .from('preorders')
      .select('studentId');
    
    if (error) handleError(error);
    
    const uniqueIds = Array.from(new Set(data?.map(p => p.studentId) ?? []));
    
    return uniqueIds.map((id, idx) => ({
      id,
      email: 'student' + (idx + 1) + '@example.com',
      role: 'student',
      createdAt: new Date().toISOString()
    }));
  }

  async getAllPreorders(): Promise<Array<{ 
    id: string; 
    studentEmail: string; 
    menuDate: string; 
    status: string; 
    items: any; 
    createdAt: string;
  }>> {
    try {
      const { data, error } = await supabase
        .from('preorders')
        .select(`
          id,
          menu_date,
          status,
          items,
          created_at,
          student_id,
          student:users(email)
        `)
        .order('created_at', { ascending: false });
      
      if (error) {
        console.log('No preorders data yet');
        return [];
      }
      
      if (!data || data.length === 0) {
        return [];
      }
      
      return data.map((order: any) => ({
        id: order.id,
        studentEmail: order.student?.email ?? 'Unknown',
        menuDate: order.menu_date,
        status: order.status,
        items: order.items,
        createdAt: order.created_at
      }));
    } catch (error) {
      console.error('getAllPreorders error:', error);
      return [];
    }
  }

  async updatePreorderStatus(orderId: string, status: string): Promise<void> {
    const { error } = await supabase
      .from('preorders')
      .update({ status })
      .eq('id', orderId);
    
    if (error) handleError(error);
  }

  async createChefAccount(email: string, password: string): Promise<{ id: string; email: string }> {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          role: 'chef'
        }
      }
    });

    if (error) {
      console.error('Create chef error:', error);
      handleError(error);
    }

    if (!data.user) {
      throw new Error('Failed to create chef user');
    }

    // The trigger will automatically create the user record in users table
    // Update user metadata using admin API (requires service role key in production)
    // For now, we create the account with role in user metadata
    return {
      id: data.user.id,
      email: data.user.email ?? email
    };
  }

  async deleteUser(userId: string): Promise<void> {
    // In production, this would use Supabase Admin API
    // For now, we'll just log it as this requires service role permissions
    console.warn('Delete user requires admin API - user ID:', userId);
    throw new Error('Delete user requires service role permissions. Contact your Supabase admin.');
  }

  async getUsersFromAuth(): Promise<Array<{ id: string; email: string; role: string; lastSignIn: string }>> {
    try {
      const { data, error } = await supabase
        .from('users')
        .select('id, email, role, last_sign_in, created_at')
        .order('created_at', { ascending: false });

      if (error) {
        console.log('No users data yet:', error);
        return [];
      }

      if (!data || data.length === 0) {
        return [];
      }

      return data.map((user: any) => ({
        id: user.id,
        email: user.email,
        role: user.role,
        lastSignIn: user.last_sign_in ?? user.created_at
      }));
    } catch (error) {
      console.error('getUsersFromAuth error:', error);
      return [];
    }
  }
}
