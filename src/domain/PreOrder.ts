export type PreOrderStatus = 'draft' | 'pending' | 'submitted' | 'rejected' | 'fulfilled';

export type PreOrderItem = {
  menuItemId: string;
  name: string;
  quantity: number;
  price: number;
};

export type PreOrder = {
  id?: string;
  studentId: string;
  menuId: string;
  menuDate: string;
  items: PreOrderItem[];
  pickupTime?: string;
  notes?: string;
  status: PreOrderStatus;
  createdAt?: string;
};
