import { AddressLookupOutputDto } from '../dto/address-lookup-output.dto';
import { AddressLookupQueryDto } from '../dto/address-lookup-query.dto';

export interface AddressLookupServicePort {
  search(query: AddressLookupQueryDto): Promise<AddressLookupOutputDto[]>;
}
