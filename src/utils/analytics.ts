// Analytics and tracking utilities
interface AnalyticsEvent {
  action: string;
  category: string;
  label?: string;
  value?: number;
}

class Analytics {
  private isEnabled: boolean;

  constructor() {
    this.isEnabled = process.env.NODE_ENV === 'production';
  }

  track(event: AnalyticsEvent) {
    if (!this.isEnabled) {
      console.log('Analytics Event:', event);
      return;
    }

    // Implement your analytics provider here (Google Analytics, Mixpanel, etc.)
    if (typeof gtag !== 'undefined') {
      gtag('event', event.action, {
        event_category: event.category,
        event_label: event.label,
        value: event.value,
      });
    }
  }

  trackPageView(path: string) {
    if (!this.isEnabled) {
      console.log('Page View:', path);
      return;
    }

    if (typeof gtag !== 'undefined') {
      gtag('config', 'GA_MEASUREMENT_ID', {
        page_path: path,
      });
    }
  }

  trackPurchase(orderId: string, value: number, items: any[]) {
    this.track({
      action: 'purchase',
      category: 'ecommerce',
      label: orderId,
      value,
    });
  }

  trackAddToCart(productId: string, productName: string, value: number) {
    this.track({
      action: 'add_to_cart',
      category: 'ecommerce',
      label: `${productId} - ${productName}`,
      value,
    });
  }
}

export const analytics = new Analytics();