import { DOCUMENT } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Injectable, computed, effect, inject, signal } from '@angular/core';
import { firstValueFrom, timeout } from 'rxjs';
import { cafeProfile as defaultCafeProfile } from '../content/cafe/cafe-profile.content';
import { Category } from '../models/category.model';
import { BrandSettings } from '../models/brand-settings.model';
import { Product } from '../models/product.model';

interface CatalogResponse {
  brand: BrandSettings;
  categories: Category[];
  products: Product[];
}

const BRAND_CACHE_KEY = 'foundry-menu-brand-settings';

@Injectable({ providedIn: 'root' })
export class MenuStoreService {
  private readonly document = inject(DOCUMENT);
  private readonly http = inject(HttpClient);
  private readonly brandState = signal<BrandSettings>({
    id: 1,
    name: defaultCafeProfile.name,
    tagline: defaultCafeProfile.tagline,
    description: defaultCafeProfile.description,
    shortStory: defaultCafeProfile.shortStory,
    collectionWindow: defaultCafeProfile.collectionWindow,
    collectionPolicy: defaultCafeProfile.collectionPolicy,
    whatsappLabel: defaultCafeProfile.whatsappLabel,
    phoneNumber: defaultCafeProfile.phoneNumber,
    address: defaultCafeProfile.address,
    neighbourhood: defaultCafeProfile.neighbourhood,
    pickupLeadTime: defaultCafeProfile.pickupLeadTime,
    logoUrl: defaultCafeProfile.logoUrl,
    primaryColor: '#0b0b0d',
    accentColor: '#c7a54b'
  });
  readonly categories = signal<Category[]>([]);
  readonly products = signal<Product[]>([]);
  readonly isLoaded = signal(false);

  readonly cafeProfile = computed(() => ({
    ...defaultCafeProfile,
    ...this.brandState(),
    adminRoute: '/admin/login'
  }));
  readonly featuredProducts = computed(() =>
    this.products()
      .filter((product) => product.isFeatured && product.isAvailable)
      .slice(0, 6)
  );
  readonly specials = computed(() =>
    this.products().filter((product) => product.isSpecial && product.isAvailable)
  );
  readonly availableProducts = computed(() => this.products().filter((product) => product.isAvailable));
  readonly activeCategories = computed(() =>
    [...this.categories()]
      .filter((category) => category.isActive)
      .sort((left, right) => (left.displayOrder ?? 0) - (right.displayOrder ?? 0))
  );

  constructor() {
    effect(() => {
      const brand = this.brandState();
      this.document.documentElement.style.setProperty('--brand-primary', brand.primaryColor);
      this.document.documentElement.style.setProperty('--brand-accent', brand.accentColor);
      this.persistBrandSettings(brand);
    });

    if (typeof window !== 'undefined') {
      window.addEventListener('storage', (event) => {
        if (event.key !== BRAND_CACHE_KEY || !event.newValue) {
          return;
        }

        try {
          const nextBrand = JSON.parse(event.newValue) as BrandSettings;
          this.brandState.set(nextBrand);
        } catch {
          // Ignore malformed cached values and rely on API state.
        }
      });
    }
  }

  async loadCatalog(force = false) {
    if (this.isLoaded() && !force) {
      return;
    }

    try {
      const response = await firstValueFrom(this.http.get<CatalogResponse>('/api/catalog').pipe(timeout(15000)));
      this.brandState.set(response.brand);
      this.categories.set(response.categories);
      this.products.set(response.products);
      this.isLoaded.set(true);
    } catch {
      this.isLoaded.set(true);
    }
  }

  async saveBrandSettings(input: BrandSettings) {
    const response = await firstValueFrom(this.http.put<BrandSettings>('/api/brand', input).pipe(timeout(15000)));
    this.brandState.set(response);
    await this.loadCatalog(true);
  }

  async addCategory(input: Omit<Category, 'id'>) {
    const category = await firstValueFrom(this.http.post<Category>('/api/categories', input).pipe(timeout(15000)));
    this.categories.update((categories) => [...categories, category]);
  }

  async updateCategory(categoryId: number, input: Omit<Category, 'id'>) {
    const category = await firstValueFrom(this.http.put<Category>(`/api/categories/${categoryId}`, { ...input, id: categoryId }).pipe(timeout(15000)));
    this.categories.update((categories) =>
      categories.map((entry) => (entry.id === categoryId ? category : entry))
    );
  }

  async addProduct(input: Omit<Product, 'id'>) {
    const product = await firstValueFrom(this.http.post<Product>('/api/products', input).pipe(timeout(15000)));
    this.products.update((products) => [...products, product]);
  }

  async updateProduct(productId: number, input: Omit<Product, 'id'>) {
    const product = await firstValueFrom(this.http.put<Product>(`/api/products/${productId}`, { ...input, id: productId }).pipe(timeout(15000)));
    this.products.update((products) =>
      products.map((entry) => (entry.id === productId ? product : entry))
    );
  }

  async deleteProduct(productId: number) {
    await firstValueFrom(this.http.delete(`/api/products/${productId}`).pipe(timeout(15000)));
    this.products.update((products) => products.filter((entry) => entry.id !== productId));
  }

  async uploadProductImage(file: File) {
    const formData = new FormData();
    formData.append('image', file);
    const response = await firstValueFrom(this.http.post<{ imageUrl: string }>('/api/uploads/images', formData).pipe(timeout(15000)));
    return response.imageUrl;
  }

  getProductById(productId: number) {
    return this.products().find((product) => product.id === productId) ?? null;
  }

  private persistBrandSettings(brand: BrandSettings) {
    if (typeof window === 'undefined') {
      return;
    }

    window.localStorage.setItem(BRAND_CACHE_KEY, JSON.stringify(brand));
  }
}
