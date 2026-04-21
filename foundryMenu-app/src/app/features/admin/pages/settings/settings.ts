import { Component, effect, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import { BrandSettings } from '../../../../core/models/brand-settings.model';
import { MenuStoreService } from '../../../../core/services/menu-store.service';

@Component({
  selector: 'app-settings',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './settings.html',
  styleUrl: './settings.css'
})
export class Settings {
  private readonly menuStore = inject(MenuStoreService);

  protected readonly cafeProfile = this.menuStore.cafeProfile;
  protected readonly saving = signal(false);
  protected readonly saveMessage = signal('');
  protected readonly saveError = signal('');
  protected draft = this.toBrandSettings(this.cafeProfile());

  constructor() {
    effect(() => {
      this.draft = this.toBrandSettings(this.cafeProfile());
    });
  }

  protected async saveSettings() {
    this.saving.set(true);
    this.saveMessage.set('');
    this.saveError.set('');

    try {
      await this.menuStore.saveBrandSettings(this.toBrandSettings(this.draft));
      this.saveMessage.set('Settings saved.');
    } catch (error) {
      this.saveError.set(this.toErrorMessage(error));
    } finally {
      this.saving.set(false);
    }
  }

  protected resetSettings() {
    this.saveMessage.set('');
    this.saveError.set('');
    this.draft = this.toBrandSettings(this.cafeProfile());
  }

  private toBrandSettings(source: Partial<BrandSettings>): BrandSettings {
    return {
      id: Number(source.id ?? 1),
      name: source.name ?? '',
      tagline: source.tagline ?? '',
      description: source.description ?? '',
      shortStory: source.shortStory ?? '',
      collectionWindow: source.collectionWindow ?? '',
      collectionPolicy: source.collectionPolicy ?? '',
      whatsappLabel: source.whatsappLabel ?? '',
      phoneNumber: source.phoneNumber ?? '',
      address: source.address ?? '',
      neighbourhood: source.neighbourhood ?? '',
      pickupLeadTime: source.pickupLeadTime ?? '',
      logoUrl: source.logoUrl ?? '',
      primaryColor: source.primaryColor ?? '#111827',
      accentColor: source.accentColor ?? '#f59e0b'
    };
  }

  private toErrorMessage(error: unknown) {
    if (error instanceof HttpErrorResponse) {
      return error.error?.message ?? 'Unable to save settings right now.';
    }

    return 'Unable to save settings right now.';
  }
}
