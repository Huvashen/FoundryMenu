import { CurrencyPipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CartService } from '../../../../core/services/cart.service';

@Component({
  selector: 'app-cart',
  standalone: true,
  imports: [RouterLink, CurrencyPipe],
  templateUrl: './cart.html',
  styleUrl: './cart.css'
})
export class Cart {
  private readonly cartService = inject(CartService);

  protected readonly items = this.cartService.items;
  protected readonly itemCount = this.cartService.itemCount;
  protected readonly subtotal = this.cartService.subtotal;
  protected readonly total = this.cartService.total;

  protected increase(productId: number) {
    this.cartService.addItem(productId);
  }

  protected decrease(productId: number) {
    this.cartService.decreaseItem(productId);
  }

  protected remove(productId: number) {
    this.cartService.removeItem(productId);
  }

  protected clearCart() {
    this.cartService.clearCart();
  }
}
