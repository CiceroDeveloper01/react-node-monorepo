import { Injectable } from '@nestjs/common';
import type { ProductWithCategory } from '../ports/product-repository.port';
import { ProductOutputDto } from '../dto/product-output.dto';

@Injectable()
export class ProductOutputMapper {
  toOutput(row: ProductWithCategory): ProductOutputDto {
    return {
      id: row.id,
      name: row.name,
      category: {
        categoryId: row.categoryId,
        name: row.categoryName,
      },
      createdAt: row.createdAt,
      updatedAt: row.updatedAt,
    };
  }

  toOutputList(rows: ProductWithCategory[]): ProductOutputDto[] {
    return rows.map((row) => this.toOutput(row));
  }
}
