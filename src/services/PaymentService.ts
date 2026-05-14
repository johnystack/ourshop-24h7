
declare global {
  interface Window {
    PaystackPop: any;
  }
}

export interface PaymentData {
  email: string;
  amount: number;
  name: string;
  phone: string;
  onSuccess: (response: any) => void;
  onClose: () => void;
}

export class PaymentService {
  // Replace with your actual Paystack test public key
  private static paystackKey = 'pk_test_YOUR_PAYSTACK_PUBLIC_KEY_HERE';

  static initializePaystack(data: PaymentData): void {
    const handler = window.PaystackPop.setup({
      key: this.paystackKey,
      email: data.email,
      amount: Math.round(data.amount * 100), // Amount in kobo (cents)
      currency: 'USD', // Change to your preferred currency
      ref: 'OS_' + Math.floor((Math.random() * 1000000000) + 1),
      metadata: {
        custom_fields: [
          {
            display_name: "Customer Name",
            variable_name: "customer_name",
            value: data.name
          },
          {
            display_name: "Phone Number",
            variable_name: "phone_number", 
            value: data.phone
          }
        ]
      },
      callback: (response: any) => {
        console.log('Payment successful:', response);
        data.onSuccess(response);
      },
      onClose: data.onClose
    });
    handler.openIframe();
  }

  static loadPaystackScript(): Promise<void> {
    return new Promise((resolve) => {
      if (window.PaystackPop) {
        resolve();
        return;
      }
      
      const script = document.createElement('script');
      script.src = 'https://js.paystack.co/v1/inline.js';
      script.onload = () => resolve();
      document.head.appendChild(script);
    });
  }

  static async processPayment(paymentMethod: string, data: PaymentData): Promise<void> {
    switch (paymentMethod) {
      case 'card':
        await this.loadPaystackScript();
        this.initializePaystack(data);
        break;
      case 'cod':
      default:
        // Simulate processing time for Cash on Delivery
        await new Promise(resolve => setTimeout(resolve, 2000));
        data.onSuccess({ reference: 'COD_' + Date.now() });
        break;
    }
  }
}
