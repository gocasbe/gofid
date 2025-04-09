// @/lib/types.ts

export interface Geminiesponse {
    merchant: {
      name: string;
      address: string;
      vat_number: string;
    };
    transaction: {
      total_ttc: number;
      tva_amount: number;
      invoice_number: string;
      date: string;
      time: string;
    };
    items: Array<{
      description: string;
      quantity: number;
      unit_price: number;
    }>;
  }

  