import {jwtSecret} from '../jwt-secret';
import {ForbiddenException,Injectable,UnauthorizedException} from '@nestjs/common';import {PassportStrategy} from '@nestjs/passport';import {ExtractJwt,Strategy} from 'passport-jwt';import {PrismaService} from '../../prisma/prisma.service';import {Request} from 'express';
interface JwtPayload{sub:string;ver?:number;}
@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy){
 constructor(private readonly prisma:PrismaService){super({jwtFromRequest:ExtractJwt.fromAuthHeaderAsBearerToken(),ignoreExpiration:false,secretOrKey:jwtSecret(),passReqToCallback:true});}
 async validate(request:Request,payload:JwtPayload){
  const user=await this.prisma.user.findUnique({where:{id:payload.sub},select:{id:true,name:true,email:true,role:true,managedSchoolId:true,managedSchool:{select:{activeStatus:true}},phone:true,avatarUrl:true,createdAt:true,updatedAt:true,isActive:true,sessionVersion:true,mustChangePassword:true}});
  if(!user||!user.isActive||(payload.ver??0)!==user.sessionVersion)throw new UnauthorizedException('Your session has ended. Sign in again.');
  if(user.role==='SCHOOL_ADMIN'&&(!user.managedSchoolId||user.managedSchool?.activeStatus!=='ACTIVE'))throw new ForbiddenException('Your school access is unavailable. Contact the platform administrator.');
  const path=request.originalUrl.split('?')[0];const permitted=(request.method==='GET'&&['/api/auth/profile','/api/users/me'].includes(path))||(request.method==='POST'&&path==='/api/users/me/password');
  if(user.mustChangePassword&&!permitted)throw new ForbiddenException('Change your temporary password in Account Settings before using the portal.');return user;
 }
}
