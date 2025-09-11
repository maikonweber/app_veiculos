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
        console.log('Validating JWT payload:', payload);
        const { _id, username } = payload;
        console.log('Payload ID:',
        ); // Log the payload to see its structure
        const account = await this.authService.asyncFindUser(username);
        if (account) {
            return { ...account.toObject(), iat: payload.iat, exp: payload.exp };
        }
        
        if(!account) {
            this.logger.warn(`User not found: ${username}`);
            throw new UnauthorizedException('User not found');
        }

        return {
            id: account.id,
            username: account.username,
            name: account.name,
            
        }
    }
}