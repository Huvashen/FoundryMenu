import { OrderItem } from './order-item-model';

export type OrderStatus =
  | 'Pending'
  | 'Confirmed'
  | 'Preparing'
  | 'ReadyForCollection'
  | 'Collected'
  | 'Cancelled';

export interface Order {
  id: number;
  customerName: string;
  phoneNumber: string;
  collectionTime: string;
  notes?: string;
  status: OrderStatus;
  totalAmount: number;
  createdAt: string;
  items: OrderItem[];
}
