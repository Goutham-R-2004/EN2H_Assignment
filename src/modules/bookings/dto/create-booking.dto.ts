import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsNotEmpty, IsString, IsUUID, IsDateString, Matches, IsOptional } from 'class-validator';

export class CreateBookingDto {
  @ApiProperty({ example: 'Alice Smith', description: 'Name of the customer' })
  @IsString()
  @IsNotEmpty({ message: 'Customer name is required' })
  customerName: string;

  @ApiProperty({ example: 'alice@example.com', description: 'Email address of the customer' })
  @IsEmail({}, { message: 'Invalid customer email address' })
  @IsNotEmpty({ message: 'Customer email is required' })
  customerEmail: string;

  @ApiProperty({ example: '+1234567890', description: 'Phone number of the customer' })
  @IsString()
  @IsNotEmpty({ message: 'Customer phone number is required' })
  customerPhone: string;

  @ApiProperty({ example: 'a1b2c3d4-e5f6-7a8b-9c0d-1e2f3a4b5c6d', description: 'The ID of the booked service' })
  @IsUUID('all', { message: 'Invalid service ID format' })
  @IsNotEmpty({ message: 'Service ID is required' })
  serviceId: string;

  @ApiProperty({ example: '2026-08-15', description: 'Date of the booking (YYYY-MM-DD)' })
  @IsDateString({}, { message: 'Booking date must be a valid ISO date string (YYYY-MM-DD)' })
  @IsNotEmpty({ message: 'Booking date is required' })
  bookingDate: string;

  @ApiProperty({ example: '14:30', description: 'Time of the booking (HH:MM or HH:MM:SS)' })
  @IsString()
  @IsNotEmpty({ message: 'Booking time is required' })
  @Matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, { message: 'Booking time must be in HH:MM format (24-hour)' })
  bookingTime: string;

  @ApiProperty({ example: 'Please prepare the tools.', description: 'Optional customer notes', required: false })
  @IsString()
  @IsOptional()
  notes?: string;
}
