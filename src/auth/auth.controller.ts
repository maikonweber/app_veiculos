import {
  Controller,
  Post,
  Body,
  Res,
} from '@nestjs/common';
import { AuthService } from './auth.service';
import {
  ApiProperty,

  ApiTags,
} from '@nestjs/swagger';

class LoginDTO {
  @ApiProperty()
  username: string;
  @ApiProperty()
  password: string;
}

class EmailDTO {
  @ApiProperty()
  email: string;
}

class UpdatePasswordDTO {
  @ApiProperty()
  password: string;
}

@ApiTags('Authorization')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('/login')
  async LoginIn(@Body() loginDto: LoginDTO, @Res() response: any) {
    // Use @Res() response
    const token = await this.authService.loginInJob(
      loginDto.username,
      loginDto.password
    );
    return response.status(200).send({ token: token });
  }
}
