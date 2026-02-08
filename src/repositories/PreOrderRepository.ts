import { PreOrder } from '../domain/PreOrder';

export interface PreOrderRepository {
  create(preOrder: PreOrder): Promise<PreOrder>;
  listByStudent(studentId: string): Promise<PreOrder[]>;
  getById(id: string): Promise<PreOrder | null>;
}
