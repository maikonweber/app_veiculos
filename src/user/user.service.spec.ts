import { Test, TestingModule } from '@nestjs/testing';
import { getModelToken } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { NotFoundException } from '@nestjs/common';
import { UsersService } from './users.service';
import { User, UserDocument } from './models/users.models';
import { CreateUserDto } from './dto/users.dto';
import { AuthService } from '../auth/auth.service';

// Mock do modelo User
const mockUserModel = {
  find: jest.fn(),
  findById: jest.fn(),
  findByIdAndDelete: jest.fn(),
  new: jest.fn(),
  constructor: jest.fn(),
  save: jest.fn(),
  select: jest.fn(),
  exec: jest.fn(),
};

// Mock do AuthService
const mockAuthService = {
  hasher: jest.fn(),
};

// Mock de um usuário
const mockUser = {
  _id: '507f1f77bcf86cd799439011',
  name: 'João Silva',
  email: 'joao@email.com',
  password: 'hashedPassword123',
  salt: 'randomSalt123',
  createdAt: new Date(),
  updatedAt: new Date(),
} as any;

// Mock de um usuário sem campos sensíveis
const mockUserWithoutSensitiveData = {
  _id: '507f1f77bcf86cd799439011',
  name: 'João Silva',
  email: 'joao@email.com',
  createdAt: new Date(),
  updatedAt: new Date(),
} as any;

// Mock do CreateUserDto
const mockCreateUserDto: CreateUserDto = {
  name: 'Maria Santos',
  email: 'maria@email.com',
  password: 'senha123',
} as CreateUserDto;

describe('UsersService', () => {
  let service: UsersService;
  let userModel: Model<UserDocument>;
  let authService: AuthService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UsersService,
        {
          provide: getModelToken(User.name),
          useValue: {
            ...mockUserModel,
            new: jest.fn().mockImplementation((dto) => ({
              save: jest.fn().mockResolvedValue({ ...dto, _id: '507f1f77bcf86cd799439011' }),
            })),
          },
        },
        {
          provide: AuthService,
          useValue: mockAuthService,
        },
      ],
    }).compile();

    service = module.get<UsersService>(UsersService);
    userModel = module.get<Model<UserDocument>>(getModelToken(User.name));
    authService = module.get<AuthService>(AuthService);

    // Limpa todos os mocks antes de cada teste
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('findAll', () => {
    beforeEach(() => {
      mockUserModel.find.mockReturnValue({
        select: jest.fn().mockReturnValue({
          exec: jest.fn().mockResolvedValue([mockUserWithoutSensitiveData]),
        }),
      });
    });

    it('should return all users without sensitive data when no name filter is provided', async () => {
      const result = await service.findAll();

      expect(mockUserModel.find).toHaveBeenCalledWith({});
      expect(mockUserModel.find().select).toHaveBeenCalledWith('-password -salt -__v');
      expect(result).toEqual([mockUserWithoutSensitiveData]);
    });

    it('should return filtered users by name (case insensitive)', async () => {
      const nameFilter = 'joão';
      const expectedFilter = { name: { $regex: nameFilter, $options: 'i' } };

      const result = await service.findAll(nameFilter);

      expect(mockUserModel.find).toHaveBeenCalledWith(expectedFilter);
      expect(mockUserModel.find().select).toHaveBeenCalledWith('-password -salt -__v');
      expect(result).toEqual([mockUserWithoutSensitiveData]);
    });

    it('should return empty array when no users match the filter', async () => {
      mockUserModel.find.mockReturnValue({
        select: jest.fn().mockReturnValue({
          exec: jest.fn().mockResolvedValue([]),
        }),
      });

      const result = await service.findAll('nonexistent');

      expect(result).toEqual([]);
    });
  });

  describe('findOne', () => {
    it('should return a user by id', async () => {
      const userId = '507f1f77bcf86cd799439011';
      
      mockUserModel.findById.mockReturnValue({
        exec: jest.fn().mockResolvedValue(mockUser),
      });

      const result = await service.findOne(userId);

      expect(mockUserModel.findById).toHaveBeenCalledWith(userId);
      expect(result).toEqual(mockUser);
    });

    it('should throw NotFoundException when user is not found', async () => {
      const userId = 'non-existent-id';
      
      mockUserModel.findById.mockReturnValue({
        exec: jest.fn().mockResolvedValue(null),
      });

      await expect(service.findOne(userId)).rejects.toThrow(
        new NotFoundException(`Usuário com ID ${userId} não encontrado`)
      );
      expect(mockUserModel.findById).toHaveBeenCalledWith(userId);
    });
  });

  describe('create', () => {
    it('should create a new user with hashed password', async () => {
      const hashedData = {
        hashedpassword: 'hashedPassword123',
        salt: 'randomSalt123',
      };

      mockAuthService.hasher.mockReturnValue(hashedData);

      const expectedUserData = {
        ...mockCreateUserDto,
        password: hashedData.hashedpassword,
        salt: hashedData.salt,
      };

      const expectedSavedUser = {
        ...expectedUserData,
        _id: '507f1f77bcf86cd799439011',
      };

      (userModel as any).new = jest.fn().mockImplementation((userData) => ({
        save: jest.fn().mockResolvedValue(expectedSavedUser),
      }));

      const result = await service.create(mockCreateUserDto);

      expect(mockAuthService.hasher).toHaveBeenCalledWith(mockCreateUserDto.password, '');
      expect(result).toEqual(expectedSavedUser);
    });

    it('should handle AuthService hasher error', async () => {
      mockAuthService.hasher.mockImplementation(() => {
        throw new Error('Hashing failed');
      });

      await expect(service.create(mockCreateUserDto)).rejects.toThrow('Hashing failed');
      expect(mockAuthService.hasher).toHaveBeenCalledWith(mockCreateUserDto.password, '');
    });

    it('should handle database save error', async () => {
      const hashedData = {
        hashedpassword: 'hashedPassword123',
        salt: 'randomSalt123',
      };

      mockAuthService.hasher.mockReturnValue(hashedData);

      (userModel as any).new = jest.fn().mockImplementation(() => ({
        save: jest.fn().mockRejectedValue(new Error('Database save failed')),
      }));

      await expect(service.create(mockCreateUserDto)).rejects.toThrow('Database save failed');
    });
  });

  describe('remove', () => {
    it('should remove a user by id', async () => {
      const userId = '507f1f77bcf86cd799439011';
      
      mockUserModel.findByIdAndDelete.mockReturnValue({
        exec: jest.fn().mockResolvedValue(mockUser),
      });

      const result = await service.remove(userId);

      expect(mockUserModel.findByIdAndDelete).toHaveBeenCalledWith(userId);
      expect(result).toEqual(mockUser);
    });

    it('should throw NotFoundException when user to remove is not found', async () => {
      const userId = 'non-existent-id';
      
      mockUserModel.findByIdAndDelete.mockReturnValue({
        exec: jest.fn().mockResolvedValue(null),
      });

      await expect(service.remove(userId)).rejects.toThrow(
        new NotFoundException(`Usuário com ID ${userId} não encontrado`)
      );
      expect(mockUserModel.findByIdAndDelete).toHaveBeenCalledWith(userId);
    });
  });

  describe('Integration scenarios', () => {
    it('should handle concurrent user creation', async () => {
      const users = [
        { ...mockCreateUserDto, email: 'user1@email.com' },
        { ...mockCreateUserDto, email: 'user2@email.com' },
      ];

      const hashedData = {
        hashedpassword: 'hashedPassword123',
        salt: 'randomSalt123',
      };

      mockAuthService.hasher.mockReturnValue(hashedData);

      (userModel as any).new = jest.fn().mockImplementation((userData) => ({
        save: jest.fn().mockResolvedValue({ ...userData, _id: Math.random().toString() }),
      }));

      const promises = users.map(user => service.create(user));
      const results = await Promise.all(promises);

      expect(results).toHaveLength(2);
      expect(mockAuthService.hasher).toHaveBeenCalledTimes(2);
    });

    it('should handle empty name filter correctly', async () => {
      mockUserModel.find.mockReturnValue({
        select: jest.fn().mockReturnValue({
          exec: jest.fn().mockResolvedValue([mockUserWithoutSensitiveData]),
        }),
      });

      const result = await service.findAll('');

      expect(mockUserModel.find).toHaveBeenCalledWith({ name: { $regex: '', $options: 'i' } });
      expect(result).toEqual([mockUserWithoutSensitiveData]);
    });

    it('should ensure password and salt are always excluded from findAll results', async () => {
      const userWithSensitiveData = {
        ...mockUser,
        password: 'shouldNotAppear',
        salt: 'shouldNotAppear',
      };

      mockUserModel.find.mockReturnValue({
        select: jest.fn().mockReturnValue({
          exec: jest.fn().mockResolvedValue([userWithSensitiveData]),
        }),
      });

      await service.findAll();

      expect(mockUserModel.find().select).toHaveBeenCalledWith('-password -salt -__v');
    });
  });

  describe('Error handling', () => {
    it('should handle database connection errors in findAll', async () => {
      mockUserModel.find.mockReturnValue({
        select: jest.fn().mockReturnValue({
          exec: jest.fn().mockRejectedValue(new Error('Database connection failed')),
        }),
      });

      await expect(service.findAll()).rejects.toThrow('Database connection failed');
    });

    it('should handle database connection errors in findOne', async () => {
      mockUserModel.findById.mockReturnValue({
        exec: jest.fn().mockRejectedValue(new Error('Database connection failed')),
      });

      await expect(service.findOne('anyId')).rejects.toThrow('Database connection failed');
    });

    it('should handle database connection errors in remove', async () => {
      mockUserModel.findByIdAndDelete.mockReturnValue({
        exec: jest.fn().mockRejectedValue(new Error('Database connection failed')),
      });

      await expect(service.remove('anyId')).rejects.toThrow('Database connection failed');
    });
  });
});