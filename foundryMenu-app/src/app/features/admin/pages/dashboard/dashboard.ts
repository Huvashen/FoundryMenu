import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { OrderStatus } from '../../../../core/models/order.model';
import { MenuStoreService } from '../../../../core/services/menu-store.service';
import { OrderStoreService } from '../../../../core/services/order-store.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css'
})
export class Dashboard {
  private readonly orderStore = inject(OrderStoreService);
  private readonly menuStore = inject(MenuStoreService);

  protected readonly cafeProfile = this.menuStore.cafeProfile;
  protected readonly statusLabels: Record<OrderStatus, string> = {
    Pending: 'Pending',
    Confirmed: 'Confirmed',
    Preparing: 'Preparing',
    ReadyForCollection: 'Ready',
    Collected: 'Collected',
    Cancelled: 'Cancelled'
  };
  protected readonly statCards = computed(() => {
    const stats = this.orderStore.dashboardStats();

    return [
      { label: 'Orders total', value: String(stats.totalOrders), caption: 'All customer orders in the system' },
      { label: 'Pending', value: String(stats.pendingOrders), caption: 'Need confirmation from staff' },
      { label: 'Active', value: String(stats.activeOrders), caption: 'Not yet collected' },
      { label: 'Collected', value: String(stats.collectedOrders), caption: 'Completed pickups' },
      { label: 'Revenue', value: `R ${stats.revenue.toFixed(2)}`, caption: 'Tracked as order totals' }
    ];
  });
  protected readonly recentOrders = computed(() =>
    this.orderStore
      .orders()
      .filter((order) => order.status !== 'Collected' && order.status !== 'Cancelled')
      .slice(0, 5)
  );
  protected readonly specialsCount = computed(() => this.menuStore.specials().length);
  protected readonly availableProductsCount = computed(() => this.menuStore.availableProducts().length);
  protected readonly categoriesCount = computed(() => this.menuStore.activeCategories().length);

  constructor() {
    void this.orderStore.refreshOrders();
  }
}
