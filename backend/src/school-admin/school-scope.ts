import {ForbiddenException} from '@nestjs/common';
export function schoolIdFor(user:{managedSchoolId?:string|null}):string {
 if(!user.managedSchoolId)throw new ForbiddenException('No school is assigned to this account.');
 return user.managedSchoolId;
}
