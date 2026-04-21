import { CurrencyPipe } from '@angular/common';
import { Component, DestroyRef, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { OrderStatus } from '../../../../core/models/order.model';
import { OrderStoreService } from '../../../../core/services/order-store.service';

@Component({
  selector: 'app-order-success',
  standalone: true,
  imports: [RouterLink, CurrencyPipe],
  templateUrl: './order-success.html',
  styleUrl: './order-success.css'
})
export class OrderSuccess {
  private readonly route = inject(ActivatedRoute);
  private readonly orderStore = inject(OrderStoreService);
  private readonly destroyRef = inject(DestroyRef);
  protected readonly order = signal(this.orderStore.getOrderById(this.initialOrderId()));

  protected readonly statusLabels: Record<OrderStatus, string> = {
    Pending: 'Pending confirmation',
    Confirmed: 'Confirmed',
    Preparing: 'Being prepared',
    ReadyForCollection: 'Ready for collection',
    Collected: 'Collected',
    Cancelled: 'Cancelled'
  };
  protected readonly orderSteps = [
    { index: 0, status: 'Pending', label: 'Pending', description: 'The cafe received the order.' },
    { index: 1, status: 'Confirmed', label: 'Confirmed', description: 'Staff accepted the order.' },
    { index: 2, status: 'Preparing', label: 'Preparing', description: 'Items are being prepared.' }
  ] as const;

  constructor() {
    void this.loadOrder();
    this.startPolling();
  }

  protected stepIndex(status: OrderStatus) {
    switch (status) {
      case 'Pending':
        return 0;
      case 'Confirmed':
        return 1;
      case 'Preparing':
      case 'ReadyForCollection':
      case 'Collected':
        return 2;
      default:
        return -1;
    }
  }

  private initialOrderId() {
    const routeOrderId = this.route.snapshot.queryParamMap.get('orderId');
    const parsedId = routeOrderId ? Number(routeOrderId) : this.orderStore.lastCustomerOrderId();
    return Number.isNaN(parsedId) ? null : parsedId;
  }

  private async loadOrder() {
    const order = await this.orderStore.loadOrderById(this.initialOrderId(), true);
    this.order.set(order);
  }

  private startPolling() {
    if (typeof window === 'undefined') {
      return;
    }

    const intervalId = window.setInterval(() => {
      void this.loadOrder();
    }, 15000);

    this.destroyRef.onDestroy(() => window.clearInterval(intervalId));
  }
}
