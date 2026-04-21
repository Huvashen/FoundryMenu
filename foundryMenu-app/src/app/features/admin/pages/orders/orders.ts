import { CurrencyPipe, DatePipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { OrderStatus } from '../../../../core/models/order.model';
import { OrderStoreService } from '../../../../core/services/order-store.service';

@Component({
  selector: 'app-orders',
  standalone: true,
  imports: [FormsModule, CurrencyPipe, DatePipe],
  templateUrl: './orders.html',
  styleUrl: './orders.css'
})
export class Orders {
  private readonly orderStore = inject(OrderStoreService);
  private readonly statusOverrides = signal<Record<number, OrderStatus>>({});
  private readonly updatingOrderIds = signal<Record<number, boolean>>({});

  protected readonly activeOrders = computed(() =>
    this.orderStore.orders()
      .map((order) => ({
        ...order,
        status: this.statusOverrides()[order.id] ?? order.status
      }))
      .filter((order) => order.status !== 'Collected' && order.status !== 'Cancelled')
  );
  protected readonly statusOptions: OrderStatus[] = [
    'Pending',
    'Confirmed',
    'Preparing',
    'ReadyForCollection',
    'Collected',
    'Cancelled'
  ];
  protected readonly statusLabels: Record<OrderStatus, string> = {
    Pending: 'Pending',
    Confirmed: 'Confirmed',
    Preparing: 'Preparing',
    ReadyForCollection: 'Ready for collection',
    Collected: 'Collected',
    Cancelled: 'Cancelled'
  };
  protected readonly filters = [
    { label: 'All', value: 'All' },
    { label: 'Pending', value: 'Pending' },
    { label: 'Confirmed', value: 'Confirmed' },
    { label: 'Preparing', value: 'Preparing' },
    { label: 'Ready', value: 'ReadyForCollection' }
  ] as const;
  protected readonly activeFilter = signal<(typeof this.filters)[number]['value']>('All');
  protected readonly adminNotice = signal<{ type: 'success' | 'error'; message: string } | null>(null);
  protected readonly filteredOrders = computed(() => {
    const orders = this.activeOrders();
    const filter = this.activeFilter();

    return filter === 'All'
      ? orders
      : orders.filter((order) => order.status === filter);
  });
  protected readonly queueStats = computed(() => {
    const orders = this.activeOrders();

    return {
      total: orders.length,
      pending: orders.filter((order) => order.status === 'Pending').length,
      inProgress: orders.filter((order) => ['Confirmed', 'Preparing'].includes(order.status)).length,
      ready: orders.filter((order) => order.status === 'ReadyForCollection').length
    };
  });

  constructor() {
    void this.orderStore.refreshOrders('active');
  }

  protected setActiveFilter(filter: (typeof this.filters)[number]['value']) {
    this.activeFilter.set(filter);
  }

  protected displayStatus(orderId: number, status: OrderStatus) {
    return this.statusOverrides()[orderId] ?? status;
  }

  protected isUpdating(orderId: number) {
    return !!this.updatingOrderIds()[orderId];
  }

  protected async updateStatus(orderId: number, status: OrderStatus) {
    const currentOrder = this.orderStore.orders().find((order) => order.id === orderId);
    const previousStatus = currentOrder?.status ?? 'Pending';

    this.statusOverrides.update((overrides) => ({ ...overrides, [orderId]: status }));
    this.updatingOrderIds.update((state) => ({ ...state, [orderId]: true }));
    this.adminNotice.set(null);

    try {
      await this.orderStore.updateOrderStatus(orderId, status);
      await this.orderStore.refreshOrders('active');
      this.statusOverrides.update((overrides) => {
        const { [orderId]: _, ...rest } = overrides;
        return rest;
      });
      this.adminNotice.set({
        type: 'success',
        message: `Order #${orderId} updated to ${this.statusLabels[status]}.`
      });
    } catch (error) {
      this.statusOverrides.update((overrides) => ({ ...overrides, [orderId]: previousStatus }));
      this.adminNotice.set({
        type: 'error',
        message:
          error instanceof Error
            ? error.message
            : `Order #${orderId} could not be updated right now.`
      });
    } finally {
      this.updatingOrderIds.update((state) => {
        const { [orderId]: _, ...rest } = state;
        return rest;
      });
    }
  }
}
