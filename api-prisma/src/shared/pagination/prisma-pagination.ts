import { PageMetaDto } from './page-meta.dto';
import { PageOptionsDto } from './page-options.dto';
import { PagedResponseDto } from './paged-response.dto';

type FindManyArgs = {
  where?: any;
  orderBy?: any;
  include?: any;
  select?: any;
};

export async function paginatePrisma<T>(
  model: {
    findMany: (args: any) => Promise<T[]>;
    count: (args: any) => Promise<number>;
  },
  args: FindManyArgs,
  options: PageOptionsDto,
): Promise<PagedResponseDto<T>> {
  const page = options.page ?? 1;
  const limit = options.limit ?? 10;
  const skip = (page - 1) * limit;

  const [total, data] = await Promise.all([
    model.count({ where: args.where }),
    model.findMany({
      ...args,
      skip,
      take: limit,
    }),
  ]);

  return new PagedResponseDto<T>({
    data,
    meta: new PageMetaDto({ page, limit, total }),
  });
}