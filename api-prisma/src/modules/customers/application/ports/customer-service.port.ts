import { ICrudService } from '../../../../shared/contracts/crud-service.port';
import { CreateCustomerDto } from '../dto/create-customer.dto';
import { CustomerOutputDto } from '../dto/customer-output.dto';
import { CustomerQueryDto } from '../dto/customer-query.dto';
import { UpdateCustomerDto } from '../dto/update-customer.dto';

export type CustomerServicePort = ICrudService<
  CreateCustomerDto,
  UpdateCustomerDto,
  CustomerQueryDto,
  CustomerOutputDto,
  string
>;
