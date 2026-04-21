import { CurrencyPipe, DatePipe } from '@angular/common';
import { Component, DestroyRef, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { OrderStatus } from '../../../../core/models/order.model';
import { Order } from '../../../../core/models/order.model';
import { OrderStoreService } from '../../../../core/services/order-store.service';
import { isValidSouthAfricanPhone, normalizePhoneNumber } from '../../../../core/utils/phone.util';

@Component({
  selector: 'app-customer-orders',
  standalone: true,
  imports: [RouterLink, CurrencyPipe, DatePipe, FormsModule],
  templateUrl: './orders.html',
  styleUrl: './orders.css'
})
export class CustomerOrders {
  private readonly orderStore = inject(OrderStoreService);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly orders = this.orderStore.customerOrders;
  protected lookupReference = '';
  protected lookupPhoneNumber = '';
  protected lookupError = '';
  protected lookupResult: Order | null = null;
  protected readonly statusLabels: Record<OrderStatus, string> = {
    Pending: 'Pending confirmation',
    Confirmed: 'Confirmed',
    Preparing: 'Being prepared',
    ReadyForCollection: 'Ready for collection',
    Collected: 'Collected',
    Cancelled: 'Cancelled'
  };

  constructor() {
    void this.orderStore.loadCustomerOrders(true);
    this.startPolling();
  }

  protected async lookupOrder() {
    this.lookupError = '';
    this.lookupResult = null;

    const sanitizedReference = this.lookupReference.trim().replace(/[^\d]/g, '');
    const sanitizedPhoneNumber = this.lookupPhoneNumber.trim();
    const orderId = Number(sanitizedReference);

    if (!Number.isInteger(orderId) || orderId <= 0) {
      this.lookupError = 'Enter a valid order reference number.';
      return;
    }

    if (!isValidSouthAfricanPhone(sanitizedPhoneNumber)) {
      this.lookupError = 'Enter the same South African cell number used on the order.';
      return;
    }

    try {
      this.lookupResult = await this.orderStore.lookupOrder({
        orderId,
        phoneNumber: normalizePhoneNumber(sanitizedPhoneNumber)
      });
    } catch (error) {
      this.lookupError =
        error instanceof Error
          ? error.message
          : 'No order matched that reference and phone number combination.';
    }
  }

  private startPolling() {
    if (typeof window === 'undefined') {
      return;
    }

    const intervalId = window.setInterval(() => {
      void this.orderStore.loadCustomerOrders(true);
    }, 20000);

    this.destroyRef.onDestroy(() => window.clearInterval(intervalId));
  }
}
