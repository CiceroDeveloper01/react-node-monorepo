export interface SupplierReadRepositoryPort {
  exists(id: string): Promise<boolean>;
}
