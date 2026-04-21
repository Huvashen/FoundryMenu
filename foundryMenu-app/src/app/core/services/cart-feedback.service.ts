import { Injectable, signal } from '@angular/core';

export interface CartFeedbackMessage {
  text: string;
  tone: 'success' | 'info';
}

@Injectable({ providedIn: 'root' })
export class CartFeedbackService {
  private timeoutId: number | null = null;
  readonly message = signal<CartFeedbackMessage | null>(null);

  show(text: string, tone: CartFeedbackMessage['tone'] = 'success') {
    this.message.set({ text, tone });

    if (typeof window === 'undefined') {
      return;
    }

    if (this.timeoutId !== null) {
      window.clearTimeout(this.timeoutId);
    }

    this.timeoutId = window.setTimeout(() => {
      this.message.set(null);
      this.timeoutId = null;
    }, 2600);
  }

  dismiss() {
    if (typeof window !== 'undefined' && this.timeoutId !== null) {
      window.clearTimeout(this.timeoutId);
      this.timeoutId = null;
    }

    this.message.set(null);
  }
}
