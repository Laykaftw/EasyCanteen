import { PreOrder, PreOrderItem } from './PreOrder';
import { PreOrderBuilder } from './PreOrderBuilder';
import { ensureAfterNow } from '../utils/time';

export class ConcretePreOrderBuilder implements PreOrderBuilder {
  private draft: PreOrder | null = null;

  startNew(menuId: string, studentId: string, menuDate: string): this {
    this.draft = {
      menuId,
      studentId,
      menuDate,
      items: [],
      status: 'draft'
    };
    return this;
  }

  addItem(item: PreOrderItem): this {
    this.ensureDraft();
    if (item.quantity <= 0) {
      throw new Error('Quantity must be positive');
    }
    const existingIndex = this.draft!.items.findIndex((i) => i.menuItemId === item.menuItemId);
    if (existingIndex >= 0) {
      const existing = this.draft!.items[existingIndex];
      this.draft!.items[existingIndex] = {
        ...existing,
        quantity: existing.quantity + item.quantity
      };
    } else {
      this.draft!.items.push(item);
    }
    return this;
  }

  setPickupTime(pickupTime: string): this {
    this.ensureDraft();
    ensureAfterNow(pickupTime, 'Pickup time must be in the future');
    this.draft!.pickupTime = pickupTime;
    return this;
  }

  setNotes(notes: string): this {
    this.ensureDraft();
    this.draft!.notes = notes;
    return this;
  }

  finalize(): PreOrder {
    this.ensureDraft();
    if (!this.draft!.items.length) {
      throw new Error('Cannot submit an empty preorder');
    }
    const finalized: PreOrder = {
      ...this.draft!,
      status: 'pending'
    };
    this.reset();
    return finalized;
  }

  reset(): void {
    this.draft = null;
  }

  private ensureDraft() {
    if (!this.draft) {
      throw new Error('Preorder has not been started');
    }
  }
}
