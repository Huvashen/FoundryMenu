import { CurrencyPipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { CartService } from '../../../../core/services/cart.service';
import { MenuStoreService } from '../../../../core/services/menu-store.service';

@Component({
  selector: 'app-specials',
  standalone: true,
  imports: [CurrencyPipe],
  templateUrl: './specials.html',
  styleUrl: './specials.css'
})
export class CustomerSpecials {
  private readonly menuStore = inject(MenuStoreService);
  private readonly cartService = inject(CartService);

  protected readonly specials = this.menuStore.specials;

  protected addToCart(productId: number) {
    this.cartService.addItem(productId);
  }
}
