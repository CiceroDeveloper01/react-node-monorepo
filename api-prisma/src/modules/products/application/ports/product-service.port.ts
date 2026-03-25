import { ICrudService } from '../../../../shared/contracts/crud-service.port';
import { CreateProductDto } from '../dto/create-product.dto';
import { ProductOutputDto } from '../dto/product-output.dto';
import { ProductQueryDto } from '../dto/product-query.dto';
import { UpdateProductDto } from '../dto/update-product.dto';

export type ProductServicePort = ICrudService<
  CreateProductDto,
  UpdateProductDto,
  ProductQueryDto,
  ProductOutputDto,
  string
>;
