import { Injectable, NotFoundException, BadRequestException, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Not, Like } from 'typeorm';
import { Booking, BookingStatus } from './entities/booking.entity';
import { CreateBookingDto } from './dto/create-booking.dto';
import { UpdateBookingDto } from './dto/update-booking.dto';
import { ServicesService } from '../services/services.service';

@Injectable()
export class BookingsService {
  constructor(
    @InjectRepository(Booking)
    private readonly bookingRepository: Repository<Booking>,
    private readonly servicesService: ServicesService,
  ) {}

  async create(createBookingDto: CreateBookingDto): Promise<Booking> {
    const { serviceId, bookingDate, bookingTime } = createBookingDto;

    // 1. Verify that the service exists and is active
    const service = await this.servicesService.findOne(serviceId);
    if (!service.isActive) {
      throw new BadRequestException('Cannot book a service that is inactive');
    }

    // 2. Validate that the booking date is not in the past
    // Compare dates at midnight in the local time zone
    const targetDate = new Date(bookingDate);
    targetDate.setHours(0, 0, 0, 0);

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (targetDate < today) {
      throw new BadRequestException('Booking date cannot be in the past');
    }

    // 3. Prevent duplicate bookings for the same service, date, and time
    // Exclude cancelled bookings from this check
    const existingBooking = await this.bookingRepository.findOne({
      where: {
        serviceId,
        bookingDate,
        bookingTime,
        status: Not(BookingStatus.CANCELLED),
      },
    });

    if (existingBooking) {
      throw new ConflictException('This slot is already booked for the selected service');
    }

    const booking = this.bookingRepository.create({
      ...createBookingDto,
      status: BookingStatus.PENDING,
    });

    return this.bookingRepository.save(booking);
  }

  async findAll(options: {
    status?: BookingStatus;
    search?: string;
    page?: number;
    limit?: number;
  }): Promise<{ data: Booking[]; total: number; page: number; lastPage: number }> {
    const { status, search, page = 1, limit = 10 } = options;
    const skip = (page - 1) * limit;

    const queryBuilder = this.bookingRepository.createQueryBuilder('booking');
    queryBuilder.leftJoinAndSelect('booking.service', 'service');

    if (status) {
      queryBuilder.andWhere('booking.status = :status', { status });
    }

    if (search) {
      queryBuilder.andWhere(
        '(booking.customerName LIKE :search OR booking.customerEmail LIKE :search OR booking.customerPhone LIKE :search OR service.title LIKE :search)',
        { search: `%${search}%` },
      );
    }

    queryBuilder.orderBy('booking.bookingDate', 'DESC');
    queryBuilder.addOrderBy('booking.bookingTime', 'ASC');
    queryBuilder.skip(skip);
    queryBuilder.take(limit);

    const [data, total] = await queryBuilder.getManyAndCount();

    return {
      data,
      total,
      page,
      lastPage: Math.ceil(total / limit),
    };
  }

  async findOne(id: string): Promise<Booking> {
    const booking = await this.bookingRepository.findOne({
      where: { id },
      relations: { service: true },
    });
    if (!booking) {
      throw new NotFoundException(`Booking with ID "${id}" not found`);
    }
    return booking;
  }

  async update(id: string, updateBookingDto: UpdateBookingDto): Promise<Booking> {
    const booking = await this.findOne(id);

    // Apply validations if fields are being updated
    if (updateBookingDto.serviceId || updateBookingDto.bookingDate || updateBookingDto.bookingTime) {
      const serviceId = updateBookingDto.serviceId || booking.serviceId;
      const bookingDate = updateBookingDto.bookingDate || (booking.bookingDate as string);
      const bookingTime = updateBookingDto.bookingTime || booking.bookingTime;

      // Verify service if changed
      if (updateBookingDto.serviceId) {
        const service = await this.servicesService.findOne(serviceId);
        if (!service.isActive) {
          throw new BadRequestException('Cannot book a service that is inactive');
        }
      }

      // Verify date
      if (updateBookingDto.bookingDate) {
        const targetDate = new Date(bookingDate);
        targetDate.setHours(0, 0, 0, 0);

        const today = new Date();
        today.setHours(0, 0, 0, 0);

        if (targetDate < today) {
          throw new BadRequestException('Booking date cannot be in the past');
        }
      }

      // Verify duplicate
      const existingBooking = await this.bookingRepository.findOne({
        where: {
          id: Not(id), // Exclude current booking
          serviceId,
          bookingDate,
          bookingTime,
          status: Not(BookingStatus.CANCELLED),
        },
      });

      if (existingBooking) {
        throw new ConflictException('This slot is already booked for the selected service');
      }
    }

    Object.assign(booking, updateBookingDto);
    return this.bookingRepository.save(booking);
  }

  async updateStatus(id: string, newStatus: BookingStatus): Promise<Booking> {
    const booking = await this.findOne(id);

    // Business Rule: Cancelled bookings cannot be marked as completed
    if (booking.status === BookingStatus.CANCELLED && newStatus === BookingStatus.COMPLETED) {
      throw new BadRequestException('Cancelled bookings cannot be marked as completed');
    }

    booking.status = newStatus;
    return this.bookingRepository.save(booking);
  }

  async cancel(id: string): Promise<Booking> {
    return this.updateStatus(id, BookingStatus.CANCELLED);
  }

  async remove(id: string): Promise<void> {
    const booking = await this.findOne(id);
    await this.bookingRepository.remove(booking);
  }
}
