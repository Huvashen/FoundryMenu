import { CurrencyPipe, DatePipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { OrderStatus } from '../../../../core/models/order.model';
import { OrderStoreService } from '../../../../core/services/order-store.service';

@Component({
  selector: 'app-order-history',
  standalone: true,
  imports: [FormsModule, CurrencyPipe, DatePipe],
  templateUrl: './order-history.html',
  styleUrl: './order-history.css'
})
export class OrderHistory {
  private readonly orderStore = inject(OrderStoreService);
  protected readonly pageSize = 10;

  protected readonly statusLabels: Record<OrderStatus, string> = {
    Pending: 'Pending',
    Confirmed: 'Confirmed',
    Preparing: 'Preparing',
    ReadyForCollection: 'Ready for collection',
    Collected: 'Collected',
    Cancelled: 'Cancelled'
  };

  protected readonly searchName = signal('');
  protected readonly searchPhone = signal('');
  protected readonly searchReference = signal('');
  protected readonly selectedStatus = signal<'All' | 'Collected' | 'Cancelled'>('All');
  protected readonly selectedDate = signal('');
  protected readonly currentPage = signal(1);

  protected readonly historyOrders = computed(() =>
    this.orderStore
      .orders()
      .filter((order) => order.status === 'Collected' || order.status === 'Cancelled')
  );

  protected readonly filteredOrders = computed(() => {
    const nameQuery = this.searchName().trim().toLowerCase();
    const phoneQuery = this.searchPhone().trim().toLowerCase();
    const referenceQuery = this.searchReference().trim();
    const statusQuery = this.selectedStatus();
    const selectedDate = this.selectedDate();

    return this.historyOrders().filter((order) => {
      const matchesReference = !referenceQuery || String(order.id).includes(referenceQuery);
      const matchesName = !nameQuery || order.customerName.toLowerCase().includes(nameQuery);
      const matchesPhone = !phoneQuery || order.phoneNumber.toLowerCase().includes(phoneQuery);
      const matchesStatus = statusQuery === 'All' || order.status === statusQuery;
      const matchesDate =
        !selectedDate || order.createdAt.slice(0, 10) === selectedDate;

      return matchesReference && matchesName && matchesPhone && matchesStatus && matchesDate;
    });
  });

  protected readonly totalPages = computed(() =>
    Math.max(1, Math.ceil(this.filteredOrders().length / this.pageSize))
  );

  protected readonly pagedOrders = computed(() => {
    const page = Math.min(this.currentPage(), this.totalPages());
    const start = (page - 1) * this.pageSize;
    return this.filteredOrders().slice(start, start + this.pageSize);
  });

  constructor() {
    void this.orderStore.refreshOrders('history');
  }

  protected updateFilters() {
    this.currentPage.set(1);
  }

  protected previousPage() {
    this.currentPage.update((page) => Math.max(1, page - 1));
  }

  protected nextPage() {
    this.currentPage.update((page) => Math.min(this.totalPages(), page + 1));
  }
}
