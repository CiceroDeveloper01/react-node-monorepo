export interface CategoryReadRepositoryPort {
  exists(id: string): Promise<boolean>;
}
