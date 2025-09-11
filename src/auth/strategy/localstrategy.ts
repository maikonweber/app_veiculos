import { Injectable, Logger, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { Strategy, ExtractJwt } from 'passport-jwt';
import { AuthService } from '../auth.service';
import { jwtConstants } from '../jwtConst';


@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy, 'jwt') {
    private readonly logger = new Logger(JwtStrategy.name);
    constructor(
        private readonly authService: AuthService,
       ) {
        super({
            jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
            secretOrKey: jwtConstants.secret,
        });
    }

    async validate(payload: any): Promise<any> {
        const { id } = payload;
        console.log('Payload ID:', id); // Log the payload to see its structure
        // const account = await this.prismaService.users.findFirstOrThrow({
        //     where: {
        //         id: id
        //     }
        // })
        
        // if (account) {
        //     // Retornar o usuário completo com todas as propriedades necessárias
        //     return {
        //         id: account.id,
        //         username: account.username,
        //         name: account.name,
        //         email: account.email,
        //         permission: account.permission,
        //         isAdmin: account.is_admin,
        //         iat: payload.iat,
        //         exp: payload.exp,
        //         tenant_id: account.tenant_id,
        //         full_user: account
        //     };
        // }
        throw new UnauthorizedException('Invalid user or usecase');
    }
}