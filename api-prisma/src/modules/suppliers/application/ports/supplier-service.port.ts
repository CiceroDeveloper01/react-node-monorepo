import { ICrudService } from '../../../../shared/contracts/crud-service.port';
import { CreateSupplierDto } from '../dto/create-supplier.dto';
import { SupplierOutputDto } from '../dto/supplier-output.dto';
import { SupplierQueryDto } from '../dto/supplier-query.dto';
import { UpdateSupplierDto } from '../dto/update-supplier.dto';

export type SupplierServicePort = ICrudService<
  CreateSupplierDto,
  UpdateSupplierDto,
  SupplierQueryDto,
  SupplierOutputDto,
  string
>;
