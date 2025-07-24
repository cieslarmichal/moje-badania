import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';

import { UnauthorizedAccessError } from '../../../../common/errors/unathorizedAccessError.ts';
import type { LoggerService } from '../../../../common/logger/loggerService.ts';
import type { Config } from '../../../../core/config.ts';
import type { UserRepository } from '../../domain/repositories/userRepository.ts';

interface LoginData {
  readonly email: string;
  readonly password: string;
}

interface LoginResult {
  readonly accessToken: string;
  readonly refreshToken: string;
}

export class LoginUserAction {
  private readonly config: Config;
  private readonly userRepository: UserRepository;
  private readonly loggerService: LoggerService;

  public constructor(userRepository: UserRepository, config: Config, loggerService: LoggerService) {
    this.userRepository = userRepository;
    this.config = config;
    this.loggerService = loggerService;
  }

  public async execute(loginData: LoginData): Promise<LoginResult> {
    this.loggerService.debug({
      message: 'Starting user login',
      email: loginData.email,
    });

    const user = await this.userRepository.findByEmail(loginData.email);

    if (!user) {
      throw new UnauthorizedAccessError({
        reason: 'Invalid credentials',
        email: loginData.email,
      });
    }

    if (user.isDeleted) {
      throw new UnauthorizedAccessError({
        reason: 'Account has been deleted',
        email: loginData.email,
      });
    }

    const isPasswordValid = await bcrypt.compare(loginData.password, user.password);

    if (!isPasswordValid) {
      throw new UnauthorizedAccessError({
        reason: 'Invalid credentials',
        email: loginData.email,
      });
    }

    const payload = { userId: user.id, email: user.email };

    const accessToken = jwt.sign(payload, this.config.token.access.secret, {
      expiresIn: this.config.token.access.expiresIn,
    });

    const refreshToken = jwt.sign(payload, this.config.token.refresh.secret, {
      expiresIn: this.config.token.refresh.expiresIn,
    });

    this.loggerService.info({
      message: 'User logged in successfully',
      userId: user.id,
      email: user.email,
    });

    return { accessToken, refreshToken };
  }
}
