import { Component, HostListener, computed, inject, signal } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { CartService } from '../../core/services/cart.service';
import { CartFeedbackService } from '../../core/services/cart-feedback.service';
import { CustomerOrderAlertService } from '../../core/services/customer-order-alert.service';
import { MenuStoreService } from '../../core/services/menu-store.service';

@Component({
  selector: 'app-customer-layout',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  templateUrl: './customer-layout.html',
  styleUrl: './customer-layout.css'
})
export class CustomerLayoutComponent {
  private readonly menuStore = inject(MenuStoreService);
  private readonly cartService = inject(CartService);
  private readonly cartFeedback = inject(CartFeedbackService);
  private readonly orderAlertService = inject(CustomerOrderAlertService);

  readonly cafeProfile = this.menuStore.cafeProfile;
  readonly cartMessage = this.cartFeedback.message;
  readonly orderAlert = this.orderAlertService.alert;
  readonly mobileMenuOpen = signal(false);
  readonly navLinks = [
    { label: 'Home', path: '/' },
    { label: 'Menu', path: '/menu' },
    { label: 'Specials', path: '/specials' },
    { label: 'Cart', path: '/cart' },
    { label: 'My Orders', path: '/orders' }
  ];
  readonly cartCount = computed(() => this.cartService.itemCount());
  readonly showBackToTop = signal(false);

  dismissOrderAlert() {
    this.orderAlertService.dismiss();
  }

  toggleMobileMenu() {
    this.mobileMenuOpen.update((open) => !open);
  }

  closeMobileMenu() {
    this.mobileMenuOpen.set(false);
  }

  scrollToTop() {
    if (typeof window === 'undefined') {
      return;
    }

    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  @HostListener('window:scroll')
  onWindowScroll() {
    if (typeof window === 'undefined') {
      return;
    }

    this.showBackToTop.set(window.scrollY > 320);
  }
}
