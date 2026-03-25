import { ICrudService } from '../../../../shared/contracts/crud-service.port';
import { CategoryQueryDto } from '../dto/category-query.dto';
import { CreateCategoryDto } from '../dto/create-category.dto';
import { UpdateCategoryDto } from '../dto/update-category.dto';
import { CategoryOutput } from '../dto/category-output.dto';

export type CategoryServicePort = ICrudService<
  CreateCategoryDto,
  UpdateCategoryDto,
  CategoryQueryDto,
  CategoryOutput,
  string
>;
