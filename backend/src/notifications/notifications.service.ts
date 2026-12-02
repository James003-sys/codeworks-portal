import {Injectable,NotFoundException,BadRequestException} from '@nestjs/common';
import {PrismaService} from '../prisma/prisma.service';
import {Role,Prisma} from '@prisma/client';
import {CreateNotificationDto} from './dto/create-notification.dto';
@Injectable()
export class NotificationsService {
 constructor(private prisma:PrismaService){}
 private scope(userId:string,role:Role):Prisma.NotificationWhereInput{return {OR:[{targetUserId:userId},{targetUserId:null,targetRole:role},{targetRole:null,targetUserId:null}]};}
 async create(dto:CreateNotificationDto){if(dto.actionUrl&&(!dto.actionUrl.startsWith('/')||dto.actionUrl.startsWith('//')||dto.actionUrl.includes('\\')))throw new BadRequestException('Use a portal-relative notification link.');return this.prisma.notification.create({data:dto});}
 async findByUser(userId:string,role:Role){const rows=await this.prisma.notification.findMany({where:this.scope(userId,role),include:{receipts:{where:{userId},select:{id:true}}},orderBy:{createdAt:'desc'},take:200});return rows.map(({receipts,...row})=>({...row,read:receipts.length>0||(row.targetUserId===userId&&row.read)}));}
 async markAsRead(id:string,userId:string,role:Role){
  return this.prisma.$transaction(async tx=>{const row=await tx.notification.findFirst({where:{AND:[{id},this.scope(userId,role)]}});if(!row)throw new NotFoundException('Notification not found.');await tx.notificationRead.upsert({where:{notificationId_userId:{notificationId:id,userId}},create:{notificationId:id,userId},update:{}});return {id,read:true};});
 }
 async markAllAsRead(userId:string,role:Role){const rows=await this.prisma.notification.findMany({where:this.scope(userId,role),select:{id:true}});await this.prisma.notificationRead.createMany({data:rows.map(n=>({notificationId:n.id,userId})),skipDuplicates:true});return {read:true};}
}
