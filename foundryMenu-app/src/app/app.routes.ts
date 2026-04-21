import { Routes } from '@angular/router';
import { adminAuthGuard, adminLoginRedirectGuard } from './core/guards/admin-auth.guard';
import { CustomerLayoutComponent } from './layouts/customer-layout/customer-layout';
import { AdminLayoutComponent } from './layouts/admin-layout/admin-layout';

import { Home } from './features/customer/pages/home/home';
import { Menu } from './features/customer/pages/menu/menu';
import { CustomerSpecials } from './features/customer/pages/specials/specials';
import { Cart } from './features/customer/pages/cart/cart';
import { Checkout } from './features/customer/pages/checkout/checkout';
import { OrderSuccess } from './features/customer/pages/order-success/order-success';
import { CustomerOrders } from './features/customer/pages/orders/orders';

import { AdminLogin } from './features/admin/pages/login/login';
import { Dashboard } from './features/admin/pages/dashboard/dashboard';
import { Products } from './features/admin/pages/products/products';
import { Categories } from './features/admin/pages/categories/categories';
import { AdminSpecials } from './features/admin/pages/specials/specials';
import { Orders } from './features/admin/pages/orders/orders';
import { OrderHistory } from './features/admin/pages/order-history/order-history';
import { Settings } from './features/admin/pages/settings/settings';

export const routes: Routes = [
  {
    path: '',
    component: CustomerLayoutComponent,
    children: [
      { path: '', component: Home },
      { path: 'menu', component: Menu },
      { path: 'specials', component: CustomerSpecials },
      { path: 'cart', component: Cart },
      { path: 'checkout', component: Checkout },
      { path: 'order-success', component: OrderSuccess },
      { path: 'orders', component: CustomerOrders }
    ]
  },
  {
    path: 'admin/login',
    canActivate: [adminLoginRedirectGuard],
    component: AdminLogin
  },
  {
    path: 'admin',
    canActivate: [adminAuthGuard],
    component: AdminLayoutComponent,
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
      { path: 'dashboard', component: Dashboard },
      { path: 'products', component: Products },
      { path: 'categories', component: Categories },
      { path: 'specials', component: AdminSpecials },
      { path: 'orders', component: Orders },
      { path: 'order-history', component: OrderHistory },
      { path: 'settings', component: Settings }
    ]
  },
  {
    path: '**',
    redirectTo: ''
  }
];
