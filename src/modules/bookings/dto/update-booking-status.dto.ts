import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsNotEmpty } from 'class-validator';
import { BookingStatus } from '../entities/booking.entity';

export class UpdateBookingStatusDto {
  @ApiProperty({
    enum: BookingStatus,
    example: BookingStatus.CONFIRMED,
    description: 'The updated status of the booking',
  })
  @IsEnum(BookingStatus, { message: 'Invalid booking status' })
  @IsNotEmpty({ message: 'Status is required' })
  status: BookingStatus;
}
