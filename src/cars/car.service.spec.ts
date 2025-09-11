import { Test, TestingModule } from '@nestjs/testing';
import { getModelToken } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { CarsService } from './cars.service';
import { Car, CarDocument } from './models/cars.models';
import { User, UserDocument } from '../user/models/users.models';
import { CreateCarDto } from './dto/cars.dto';

// Mock do modelo Car
const mockCarModel = {
  find: jest.fn(),
  findOne: jest.fn(),
  findById: jest.fn(),
  findByIdAndDelete: jest.fn(),
  new: jest.fn(),
  constructor: jest.fn(),
  save: jest.fn(),
  exec: jest.fn(),
};

// Mock do modelo User
const mockUserModel = {
  findById: jest.fn(),
  exec: jest.fn(),
};

// Mock de um carro
const mockCar = {
  _id: '507f1f77bcf86cd799439011',
  brand: 'Toyota',
  model: 'Corolla',
  year: 2023,
  color: 'Branco',
  reservedBy: null,
  createdBy: '507f1f77bcf86cd799439012',
  save: jest.fn(),
} as any;

// Mock de um usuário
const mockUser = {
  _id: '507f1f77bcf86cd799439012',
  name: 'João Silva',
  email: 'joao@email.com',
} as any;

// Mock de um carro reservado
const mockReservedCar = {
  ...mockCar,
  reservedBy: '507f1f77bcf86cd799439012',
} as any;

describe('CarsService', () => {
  let service: CarsService;
  let carModel: Model<CarDocument>;
  let userModel: Model<UserDocument>;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CarsService,
        {
          provide: getModelToken(Car.name),
          useValue: {
            ...mockCarModel,
            new: jest.fn().mockImplementation((dto) => ({
              ...dto,
              save: jest.fn().mockResolvedValue({ ...dto, _id: '507f1f77bcf86cd799439011' }),
            })),
          },
        },
        {
          provide: getModelToken(User.name),
          useValue: mockUserModel,
        },
      ],
    }).compile();

    service = module.get<CarsService>(CarsService);
    carModel = module.get<Model<CarDocument>>(getModelToken(Car.name));
    userModel = module.get<Model<UserDocument>>(getModelToken(User.name));

    // Limpa todos os mocks antes de cada teste
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('listReserveCars', () => {
    it('should return reserved cars for a valid user', async () => {
      const userId = '507f1f77bcf86cd799439012';
      
      mockUserModel.findById.mockResolvedValue(mockUser);
      mockCarModel.find.mockReturnValue({
        exec: jest.fn().mockResolvedValue([mockReservedCar]),
      });

      const result = await service.listReserveCars(userId);

      expect(mockUserModel.findById).toHaveBeenCalledWith(userId);
      expect(mockCarModel.find).toHaveBeenCalledWith({ reservedBy: userId });
      expect(result).toEqual([mockReservedCar]);
    });

    it('should throw error when user is not found', async () => {
      const userId = 'invalid-user-id';
      
      mockUserModel.findById.mockResolvedValue(null);

      await expect(service.listReserveCars(userId)).rejects.toThrow('Usuário não encontrado');
      expect(mockUserModel.findById).toHaveBeenCalledWith(userId);
    });
  });

  describe('reserveCarDto', () => {
    const userId = '507f1f77bcf86cd799439012';
    const reserveCarDto = {
      brand: 'Toyota',
      model: 'Corolla',
      year: 2023,
      color: 'Branco',
    };

    it('should create a car reservation successfully', async () => {
      mockCarModel.findOne.mockReturnValue({
        exec: jest.fn().mockResolvedValue(null), // Nenhuma reserva existente
      });

      const mockSavedCar = { ...reserveCarDto, reservedBy: userId, _id: '507f1f77bcf86cd799439011' };
      (carModel as any).new = jest.fn().mockImplementation((dto) => ({
        save: jest.fn().mockResolvedValue(mockSavedCar),
      }));

      const result = await service.reserveCarDto(reserveCarDto, userId);

      expect(mockCarModel.findOne).toHaveBeenCalledWith({ reservedBy: userId });
      expect(result).toEqual(mockSavedCar);
    });

    it('should throw error when user already has an active reservation', async () => {
      mockCarModel.findOne.mockReturnValue({
        exec: jest.fn().mockResolvedValue(mockReservedCar), // Reserva existente
      });

      await expect(service.reserveCarDto(reserveCarDto, userId)).rejects.toThrow(
        'Usuário já possui uma reserva ativa. Só é permitido alugar 1 carro por vez.'
      );
      expect(mockCarModel.findOne).toHaveBeenCalledWith({ reservedBy: userId });
    });
  });

  describe('releaseReservedCar', () => {
    const userId = '507f1f77bcf86cd799439012';
    const carId = '507f1f77bcf86cd799439011';

    it('should release a reserved car successfully', async () => {
      const mockReservedCarWithSave = {
        ...mockReservedCar,
        reservedBy: { toString: () => userId },
        save: jest.fn().mockResolvedValue({ ...mockReservedCar, reservedBy: null }),
      };

      mockCarModel.findById.mockReturnValue({
        exec: jest.fn().mockResolvedValue(mockReservedCarWithSave),
      });

      const result = await service.releaseReservedCar(userId, carId);

      expect(mockCarModel.findById).toHaveBeenCalledWith(carId);
      expect(mockReservedCarWithSave.save).toHaveBeenCalled();
      expect(mockReservedCarWithSave.reservedBy).toBeNull();
    });

    it('should throw error when car is not found', async () => {
      mockCarModel.findById.mockReturnValue({
        exec: jest.fn().mockResolvedValue(null),
      });

      await expect(service.releaseReservedCar(userId, carId)).rejects.toThrow('Carro não encontrado');
      expect(mockCarModel.findById).toHaveBeenCalledWith(carId);
    });

    it('should throw error when user does not have permission to release the car', async () => {
      const unauthorizedUserId = 'different-user-id';
      const mockCarWithDifferentUser = {
        ...mockReservedCar,
        reservedBy: { toString: () => unauthorizedUserId },
      };

      mockCarModel.findById.mockReturnValue({
        exec: jest.fn().mockResolvedValue(mockCarWithDifferentUser),
      });

      await expect(service.releaseReservedCar(userId, carId)).rejects.toThrow(
        'Você não tem permissão para liberar este carro'
      );
      expect(mockCarModel.findById).toHaveBeenCalledWith(carId);
    });
  });

  describe('create', () => {
    it('should create a new car successfully', async () => {
      const createCarDto: CreateCarDto = {
          brand: 'Honda',
          model: 'Civic',
          year: 2023,
          color: 'Azul',
      } as unknown as CreateCarDto;

      const user = { _id: '507f1f77bcf86cd799439012' };
      const expectedCar = { ...createCarDto, createdBy: user._id, _id: '507f1f77bcf86cd799439011' };

      (carModel as any).new = jest.fn().mockImplementation((dto) => ({
        save: jest.fn().mockResolvedValue(expectedCar),
      }));

      const result = await service.create(createCarDto, user);

      expect(createCarDto.createdBy).toBe(user._id);
      expect(result).toEqual(expectedCar);
    });
  });

  describe('findAll', () => {
    it('should return all cars', async () => {
      const mockCars = [mockCar, { ...mockCar, _id: '507f1f77bcf86cd799439013' }];
      
      mockCarModel.find.mockReturnValue({
        exec: jest.fn().mockResolvedValue(mockCars),
      });

      const result = await service.findAll();

      expect(mockCarModel.find).toHaveBeenCalledWith();
      expect(result).toEqual(mockCars);
    });
  });

  describe('findOne', () => {
    it('should return a car by id', async () => {
      const carId = '507f1f77bcf86cd799439011';
      
      mockCarModel.findById.mockReturnValue({
        exec: jest.fn().mockResolvedValue(mockCar),
      });

      const result = await service.findOne(carId);

      expect(mockCarModel.findById).toHaveBeenCalledWith(carId);
      expect(result).toEqual(mockCar);
    });

    it('should return null when car is not found', async () => {
      const carId = 'non-existent-id';
      
      mockCarModel.findById.mockReturnValue({
        exec: jest.fn().mockResolvedValue(null),
      });

      const result = await service.findOne(carId);

      expect(mockCarModel.findById).toHaveBeenCalledWith(carId);
      expect(result).toBeNull();
    });
  });

  describe('filter', () => {
    it('should return filtered cars', async () => {
      const filters = {
        brand: 'Toyota',
        year: 2023,
        color: undefined, // Deve ser filtrado
        model: '', // Deve ser filtrado
      };

      const expectedQuery = {
        brand: 'Toyota',
        year: 2023,
      };

      mockCarModel.find.mockReturnValue({
        exec: jest.fn().mockResolvedValue([mockCar]),
      });

      const result = await service.filter(filters);

      expect(mockCarModel.find).toHaveBeenCalledWith(expectedQuery);
      expect(result).toEqual([mockCar]);
    });

    it('should handle empty filters', async () => {
      const filters = {
        brand: undefined,
        year: null,
        color: '',
      };

      mockCarModel.find.mockReturnValue({
        exec: jest.fn().mockResolvedValue([mockCar]),
      });

      const result = await service.filter(filters);

      expect(mockCarModel.find).toHaveBeenCalledWith({});
      expect(result).toEqual([mockCar]);
    });
  });

  describe('remove', () => {
    it('should remove a car by id', async () => {
      const carId = '507f1f77bcf86cd799439011';
      
      mockCarModel.findByIdAndDelete.mockReturnValue({
        exec: jest.fn().mockResolvedValue(mockCar),
      });

      const result = await service.remove(carId);

      expect(mockCarModel.findByIdAndDelete).toHaveBeenCalledWith(carId);
      expect(result).toEqual(mockCar);
    });

    it('should return null when car to remove is not found', async () => {
      const carId = 'non-existent-id';
      
      mockCarModel.findByIdAndDelete.mockReturnValue({
        exec: jest.fn().mockResolvedValue(null),
      });

      const result = await service.remove(carId);

      expect(mockCarModel.findByIdAndDelete).toHaveBeenCalledWith(carId);
      expect(result).toBeNull();
    });
  });
});