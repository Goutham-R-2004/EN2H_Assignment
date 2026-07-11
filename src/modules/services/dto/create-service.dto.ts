import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, IsInt, IsPositive, IsDecimal, IsBoolean, IsOptional, Min } from 'class-validator';

export class CreateServiceDto {
  @ApiProperty({ example: 'Haircut', description: 'The title of the service' })
  @IsString()
  @IsNotEmpty({ message: 'Title is required' })
  title: string;

  @ApiProperty({ example: 'Standard haircut and style', description: 'Detailed description of the service', required: false })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiProperty({ example: 30, description: 'Duration of the service in minutes' })
  @IsInt({ message: 'Duration must be an integer' })
  @IsPositive({ message: 'Duration must be positive' })
  duration: number;

  @ApiProperty({ example: 25.00, description: 'Price of the service' })
  @Min(0, { message: 'Price cannot be negative' })
  price: number;

  @ApiProperty({ example: true, description: 'Indicates if the service is active and bookable', required: false, default: true })
  @IsBoolean()
  @IsOptional()
  isActive?: boolean;
}
