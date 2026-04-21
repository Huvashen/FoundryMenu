import { Component, HostListener, inject, signal } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AdminAuthService } from '../../core/services/admin-auth.service';
import { MenuStoreService } from '../../core/services/menu-store.service';

@Component({
  selector: 'app-admin-layout',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  templateUrl: './admin-layout.html',
  styleUrl: './admin-layout.css'
})
export class AdminLayoutComponent {
  private readonly authService = inject(AdminAuthService);
  private readonly menuStore = inject(MenuStoreService);

  protected readonly currentUser = this.authService.currentUser;
  protected readonly cafeProfile = this.menuStore.cafeProfile;
  protected readonly showBackToTop = signal(false);
  protected readonly mobileMenuOpen = signal(false);
  protected readonly navLinks = [
    { label: 'Dashboard', path: '/admin/dashboard' },
    { label: 'Products', path: '/admin/products' },
    { label: 'Categories', path: '/admin/categories' },
    { label: 'Specials', path: '/admin/specials' },
    { label: 'Orders', path: '/admin/orders' },
    { label: 'Order History', path: '/admin/order-history' },
    { label: 'Settings', path: '/admin/settings' }
  ];

  protected logout() {
    this.authService.logout();
  }

  protected toggleMobileMenu() {
    this.mobileMenuOpen.update((open) => !open);
  }

  protected closeMobileMenu() {
    this.mobileMenuOpen.set(false);
  }

  protected onContentScroll(event: Event) {
    const element = event.target as HTMLElement | null;
    this.showBackToTop.set((element?.scrollTop ?? 0) > 320);
  }

  protected scrollContentToTop(contentPanel?: HTMLElement) {
    contentPanel?.scrollTo({ top: 0, behavior: 'smooth' });

    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  @HostListener('window:scroll')
  protected onWindowScroll() {
    if (typeof window === 'undefined') {
      return;
    }

    if (window.innerWidth < 1024) {
      this.showBackToTop.set(window.scrollY > 320);
    }
  }
}
