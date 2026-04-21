import { CurrencyPipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CartService } from '../../../../core/services/cart.service';
import { MenuStoreService } from '../../../../core/services/menu-store.service';

@Component({
  selector: 'app-menu',
  standalone: true,
  imports: [CurrencyPipe, FormsModule],
  templateUrl: './menu.html',
  styleUrl: './menu.css'
})
export class Menu {
  private readonly menuStore = inject(MenuStoreService);
  private readonly cartService = inject(CartService);

  protected readonly cafeProfile = this.menuStore.cafeProfile;
  protected readonly categories = this.menuStore.activeCategories;
  protected readonly activeCategory = signal<number | 'all'>('all');
  protected readonly searchQuery = signal('');
  protected readonly quickFilter = signal<'all' | 'specials' | 'featured'>('all');
  protected readonly filteredProducts = computed(() =>
    this.menuStore
      .availableProducts()
      .filter(
        (product) =>
          this.activeCategory() === 'all' || product.categoryId === this.activeCategory()
      )
      .filter((product) =>
        this.quickFilter() === 'all'
          ? true
          : this.quickFilter() === 'specials'
            ? product.isSpecial
            : product.isFeatured
      )
      .filter((product) => {
        const query = this.searchQuery().trim().toLowerCase();

        if (!query) {
          return true;
        }

        return [
          product.name,
          product.description,
          product.categoryName ?? ''
        ].some((value) => value.toLowerCase().includes(query));
      })
  );

  protected setCategory(categoryId: number | 'all') {
    this.activeCategory.set(categoryId);
  }

  protected setQuickFilter(filter: 'all' | 'specials' | 'featured') {
    this.quickFilter.set(filter);
  }

  protected addToCart(productId: number) {
    this.cartService.addItem(productId);
  }
}
