import { Injectable, computed, effect, inject, signal } from '@angular/core';
import { MenuStoreService } from './menu-store.service';
import { CartFeedbackService } from './cart-feedback.service';

export interface CartLine {
  productId: number;
  quantity: number;
}

export interface CartItemView {
  productId: number;
  name: string;
  imageUrl: string;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
}

@Injectable({ providedIn: 'root' })
export class CartService {
  private readonly storageKey = 'foundry-menu-cart';
  private readonly menuStore = inject(MenuStoreService);
  private readonly feedback = inject(CartFeedbackService);
  private readonly lines = signal<CartLine[]>(this.loadInitialCart());

  readonly itemCount = computed(() => this.lines().reduce((total, line) => total + line.quantity, 0));
  readonly items = computed<CartItemView[]>(() =>
    this.lines()
      .map((line) => {
        const product = this.menuStore.getProductById(line.productId);

        if (!product) {
          return null;
        }

        const unitPrice = product.specialPrice ?? product.price;

        return {
          productId: product.id,
          name: product.name,
          imageUrl: product.imageUrl,
          quantity: line.quantity,
          unitPrice,
          lineTotal: unitPrice * line.quantity
        };
      })
      .filter((item): item is CartItemView => item !== null)
  );
  readonly subtotal = computed(() => this.items().reduce((total, item) => total + item.lineTotal, 0));
  readonly total = computed(() => this.subtotal());

  constructor() {
    effect(() => {
      if (typeof window === 'undefined') {
        return;
      }

      window.localStorage.setItem(this.storageKey, JSON.stringify(this.lines()));
    });
  }

  addItem(productId: number) {
    const productName = this.menuStore.getProductById(productId)?.name ?? 'Item';

    this.lines.update((lines) => {
      const existingLine = lines.find((line) => line.productId === productId);

      if (!existingLine) {
        return [...lines, { productId, quantity: 1 }];
      }

      return lines.map((line) =>
        line.productId === productId ? { ...line, quantity: line.quantity + 1 } : line
      );
    });

    this.feedback.show(`${productName} added to your cart.`);
  }

  decreaseItem(productId: number) {
    const productName = this.menuStore.getProductById(productId)?.name ?? 'Item';
    const existingLine = this.lines().find((line) => line.productId === productId);

    this.lines.update((lines) =>
      lines
        .map((line) =>
          line.productId === productId ? { ...line, quantity: line.quantity - 1 } : line
        )
        .filter((line) => line.quantity > 0)
    );

    if (existingLine?.quantity === 1) {
      this.feedback.show(`${productName} removed from your cart.`, 'info');
      return;
    }

    this.feedback.show(`${productName} quantity updated in your cart.`, 'info');
  }

  removeItem(productId: number) {
    const productName = this.menuStore.getProductById(productId)?.name ?? 'Item';
    this.lines.update((lines) => lines.filter((line) => line.productId !== productId));
    this.feedback.show(`${productName} removed from your cart.`, 'info');
  }

  clearCart() {
    this.lines.set([]);
    this.feedback.show('All items have been removed from your cart.', 'info');
  }

  private loadInitialCart(): CartLine[] {
    if (typeof window === 'undefined') {
      return [];
    }

    const rawCart = window.localStorage.getItem(this.storageKey);

    if (!rawCart) {
      return [];
    }

    try {
      const parsed = JSON.parse(rawCart) as CartLine[];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }
}
