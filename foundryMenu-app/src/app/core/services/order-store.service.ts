import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { firstValueFrom, timeout } from 'rxjs';
import { Order, OrderStatus } from '../models/order.model';
import { CartItemView } from './cart.service';

interface CreateOrderInput {
  customerName: string;
  phoneNumber: string;
  collectionTime: string;
  notes?: string;
  items: CartItemView[];
}

interface LookupOrderInput {
  orderId: number;
  phoneNumber: string;
}

type OrderScope = 'all' | 'active' | 'history';

const LAST_ORDER_KEY = 'foundry-menu-last-order-id';
const ORDER_HISTORY_KEY = 'foundry-menu-customer-order-history';

@Injectable({ providedIn: 'root' })
export class OrderStoreService {
  private readonly http = inject(HttpClient);
  private readonly ordersState = signal<Order[]>([]);
  private readonly lastCustomerOrderIdState = signal<number | null>(this.loadLastOrderId());
  private readonly customerOrderHistoryState = signal<number[]>(this.loadOrderHistory());

  readonly orders = computed(() =>
    [...this.ordersState()].sort(
      (left, right) => new Date(right.createdAt).getTime() - new Date(left.createdAt).getTime()
    )
  );
  readonly lastCustomerOrderId = computed(() => this.lastCustomerOrderIdState());
  readonly customerOrderHistory = computed(() => this.customerOrderHistoryState());
  readonly customerOrders = computed(() =>
    this.customerOrderHistoryState()
      .map((orderId) => this.ordersState().find((order) => order.id === orderId) ?? null)
      .filter((order): order is Order => order !== null)
      .sort((left, right) => new Date(right.createdAt).getTime() - new Date(left.createdAt).getTime())
  );
  readonly pendingOrders = computed(() =>
    this.orders().filter((order) => ['Pending', 'Confirmed', 'Preparing'].includes(order.status))
  );
  readonly dashboardStats = computed(() => {
    const orders = this.orders();
    const revenue = orders.reduce((total, order) => total + order.totalAmount, 0);

    return {
      totalOrders: orders.length,
      pendingOrders: orders.filter((order) => order.status === 'Pending').length,
      activeOrders: orders.filter((order) =>
        ['Pending', 'Confirmed', 'Preparing', 'ReadyForCollection'].includes(order.status)
      ).length,
      collectedOrders: orders.filter((order) => order.status === 'Collected').length,
      revenue
    };
  });

  async refreshOrders(scope: OrderScope = 'all') {
    const query = scope === 'all' ? '' : `?scope=${scope}`;
    const orders = await firstValueFrom(this.http.get<Order[]>(`/api/orders${query}`).pipe(timeout(15000)));
    this.ordersState.set(orders);
  }

  async createOrder(input: CreateOrderInput) {
    const order = await firstValueFrom(
      this.http.post<Order>('/api/orders', {
        customerName: input.customerName,
        phoneNumber: input.phoneNumber,
        collectionTime: input.collectionTime,
        notes: input.notes,
        items: input.items.map((item) => ({
          productId: item.productId,
          productName: item.name,
          quantity: item.quantity,
          unitPrice: item.unitPrice,
          totalPrice: item.lineTotal,
          imageUrl: item.imageUrl
        }))
      }).pipe(timeout(15000))
    );

    this.ordersState.update((orders) => [order, ...orders]);
    this.lastCustomerOrderIdState.set(order.id);
    this.customerOrderHistoryState.update((history) => [order.id, ...history.filter((id) => id !== order.id)]);
    this.persistLastOrderId();
    this.persistOrderHistory();
    return order;
  }

  async updateOrderStatus(orderId: number, status: OrderStatus) {
    try {
      const order = await firstValueFrom(
        this.http.patch<Order>(`/api/orders/${orderId}/status`, { status })
          .pipe(timeout(15000))
      );

      this.ordersState.update((orders) =>
        orders.map((entry) => (entry.id === orderId ? order : entry))
      );
    } catch (error) {
      if (error instanceof HttpErrorResponse) {
        if (error.status === 401 || error.status === 403) {
          throw new Error('Your admin session expired. Please sign in again.');
        }

        const serverMessage =
          typeof error.error === 'string'
            ? error.error
            : error.error?.message;

        throw new Error(serverMessage || `Unable to update order #${orderId}.`);
      }

      throw error;
    }
  }

  async loadOrderById(orderId: number | null, force = false) {
    if (!orderId) {
      return null;
    }

    const existingOrder = this.ordersState().find((order) => order.id === orderId);
    if (existingOrder && !force) {
      return existingOrder;
    }

    const order = await firstValueFrom(this.http.get<Order>(`/api/orders/${orderId}`).pipe(timeout(15000)));
    this.ordersState.update((orders) => [order, ...orders.filter((entry) => entry.id !== order.id)]);
    this.customerOrderHistoryState.update((history) =>
      history.includes(order.id) ? history : [order.id, ...history]
    );
    this.persistOrderHistory();
    return order;
  }

  async lookupOrder(input: LookupOrderInput) {
    try {
      const order = await firstValueFrom(
        this.http.post<Order>('/api/orders/lookup', input).pipe(timeout(15000))
      );
      this.ordersState.update((orders) => [order, ...orders.filter((entry) => entry.id !== order.id)]);
      return order;
    } catch (error) {
      if (error instanceof HttpErrorResponse) {
        const serverMessage =
          typeof error.error === 'string'
            ? error.error
            : error.error?.message;

        throw new Error(serverMessage || 'No order matched that reference and phone number combination.');
      }

      throw error;
    }
  }

  async loadCustomerOrders(force = false) {
    const orderIds = this.customerOrderHistoryState();

    if (orderIds.length === 0) {
      return [];
    }

    const loadedOrders = await Promise.all(
      orderIds.map(async (orderId) => {
        try {
          return await this.loadOrderById(orderId, force);
        } catch {
          return null;
        }
      })
    );

    return loadedOrders.filter((order): order is Order => order !== null);
  }

  getOrderById(orderId: number | null) {
    if (!orderId) {
      return null;
    }

    return this.ordersState().find((order) => order.id === orderId) ?? null;
  }

  private loadLastOrderId(): number | null {
    if (typeof window === 'undefined') {
      return null;
    }

    const rawOrderId = window.localStorage.getItem(LAST_ORDER_KEY);
    return rawOrderId ? Number(rawOrderId) : null;
  }

  private persistLastOrderId() {
    if (typeof window === 'undefined') {
      return;
    }

    const lastOrderId = this.lastCustomerOrderIdState();

    if (lastOrderId === null) {
      window.localStorage.removeItem(LAST_ORDER_KEY);
      return;
    }

    window.localStorage.setItem(LAST_ORDER_KEY, String(lastOrderId));
  }

  private loadOrderHistory(): number[] {
    if (typeof window === 'undefined') {
      return [];
    }

    const rawHistory = window.localStorage.getItem(ORDER_HISTORY_KEY);

    if (!rawHistory) {
      return [];
    }

    try {
      const parsed = JSON.parse(rawHistory) as number[];
      return Array.isArray(parsed) ? parsed.filter((value) => Number.isInteger(value)) : [];
    } catch {
      return [];
    }
  }

  private persistOrderHistory() {
    if (typeof window === 'undefined') {
      return;
    }

    window.localStorage.setItem(
      ORDER_HISTORY_KEY,
      JSON.stringify(this.customerOrderHistoryState())
    );
  }
}
