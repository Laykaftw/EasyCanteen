import { PreOrder, PreOrderItem } from './PreOrder';

export interface PreOrderBuilder {
  startNew(menuId: string, studentId: string, menuDate: string): this;
  addItem(item: PreOrderItem): this;
  setPickupTime(pickupTime: string): this;
  setNotes(notes: string): this;
  finalize(): PreOrder;
  reset(): void;
}
