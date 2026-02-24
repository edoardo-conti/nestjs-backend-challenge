import { UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Test } from '@nestjs/testing';
import { of } from 'rxjs';
import { AuthService } from './auth.service';

const mockJwt: jest.Mocked<Pick<JwtService, 'sign' | 'verify'>> = {
  sign: jest.fn().mockReturnValue('signed.jwt.token'),
  verify: jest.fn(),
};

const mockUserClient = { send: jest.fn() };

describe('AuthService', () => {
  let service: AuthService;

  beforeEach(async () => {
    const module = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: JwtService, useValue: mockJwt },
        { provide: 'USER_SERVICE', useValue: mockUserClient },
      ],
    }).compile();

    service = module.get(AuthService);
    jest.clearAllMocks();
  });

  describe('register', () => {
    it('hashes password before forwarding to user-service', async () => {
      mockUserClient.send.mockReturnValue(
        of({ id: '1', email: 'a@b.com', name: 'A' }),
      );

      await service.register({ email: 'a@b.com', name: 'A', password: 'plaintext' });

      const [, payload] = mockUserClient.send.mock.calls[0];
      expect(payload).not.toHaveProperty('password');
      expect(payload.passwordHash).not.toBe('plaintext');
    });
  });

  describe('login', () => {
    it('returns accessToken when credentials are valid', async () => {
      const bcrypt = require('bcryptjs');
      const hash = bcrypt.hashSync('secret123', 1);
      mockUserClient.send.mockReturnValue(
        of({ id: '1', email: 'a@b.com', passwordHash: hash }),
      );

      const result = await service.login({ email: 'a@b.com', password: 'secret123' });
      expect(result.accessToken).toBe('signed.jwt.token');
    });

    it('throws UnauthorizedException on wrong password', async () => {
      const bcrypt = require('bcryptjs');
      const hash = bcrypt.hashSync('correct', 1);
      mockUserClient.send.mockReturnValue(
        of({ id: '1', email: 'a@b.com', passwordHash: hash }),
      );

      await expect(
        service.login({ email: 'a@b.com', password: 'wrong' }),
      ).rejects.toThrow(UnauthorizedException);
    });
  });

  describe('validate', () => {
    it('returns decoded payload for a valid token', () => {
      mockJwt.verify.mockReturnValue({ sub: '1', email: 'a@b.com' } as any);
      const result = service.validate('valid.token');
      expect(result.sub).toBe('1');
    });

    it('throws UnauthorizedException for an invalid token', () => {
      mockJwt.verify.mockImplementation(() => {
        throw new Error('invalid');
      });
      expect(() => service.validate('bad')).toThrow(UnauthorizedException);
    });
  });
});
