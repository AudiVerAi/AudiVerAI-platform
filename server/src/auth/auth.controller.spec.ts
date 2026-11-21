import { Test, TestingModule } from '@nestjs/testing';
import { describe, beforeEach, expect, it, vi } from 'vitest';
import { AuthController } from './auth.controller.js';
import { AuthService } from './auth.service.js';

describe('AuthController', () => {
  let controller: AuthController;

  const authService = {
    register: vi.fn(),
    login: vi.fn(),
    refresh: vi.fn(),
    logout: vi.fn(),
    getProfile: vi.fn(),
  };

  beforeEach(async () => {
    vi.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      controllers: [AuthController],
      providers: [
        {
          provide: AuthService,
          useValue: authService,
        },
      ],
    }).compile();

    controller = module.get<AuthController>(AuthController);
  });

  it('should register a user', async () => {
    authService.register.mockResolvedValue({
      message: 'Registration successful',
    });

    const result = await controller.register({
      organizationName: 'Test Organization',
      organizationSlug: 'test-organization',
      name: 'Test Admin',
      email: 'admin@example.com',
      password: 'ValidPassword123',
    });

    expect(result.message).toBe('Registration successful');
    expect(authService.register).toHaveBeenCalledOnce();
  });

  it('should log in a user', async () => {
    authService.login.mockResolvedValue({
      message: 'Login successful',
      accessToken: 'mock-token',
    });

    const result = await controller.login({
      email: 'admin@example.com',
      password: 'ValidPassword123',
    });

    expect(result.accessToken).toBe('mock-token');
    expect(authService.login).toHaveBeenCalledOnce();
  });

  it('should refresh a session', async () => {
    authService.refresh.mockResolvedValue({
      accessToken: 'new-token',
    });

    const result = await controller.refresh({
      refreshToken: 'a'.repeat(96),
    });

    expect(result.accessToken).toBe('new-token');
    expect(authService.refresh).toHaveBeenCalledWith('a'.repeat(96));
  });

  it('should log out a session', async () => {
    authService.logout.mockResolvedValue({
      message: 'Logout successful',
    });

    const result = await controller.logout({
      refreshToken: 'a'.repeat(96),
    });

    expect(result.message).toBe('Logout successful');
    expect(authService.logout).toHaveBeenCalledWith('a'.repeat(96));
  });

  it('should return the authenticated user profile', async () => {
    authService.getProfile.mockResolvedValue({
      id: 'user_test_001',
      name: 'Test Admin',
      email: 'admin@example.com',
      roles: ['Organization Admin'],
    });

    const result = await controller.me({
      user: {
        userId: 'user_test_001',
        organizationId: 'org_test_001',
        email: 'admin@example.com',
      },
    } as never);

    expect(result.name).toBe('Test Admin');
    expect(authService.getProfile).toHaveBeenCalledWith('user_test_001');
  });
});