import { CurrencyPipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Product } from '../../../../core/models/product.model';
import { MenuStoreService } from '../../../../core/services/menu-store.service';

@Component({
  selector: 'app-products',
  standalone: true,
  imports: [FormsModule, CurrencyPipe],
  templateUrl: './products.html',
  styleUrl: './products.css'
})
export class Products {
  private readonly menuStore = inject(MenuStoreService);

  protected readonly products = this.menuStore.products;
  protected readonly categories = this.menuStore.activeCategories;
  protected readonly searchQuery = signal('');
  protected readonly filteredProducts = computed(() => {
    const query = this.searchQuery().trim().toLowerCase();

    if (!query) {
      return this.products();
    }

    return this.products().filter((product) =>
      [product.name, product.categoryName, product.description]
        .some((value) => (value ?? '').toLowerCase().includes(query))
    );
  });
  protected uploadingImage = false;
  protected selectedImageName = '';
  protected imageUploadError = '';
  protected imageUploadNotice = '';
  protected editingProductId: number | null = null;
  protected draft = this.emptyDraft();

  protected async saveProduct() {
    const category = this.categories().find((item) => item.id === Number(this.draft.categoryId));

    if (!category) {
      return;
    }

    const payload: Omit<Product, 'id'> = {
      name: this.draft.name.trim(),
      description: this.draft.description.trim(),
      price: Number(this.draft.price),
      imageUrl: this.draft.imageUrl.trim(),
      categoryId: Number(this.draft.categoryId),
      categoryName: category.name,
      isAvailable: this.draft.isAvailable,
      isFeatured: this.draft.isFeatured,
      isSpecial: this.draft.isSpecial,
      specialPrice: this.draft.isSpecial && this.draft.specialPrice ? Number(this.draft.specialPrice) : null
    };

    if (this.editingProductId) {
      await this.menuStore.updateProduct(this.editingProductId, payload);
    } else {
      await this.menuStore.addProduct(payload);
    }

    this.resetForm();
  }

  protected editProduct(productId: number) {
    const product = this.menuStore.getProductById(productId);

    if (!product) {
      return;
    }

    this.editingProductId = productId;
    this.draft = {
      name: product.name,
      description: product.description,
      price: product.price,
      imageUrl: product.imageUrl,
      categoryId: product.categoryId,
      isAvailable: product.isAvailable,
      isFeatured: product.isFeatured,
      isSpecial: product.isSpecial,
      specialPrice: product.specialPrice ?? null
    };
  }

  protected async uploadImage(event: Event) {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];

    if (!file) {
      return;
    }

    this.uploadingImage = true;
    this.imageUploadError = '';
    this.imageUploadNotice = '';
    this.selectedImageName = file.name;

    try {
      this.draft.imageUrl = await this.menuStore.uploadProductImage(file);
      this.imageUploadNotice = `${file.name} uploaded successfully.`;
    } catch (error) {
      this.imageUploadError =
        error instanceof Error ? error.message : 'Image upload failed. Please try again.';
    } finally {
      this.uploadingImage = false;
      input.value = '';
    }
  }

  protected async toggleAvailability(productId: number) {
    const product = this.menuStore.getProductById(productId);
    if (!product) {
      return;
    }

    await this.menuStore.updateProduct(productId, {
      ...product,
      isAvailable: !product.isAvailable
    });
  }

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

  protected async deleteProduct(productId: number) {
    const product = this.menuStore.getProductById(productId);

    if (!product) {
      return;
    }

    const confirmed = typeof window === 'undefined'
      ? false
      : window.confirm(`Delete "${product.name}" from the menu? This cannot be undone.`);

    if (!confirmed) {
      return;
    }

    await this.menuStore.deleteProduct(productId);

    if (this.editingProductId === productId) {
      this.resetForm();
    }
  }

  protected resetForm() {
    this.editingProductId = null;
    this.selectedImageName = '';
    this.imageUploadError = '';
    this.imageUploadNotice = '';
    this.draft = this.emptyDraft();
  }

  private emptyDraft() {
    return {
      name: '',
      description: '',
      price: 0,
      imageUrl: '',
      categoryId: this.categories()[0]?.id ?? 0,
      isAvailable: true,
      isFeatured: false,
      isSpecial: false,
      specialPrice: null as number | null
    };
  }
}
