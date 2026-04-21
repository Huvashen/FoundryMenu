import { CurrencyPipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CartService } from '../../../../core/services/cart.service';
import { MenuStoreService } from '../../../../core/services/menu-store.service';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [RouterLink, CurrencyPipe],
  templateUrl: './home.html',
  styleUrl: './home.css'
})
export class Home {
  private readonly menuStore = inject(MenuStoreService);
  private readonly cartService = inject(CartService);

  protected readonly cafeProfile = this.menuStore.cafeProfile;
  protected readonly featuredProducts = this.menuStore.featuredProducts;
  protected readonly specials = this.menuStore.specials;

  protected addToCart(productId: number) {
    this.cartService.addItem(productId);
  }
}
