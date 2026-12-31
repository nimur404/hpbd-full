import { IsIn, IsString, MaxLength, MinLength } from 'class-validator';

const TICKET_STATUSES = ['OPEN', 'HELP_IN_PROGRESS', 'NEEDS_MORE_HELP', 'RESOLVED', 'CLOSED'] as const;

export class CreateOrganizationCommunityMessageDto {
  @IsString() @MinLength(1) @MaxLength(2000) body!: string;
}

export class CreateOrganizationHelpTicketDto {
  @IsString() @MinLength(4) @MaxLength(120) title!: string;
  @IsString() @MinLength(10) @MaxLength(2000) description!: string;
}

export class UpdateOrganizationHelpTicketStatusDto {
  @IsIn(TICKET_STATUSES) status!: typeof TICKET_STATUSES[number];
}
