import { applyDecorators } from '@nestjs/common';
import { ApiResponse } from '@nestjs/swagger';

// Error meanings from docs/Data_Model.md, section 5
const DESCRIPTIONS = {
  200: 'OK',
  201: 'Created',
  204: 'Deleted',
  400: 'Invalid data or id',
  401: 'Missing or invalid token',
  403: 'Not the administrator',
  404: 'Not found',
  409: 'Conflict: duplicate name or a business rule not met',
} as const;

// Lists the responses of an endpoint in Swagger. Include the successful one:
// declaring any response replaces the default.
export function ApiResponses(...codes: (keyof typeof DESCRIPTIONS)[]) {
  return applyDecorators(
    ...codes.map((status) =>
      ApiResponse({ status, description: DESCRIPTIONS[status] }),
    ),
  );
}
