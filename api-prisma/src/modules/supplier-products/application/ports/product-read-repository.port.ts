export interface ProductReadRepositoryPort {
  exists(id: string): Promise<boolean>;
}
