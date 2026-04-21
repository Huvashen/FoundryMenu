import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Category } from '../../../../core/models/category.model';
import { MenuStoreService } from '../../../../core/services/menu-store.service';

@Component({
  selector: 'app-categories',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './categories.html',
  styleUrl: './categories.css'
})
export class Categories {
  private readonly menuStore = inject(MenuStoreService);

  protected readonly categories = this.menuStore.categories;
  protected editingCategoryId: number | null = null;
  protected draft = this.emptyDraft();

  protected async saveCategory() {
    const payload: Omit<Category, 'id'> = {
      name: this.draft.name.trim(),
      description: this.draft.description.trim(),
      displayOrder: Number(this.draft.displayOrder),
      isActive: this.draft.isActive
    };

    if (this.editingCategoryId) {
      await this.menuStore.updateCategory(this.editingCategoryId, payload);
    } else {
      await this.menuStore.addCategory(payload);
    }

    this.resetForm();
  }

  protected editCategory(categoryId: number) {
    const category = this.categories().find((item) => item.id === categoryId);

    if (!category) {
      return;
    }

    this.editingCategoryId = categoryId;
    this.draft = {
      name: category.name,
      description: category.description ?? '',
      displayOrder: category.displayOrder ?? 1,
      isActive: category.isActive
    };
  }

  protected resetForm() {
    this.editingCategoryId = null;
    this.draft = this.emptyDraft();
  }

  private emptyDraft() {
    return {
      name: '',
      description: '',
      displayOrder: this.categories().length + 1,
      isActive: true
    };
  }
}
