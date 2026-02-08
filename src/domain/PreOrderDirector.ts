import { PreOrder, PreOrderItem } from './PreOrder';
import { PreOrderBuilder } from './PreOrderBuilder';
import { ensureBeforeCutoff } from '../utils/time';

export type BuildPreOrderInput = {
  studentId: string;
  menuId: string;
  menuDate: string;
  items: PreOrderItem[];
  pickupTime?: string;
  notes?: string;
  cutoffTime?: string;
};

export class PreOrderDirector {
  constructor(private readonly builder: PreOrderBuilder) {}

  build(input: BuildPreOrderInput): PreOrder {
    if (!input.items.length) {
      throw new Error('At least one menu item must be selected');
    }

    if (input.cutoffTime) {
      ensureBeforeCutoff(input.cutoffTime, 'Preorders are closed for today');
    }

    this.builder.startNew(input.menuId, input.studentId, input.menuDate);

    input.items.forEach((item) => {
      this.builder.addItem(item);
    });

    if (input.pickupTime) {
      this.builder.setPickupTime(input.pickupTime);
    }

    if (input.notes) {
      this.builder.setNotes(input.notes);
    }

    return this.builder.finalize();
  }
}
