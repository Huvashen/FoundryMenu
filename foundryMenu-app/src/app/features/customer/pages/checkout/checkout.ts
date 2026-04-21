import { CurrencyPipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { CartService } from '../../../../core/services/cart.service';
import { OrderStoreService } from '../../../../core/services/order-store.service';
import { formatSouthAfricanPhone, isValidSouthAfricanPhone, normalizePhoneNumber } from '../../../../core/utils/phone.util';

@Component({
  selector: 'app-checkout',
  standalone: true,
  imports: [FormsModule, RouterLink, CurrencyPipe],
  templateUrl: './checkout.html',
  styleUrl: './checkout.css'
})
export class Checkout {
  private readonly cartService = inject(CartService);
  private readonly orderStore = inject(OrderStoreService);
  private readonly router = inject(Router);

  protected readonly items = this.cartService.items;
  protected readonly total = this.cartService.total;
  protected submitting = false;
  protected submissionError = '';
  protected form = {
    customerName: '',
    phoneNumber: '',
    collectionTime: '12:30',
    notes: ''
  };
  protected readonly normalizedPhonePreview = () =>
    this.form.phoneNumber ? formatSouthAfricanPhone(this.form.phoneNumber) : '';

  protected async submitOrder() {
    if (this.items().length === 0) {
      this.submissionError = 'Please add items to the cart before placing the order.';
      return;
    }

    const customerName = this.form.customerName.trim();
    const phoneNumber = this.form.phoneNumber.trim();

    if (customerName.length < 2) {
      this.submissionError = 'Please enter the customer name as it should appear on the order.';
      return;
    }

    if (!isValidSouthAfricanPhone(phoneNumber)) {
      this.submissionError = 'Please enter a valid South African cell number, for example 0846705677 or +27846705677.';
      return;
    }

    this.submissionError = '';
    this.submitting = true;

    try {
      const order = await this.orderStore.createOrder({
        customerName,
        phoneNumber: normalizePhoneNumber(phoneNumber),
        collectionTime: this.form.collectionTime,
        notes: this.form.notes.trim(),
        items: this.items()
      });

      this.cartService.clearCart();
      void this.router.navigate(['/order-success'], { queryParams: { orderId: order.id } });
    } catch (error) {
      this.submissionError =
        error instanceof HttpErrorResponse
          ? error.error?.message || 'The order could not be sent. Please try again.'
          : 'The order could not be sent. Please try again.';
    } finally {
      this.submitting = false;
    }
  }
}
