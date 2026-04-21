import { Injectable, computed, effect, inject, signal } from '@angular/core';
import { OrderStatus } from '../models/order.model';
import { OrderStoreService } from './order-store.service';

interface CustomerOrderAlert {
  orderId: number;
  title: string;
  message: string;
  tone: 'success' | 'info';
}

const LAST_ALERTED_STATUS_KEY = 'foundry-menu-last-alerted-order-statuses';

@Injectable({ providedIn: 'root' })
export class CustomerOrderAlertService {
  private readonly orderStore = inject(OrderStoreService);
  private readonly alertState = signal<CustomerOrderAlert | null>(null);
  private readonly alertedStatuses = signal<Record<number, OrderStatus>>(this.loadAlertedStatuses());

  readonly alert = computed(() => this.alertState());

  constructor() {
    effect(() => {
      const customerOrders = this.orderStore.customerOrders();
      const knownStatuses = this.alertedStatuses();

      for (const order of customerOrders) {
        if (order.status !== 'ReadyForCollection' && order.status !== 'Collected') {
          continue;
        }

        if (knownStatuses[order.id] === order.status) {
          continue;
        }

        if (order.status === 'ReadyForCollection') {
          this.showAlert({
            orderId: order.id,
            title: `Order #${order.id} is ready`,
            message: 'Your order is ready for collection. Head to the cafe when you are ready.',
            tone: 'success'
          });
          this.triggerVibration([250, 120, 250, 120, 250]);
        } else if (order.status === 'Collected') {
          this.showAlert({
            orderId: order.id,
            title: `Order #${order.id} collected`,
            message: 'This order has been marked as collected. Thank you for ordering with us.',
            tone: 'info'
          });
        }

        this.alertedStatuses.update((statuses) => ({
          ...statuses,
          [order.id]: order.status
        }));
        this.persistAlertedStatuses();
      }
    });

    if (typeof window !== 'undefined') {
      const intervalId = window.setInterval(() => {
        void this.orderStore.loadCustomerOrders(true);
      }, 20000);

      window.addEventListener('beforeunload', () => window.clearInterval(intervalId), { once: true });
    }
  }

  dismiss() {
    this.alertState.set(null);
  }

  private showAlert(alert: CustomerOrderAlert) {
    this.alertState.set(alert);

    if (typeof window !== 'undefined') {
      window.setTimeout(() => {
        if (this.alertState()?.orderId === alert.orderId) {
          this.alertState.set(null);
        }
      }, 12000);
    }
  }

  private triggerVibration(pattern: number[]) {
    if (typeof navigator === 'undefined' || typeof navigator.vibrate !== 'function') {
      return;
    }

    navigator.vibrate(pattern);
  }

  private loadAlertedStatuses(): Record<number, OrderStatus> {
    if (typeof window === 'undefined') {
      return {};
    }

    const rawValue = window.localStorage.getItem(LAST_ALERTED_STATUS_KEY);

    if (!rawValue) {
      return {};
    }

    try {
      const parsed = JSON.parse(rawValue) as Record<string, OrderStatus>;
      return Object.fromEntries(
        Object.entries(parsed).filter(([, status]) =>
          ['Pending', 'Confirmed', 'Preparing', 'ReadyForCollection', 'Collected', 'Cancelled'].includes(status)
        ).map(([orderId, status]) => [Number(orderId), status])
      );
    } catch {
      return {};
    }
  }

  private persistAlertedStatuses() {
    if (typeof window === 'undefined') {
      return;
    }

    window.localStorage.setItem(
      LAST_ALERTED_STATUS_KEY,
      JSON.stringify(this.alertedStatuses())
    );
  }
}
