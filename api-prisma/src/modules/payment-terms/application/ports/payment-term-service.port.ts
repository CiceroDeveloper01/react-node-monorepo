export interface PaymentTermServicePort {
  exists(id: string): Promise<boolean>;
}
