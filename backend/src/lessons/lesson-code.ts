import {createCipheriv,createDecipheriv,createHash,randomBytes,randomInt,timingSafeEqual} from 'crypto';
import {ServiceUnavailableException} from '@nestjs/common';
function key(){const secret=process.env.LESSON_CODE_SECRET||process.env.JWT_SECRET;if(!secret)throw new ServiceUnavailableException('Lesson access is not configured.');return createHash('sha256').update(secret).digest();}
export function newLessonCode(){const alphabet='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';return Array.from({length:8},()=>alphabet[randomInt(alphabet.length)]).join('');}
export function sealLessonCode(code:string,id:string){const iv=randomBytes(12),cipher=createCipheriv('aes-256-gcm',key(),iv);cipher.setAAD(Buffer.from(id));const encrypted=Buffer.concat([cipher.update(code,'utf8'),cipher.final()]);return [iv,cipher.getAuthTag(),encrypted].map(v=>v.toString('base64url')).join('.');}
export function openLessonCode(value:string,id:string){const [iv,tag,payload]=value.split('.').map(v=>Buffer.from(v,'base64url'));const cipher=createDecipheriv('aes-256-gcm',key(),iv);cipher.setAAD(Buffer.from(id));cipher.setAuthTag(tag);return Buffer.concat([cipher.update(payload),cipher.final()]).toString('utf8');}
export function codeMatches(code:string,value:string,id:string){const expected=Buffer.from(openLessonCode(value,id)),actual=Buffer.from(code);return expected.length===actual.length&&timingSafeEqual(expected,actual);}
export function safeLesson<T extends {accessCodeCipher?:string|null}>(lesson:T){const {accessCodeCipher,...safe}=lesson;return safe;}
