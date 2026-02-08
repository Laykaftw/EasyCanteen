export interface AdminRepository {
  getUserCount(): Promise<number>;
  getChefCount(): Promise<number>;
  getTodayOrderCount(): Promise<number>;
  getAllUsers(): Promise<Array<{ id: string; email: string; role: string; createdAt: string }>>;
  getAllPreorders(): Promise<Array<{ 
    id: string; 
    studentEmail: string; 
    menuDate: string; 
    status: string; 
    items: any; 
    createdAt: string;
  }>>;
  updatePreorderStatus(orderId: string, status: string): Promise<void>;
  createChefAccount(email: string, password: string): Promise<{ id: string; email: string }>;
  deleteUser(userId: string): Promise<void>;
  getUsersFromAuth(): Promise<Array<{ id: string; email: string; role: string; lastSignIn: string }>>;
}
