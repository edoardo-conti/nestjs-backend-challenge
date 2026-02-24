import { ConflictException, NotFoundException } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { UsersService } from './users.service';
import { USER_REPOSITORY, UserRepository } from './user.repository';
import { User } from '../domain/user.entity';

const mockUser: User = {
  id: '1',
  email: 'john@example.com',
  name: 'John',
  passwordHash: 'hash',
  createdAt: new Date(),
};

const mockRepo: jest.Mocked<UserRepository> = {
  create: jest.fn(),
  findById: jest.fn(),
  findByEmail: jest.fn(),
  findAll: jest.fn(),
  update: jest.fn(),
  delete: jest.fn(),
};

describe('UsersService', () => {
  let service: UsersService;

  beforeEach(async () => {
    const module = await Test.createTestingModule({
      providers: [
        UsersService,
        { provide: USER_REPOSITORY, useValue: mockRepo },
      ],
    }).compile();

    service = module.get(UsersService);
    jest.clearAllMocks();
  });

  describe('create', () => {
    it('creates and returns public user without passwordHash', async () => {
      mockRepo.findByEmail.mockResolvedValue(null);
      mockRepo.create.mockResolvedValue(mockUser);

      const result = await service.create({
        email: mockUser.email,
        name: mockUser.name,
        passwordHash: 'hash',
      });

      expect(result).not.toHaveProperty('passwordHash');
      expect(result.email).toBe(mockUser.email);
    });

    it('throws ConflictException when email already exists', async () => {
      mockRepo.findByEmail.mockResolvedValue(mockUser);

      await expect(
        service.create({ email: mockUser.email, name: 'Other', passwordHash: 'hash' }),
      ).rejects.toThrow(ConflictException);
    });
  });

  describe('findByEmail', () => {
    it('returns full user including passwordHash (for auth use)', async () => {
      mockRepo.findByEmail.mockResolvedValue(mockUser);
      const result = await service.findByEmail(mockUser.email);
      expect(result.passwordHash).toBe('hash');
    });

    it('throws NotFoundException when user does not exist', async () => {
      mockRepo.findByEmail.mockResolvedValue(null);
      await expect(service.findByEmail('unknown@x.com')).rejects.toThrow(NotFoundException);
    });
  });

  describe('findById', () => {
    it('returns public user by id without passwordHash', async () => {
      mockRepo.findById.mockResolvedValue(mockUser);
      const result = await service.findById('1');
      expect(result).not.toHaveProperty('passwordHash');
      expect(result.id).toBe('1');
    });

    it('throws NotFoundException when user does not exist', async () => {
      mockRepo.findById.mockResolvedValue(null);
      await expect(service.findById('nonexistent')).rejects.toThrow(NotFoundException);
    });
  });

  describe('findAll', () => {
    it('returns list of public users without passwordHash', async () => {
      mockRepo.findAll.mockResolvedValue([mockUser]);
      const result = await service.findAll();
      expect(result).toHaveLength(1);
      expect(result[0]).not.toHaveProperty('passwordHash');
    });
  });

  describe('update', () => {
    it('returns updated public user', async () => {
      mockRepo.update.mockResolvedValue({ ...mockUser, name: 'Updated' });
      const result = await service.update('1', { name: 'Updated' });
      expect(result.name).toBe('Updated');
      expect(result).not.toHaveProperty('passwordHash');
    });

    it('throws NotFoundException when user does not exist', async () => {
      mockRepo.update.mockResolvedValue(null);
      await expect(service.update('nonexistent', { name: 'X' })).rejects.toThrow(NotFoundException);
    });
  });

  describe('delete', () => {
    it('resolves without error when user exists', async () => {
      mockRepo.findById.mockResolvedValue(mockUser);
      mockRepo.delete.mockResolvedValue();
      await expect(service.delete('1')).resolves.toBeUndefined();
    });

    it('throws NotFoundException when user does not exist', async () => {
      mockRepo.findById.mockResolvedValue(null);
      await expect(service.delete('nonexistent')).rejects.toThrow(NotFoundException);
    });
  });
});
