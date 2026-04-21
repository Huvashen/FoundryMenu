import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Product } from '../../../../core/models/product.model';
import { MenuStoreService } from '../../../../core/services/menu-store.service';

@Component({
  selector: 'app-specials',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './specials.html',
  styleUrl: './specials.css'
})
export class AdminSpecials {
  private readonly menuStore = inject(MenuStoreService);

  protected readonly products = this.menuStore.products;
  protected readonly draftPrices: Record<number, number> = {};

  protected async toggleSpecial(productId: number) {
    const product = this.menuStore.getProductById(productId);

    if (!product) {
      return;
    }

    await this.menuStore.updateProduct(productId, {
      ...product,
      isSpecial: !product.isSpecial,
      specialPrice: product.isSpecial ? null : product.specialPrice ?? Math.max(product.price - 8, 1)
    });
  }

  protected setDraftPrice(productId: number, value: number) {
    this.draftPrices[productId] = Number(value);
  }

  protected displayPrice(productId: number, specialPrice: number | null | undefined, price: number) {
    const draftPrice = this.draftPrices[productId];
    return draftPrice !== undefined ? draftPrice : specialPrice ?? price;
  }

  protected async saveSpecial(productId: number) {
    const product = this.menuStore.getProductById(productId);

    if (!product) {
      return;
    }

    const specialPrice = this.draftPrices[productId] ?? product.specialPrice ?? product.price;
    const payload: Omit<Product, 'id'> = {
      ...product,
      specialPrice,
      isSpecial: true
    };

    await this.menuStore.updateProduct(productId, payload);
  }
}
