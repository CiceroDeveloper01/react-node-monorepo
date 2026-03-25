import {
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Inject,
  Req,
  UseGuards,
  UseFilters,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiInternalServerErrorResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { JwtAuthGuard } from '../../../../shared/auth/guards/jwt-auth.guard';
import { Permissions } from '../../../../shared/auth/decorators/permissions.decorator';
import { GlobalExceptionFilter } from '../../../../shared/errors/global-exception.filter';
import { HttpErrorResponseDto } from '../../../../shared/errors/http-error-response.dto';
import { AppLogger } from '../../../../shared/logging/logger.service';
import { TOKENS } from '../../../../shared/tokens/tokens';
import { DashboardSummaryOutputDto } from '../dto/dashboard-summary-output.dto';
import type { DashboardServicePort } from '../ports/dashboard-service.port';

@ApiTags('Dashboard')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@UseFilters(GlobalExceptionFilter)
@Controller('dashboard')
export class DashboardController {
  constructor(
    @Inject(TOKENS.DASHBOARD_SERVICE)
    private readonly dashboardService: DashboardServicePort,
    private readonly logger: AppLogger,
  ) {}

  @Get('summary')
  @Permissions('dashboard:read')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Obter resumo agregado do dashboard' })
  @ApiOkResponse({
    description: 'Resumo do dashboard retornado com sucesso',
    type: DashboardSummaryOutputDto,
  })
  @ApiInternalServerErrorResponse({
    description: 'Erro interno',
    type: HttpErrorResponseDto,
  })
  async getSummary(@Req() request: any): Promise<DashboardSummaryOutputDto> {
    const requestId = request.headers['x-request-id']?.toString() ?? 'n/a';

    this.logger.log('dashboard_summary_request_received', {
      context: DashboardController.name,
      requestId,
      method: request.method,
      path: request.url,
    });

    try {
      return await this.dashboardService.getSummary();
    } catch (error) {
      this.logger.error('dashboard_summary_request_failed', {
        context: DashboardController.name,
        requestId,
        method: request.method,
        path: request.url,
        errorName: error instanceof Error ? error.name : 'UnknownError',
        errorMessage: error instanceof Error ? error.message : 'Unknown error',
      });
      throw error;
    }
  }
}
