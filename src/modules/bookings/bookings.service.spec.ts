import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository, Not } from 'typeorm';
import { BookingsService } from './bookings.service';
import { Booking, BookingStatus } from './entities/booking.entity';
import { ServicesService } from '../services/services.service';
import { CreateBookingDto } from './dto/create-booking.dto';
import { BadRequestException, ConflictException } from '@nestjs/common';
import { Service } from '../services/entities/service.entity';

describe('BookingsService', () => {
  let service: BookingsService;
  let bookingRepository: Repository<Booking>;
  let servicesService: ServicesService;

  const mockBookingRepository = {
    create: jest.fn(),
    save: jest.fn(),
    findOne: jest.fn(),
    find: jest.fn(),
    createQueryBuilder: jest.fn(),
  };

  const mockServicesService = {
    findOne: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        BookingsService,
        {
          provide: getRepositoryToken(Booking),
          useValue: mockBookingRepository,
        },
        {
          provide: ServicesService,
          useValue: mockServicesService,
        },
      ],
    }).compile();

    service = module.get<BookingsService>(BookingsService);
    bookingRepository = module.get<Repository<Booking>>(getRepositoryToken(Booking));
    servicesService = module.get<ServicesService>(ServicesService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('create', () => {
    it('should throw BadRequestException if service is inactive', async () => {
      const mockService = { id: 'service-id', isActive: false } as Service;
      mockServicesService.findOne.mockResolvedValue(mockService);

      const dto: CreateBookingDto = {
        customerName: 'John',
        customerEmail: 'john@example.com',
        customerPhone: '123456789',
        serviceId: 'service-id',
        bookingDate: '2026-10-10',
        bookingTime: '10:00',
      };

      await expect(service.create(dto)).rejects.toThrow(BadRequestException);
    });

    it('should throw BadRequestException if booking date is in the past', async () => {
      const mockService = { id: 'service-id', isActive: true } as Service;
      mockServicesService.findOne.mockResolvedValue(mockService);

      const dto: CreateBookingDto = {
        customerName: 'John',
        customerEmail: 'john@example.com',
        customerPhone: '123456789',
        serviceId: 'service-id',
        bookingDate: '2020-01-01', // definitely in the past
        bookingTime: '10:00',
      };

      await expect(service.create(dto)).rejects.toThrow(BadRequestException);
    });

    it('should throw ConflictException if duplicate booking exists', async () => {
      const mockService = { id: 'service-id', isActive: true } as Service;
      mockServicesService.findOne.mockResolvedValue(mockService);
      mockBookingRepository.findOne.mockResolvedValue({ id: 'existing-booking' });

      // Tomorrow's date to avoid past date exception
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      const dateString = tomorrow.toISOString().split('T')[0];

      const dto: CreateBookingDto = {
        customerName: 'John',
        customerEmail: 'john@example.com',
        customerPhone: '123456789',
        serviceId: 'service-id',
        bookingDate: dateString,
        bookingTime: '10:00',
      };

      await expect(service.create(dto)).rejects.toThrow(ConflictException);
    });

    it('should successfully create booking when validations pass', async () => {
      const mockService = { id: 'service-id', isActive: true } as Service;
      mockServicesService.findOne.mockResolvedValue(mockService);
      mockBookingRepository.findOne.mockResolvedValue(null); // No duplicates
      
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      const dateString = tomorrow.toISOString().split('T')[0];

      const dto: CreateBookingDto = {
        customerName: 'John',
        customerEmail: 'john@example.com',
        customerPhone: '123456789',
        serviceId: 'service-id',
        bookingDate: dateString,
        bookingTime: '10:00',
      };

      const mockCreatedBooking = { ...dto, id: 'booking-id', status: BookingStatus.PENDING };
      mockBookingRepository.create.mockReturnValue(mockCreatedBooking);
      mockBookingRepository.save.mockResolvedValue(mockCreatedBooking);

      const result = await service.create(dto);

      expect(result).toEqual(mockCreatedBooking);
      expect(mockBookingRepository.save).toHaveBeenCalled();
    });
  });

  describe('updateStatus', () => {
    it('should throw BadRequestException if transition from CANCELLED to COMPLETED is attempted', async () => {
      const mockBooking = { id: 'booking-id', status: BookingStatus.CANCELLED } as Booking;
      mockBookingRepository.findOne.mockResolvedValue(mockBooking);

      await expect(service.updateStatus('booking-id', BookingStatus.COMPLETED)).rejects.toThrow(
        BadRequestException,
      );
    });

    it('should successfully update status when transition is valid', async () => {
      const mockBooking = { id: 'booking-id', status: BookingStatus.PENDING } as Booking;
      mockBookingRepository.findOne.mockResolvedValue(mockBooking);
      mockBookingRepository.save.mockImplementation((b) => Promise.resolve(b));

      const result = await service.updateStatus('booking-id', BookingStatus.CONFIRMED);

      expect(result.status).toEqual(BookingStatus.CONFIRMED);
    });
  });
});
