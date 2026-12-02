import {BadRequestException,ConflictException,GoneException,Injectable,NotFoundException,PayloadTooLargeException} from '@nestjs/common';
import {GradeLevel,Gender,Prisma} from '@prisma/client';
import {isEmail} from 'class-validator';
import {randomBytes,randomUUID} from 'crypto';
import * as bcrypt from 'bcrypt';
import * as ExcelJS from 'exceljs';
import {parse} from 'csv-parse/sync';
import {PrismaService} from '../prisma/prisma.service';
import {CreateStudentDto,PreviewStudentImportDto} from './dto/create-student.dto';

type Db=PrismaService|Prisma.TransactionClient;
const FIELDS=['name','admissionNumber','username','grade','email','gender','guardianName','guardianEmail','guardianPhone'] as const;
type Field=typeof FIELDS[number];
export interface StudentRow {name:string;admissionNumber:string;username:string;grade:string;email:string;gender:string;guardianName:string;guardianEmail:string;guardianPhone:string;}
export interface ReviewRow {rowNumber:number;data:StudentRow;errors:string[];warnings:string[];}
interface Context {schoolId:string;primaryTutorId?:string;}
export interface Credential {studentId:string;name:string;admissionNumber:string;username:string;email:string;password:string;}
export interface ImportResult {count:number;schoolName:string;credentials:Credential[];}
interface Upload {owner:string;expiresAt:number;headers:string[];rows:{rowNumber:number;values:string[];formulas:number[];numeric:number[]}[];}
interface Preview {owner:string;expiresAt:number;context:Context;schoolName:string;rows:ReviewRow[];processing:boolean;result?:ImportResult;}
const TTL=20*60*1000,MAX_ROWS=1000;
const aliases:Record<Field,string[]>={
 name:['name','studentname','fullname','studentfullname','learnername'],
 admissionNumber:['admissionnumber','admissionno','admission','admno','admnumber','studentnumber','studentid','registrationnumber'],
 username:['username','login','loginusername'],grade:['grade','gradelevel','classgrade','class','form'],
 email:['email','studentemail','emailaddress'],gender:['gender','sex'],
 guardianName:['guardianname','parentname','parentguardianname','guardian','parent'],
 guardianEmail:['guardianemail','parentemail','parentguardianemail'],
 guardianPhone:['guardianphone','parentphone','guardianphonenumber','parentphonenumber','parentcontact','guardiancontact','parentguardianphone','phone'],
};
@Injectable()
export class StudentProvisioningService {
 private uploads=new Map<string,Upload>();
 private previews=new Map<string,Preview>();
 constructor(private readonly prisma:PrismaService) {
   const timer=setInterval(()=>this.prune(),60000);timer.unref();
 }
 private prune(){const now=Date.now();for(const [id,d] of this.uploads)if(d.expiresAt<now)this.uploads.delete(id);for(const [id,d] of this.previews)if(d.expiresAt<now&&!d.processing)this.previews.delete(id);}
 private owned<T extends {owner:string;expiresAt:number}>(map:Map<string,T>,id:string,owner:string):T{
  const draft=map.get(id);if(!draft||draft.owner!==owner)throw new NotFoundException('Upload or preview not found. Please upload the file again.');
  if(draft.expiresAt<Date.now()){map.delete(id);throw new GoneException('This preview has expired. Upload the file again.');}return draft;
 }
 private capacity(owner:string){this.prune();if(this.uploads.size+this.previews.size>=30)throw new BadRequestException('Too many pending uploads. Try again after earlier previews expire.');
  const mine=[...this.uploads.entries()].filter(([,d])=>d.owner===owner);if(mine.length>=3)this.uploads.delete(mine[0][0]);
 }
 private checkZip(buffer:Buffer){
  let eocd=-1;for(let i=buffer.length-22;i>=Math.max(0,buffer.length-65557);i--)if(buffer.readUInt32LE(i)===0x06054b50){eocd=i;break;}
  if(eocd<0)throw new BadRequestException('Invalid Excel file. Save it as .xlsx and try again.');
  const count=buffer.readUInt16LE(eocd+10);let cursor=buffer.readUInt32LE(eocd+16),expanded=0;
  if(count>500||count===65535)throw new PayloadTooLargeException('This workbook is too complex. Upload a simple student list.');
  for(let i=0;i<count;i++){
   if(cursor+46>buffer.length||buffer.readUInt32LE(cursor)!==0x02014b50)throw new BadRequestException('Invalid Excel archive.');
   const size=buffer.readUInt32LE(cursor+24);expanded+=size;
   if(size===0xffffffff||expanded>32*1024*1024)throw new PayloadTooLargeException('Expanded workbook exceeds 32 MB. Upload a smaller student list.');
   cursor+=46+buffer.readUInt16LE(cursor+28)+buffer.readUInt16LE(cursor+30)+buffer.readUInt16LE(cursor+32);
  }
 }
 async scan(owner:string,file:Express.Multer.File|undefined,sheetName?:string,headerRowInput?:string){
  this.capacity(owner);
  if(!file?.buffer?.length)throw new BadRequestException('Choose a CSV or .xlsx file.');
  if(file.size>5*1024*1024)throw new PayloadTooLargeException('Upload a file smaller than 5 MB.');
  const headerRow=Number(headerRowInput||1);if(!Number.isInteger(headerRow)||headerRow<1||headerRow>25)throw new BadRequestException('Header row must be between 1 and 25.');
  const ext=file.originalname.toLowerCase().split('.').pop();
  const rows:Upload['rows']=[];let headers:string[]=[],sheetNames:string[]=[],selectedSheet='CSV';
  try {
   if(ext==='csv'){
    const text=file.buffer.toString('utf8');if(text.includes('\u0000'))throw new BadRequestException('Save CSV files using UTF-8 encoding.');
    const firstLine=text.split(/\r?\n/)[headerRow-1]||'';
    const delimiter=firstLine.split(';').length>firstLine.split(',').length?';':',';
    const records:string[][]=parse(text,{bom:true,skip_empty_lines:false,relax_column_count:true,delimiter,max_record_size:80000});
    headers=(records[headerRow-1]||[]).map(v=>String(v).trim());
    for(let i=headerRow;i<records.length;i++){
     const values=records[i].map(v=>String(v).trim());if(values.every(v=>!v))continue;
     if(rows.length>=MAX_ROWS)throw new PayloadTooLargeException('Upload at most 1,000 students at a time.');
     if(values.length>40||values.some(v=>v.length>2000))throw new BadRequestException('The file contains too many columns or an overly long cell.');
     rows.push({rowNumber:i+1,values,formulas:[],numeric:[]});
    }
   } else if(ext==='xlsx'){
    this.checkZip(file.buffer);const workbook=new ExcelJS.Workbook();await workbook.xlsx.load(file.buffer as any);
    sheetNames=workbook.worksheets.map(s=>s.name);const candidates=workbook.worksheets.filter(s=>s.rowCount>headerRow&&s.columnCount>=2);const sheet=sheetName?workbook.getWorksheet(sheetName):(candidates.find(s=>Array.from({length:s.columnCount},(_,i)=>s.getRow(headerRow).getCell(i+1).text.toLowerCase().replace(/[^a-z0-9]/g,'')).some(h=>aliases.name.includes(h)))||candidates[0]||workbook.worksheets[0]);
    if(!sheet)throw new BadRequestException('Worksheet not found.');selectedSheet=sheet.name;
    if(sheet.columnCount>40||sheet.rowCount>10000)throw new PayloadTooLargeException('Use a worksheet with at most 40 columns and 1,000 student rows.');
    headers=Array.from({length:sheet.columnCount},(_,i)=>sheet.getRow(headerRow).getCell(i+1).text.trim());
    sheet.eachRow((row,n)=>{
     if(n<=headerRow)return;const values:string[]=[],formulas:number[]=[],numeric:number[]=[];
     for(let c=1;c<=sheet.columnCount;c++){
      const cell=row.getCell(c);let text=cell.text.trim();
      if(cell.type===ExcelJS.ValueType.Formula){formulas.push(c-1);text='[Formula - replace with a value]';}
      if(cell.type===ExcelJS.ValueType.Number){numeric.push(c-1);if(/^0+$/.test(cell.numFmt)&&Number.isInteger(cell.value))text=String(cell.value).padStart(cell.numFmt.length,'0');}
      if(text.length>2000)throw new BadRequestException('A cell is too long.');values.push(text);
     }
     if(values.every(v=>!v))return;if(rows.length>=MAX_ROWS)throw new PayloadTooLargeException('Upload at most 1,000 students at a time.');
     rows.push({rowNumber:n,values,formulas,numeric});
    });
   } else throw new BadRequestException('Supported files are .xlsx and .csv. Save older .xls files as .xlsx first.');
  }catch(err){if(err instanceof BadRequestException||err instanceof PayloadTooLargeException)throw err;throw new BadRequestException('Cannot read this file. Check the format and save it as UTF-8 CSV or .xlsx.');}
  if(!headers.length||headers.every(v=>!v)||headers.length>40)throw new BadRequestException('Choose the row containing column headings (at most 40 columns).');
  if(!rows.length)throw new BadRequestException('No student rows were found below the headings.');
  const mapping:Partial<Record<Field,number>>={};
  for(const field of FIELDS){const matches=headers.flatMap((h,i)=>aliases[field].includes(h.toLowerCase().replace(/[^a-z0-9]/g,''))?[i]:[]);if(matches.length===1)mapping[field]=matches[0];}
  const uploadId=randomUUID();this.uploads.set(uploadId,{owner,expiresAt:Date.now()+TTL,headers,rows});
  return {uploadId,headers,mapping,totalRows:rows.length,sheetNames,sheetName:selectedSheet,expiresAt:new Date(Date.now()+TTL).toISOString()};
 }
 private async context(db:Db,context:Context){
  const school=await db.school.findUnique({where:{id:context.schoolId}});
  if(!school)throw new NotFoundException('School not found.');if(school.activeStatus!=='ACTIVE')throw new BadRequestException('Choose an active school.');
  let assignment:null|{grades:GradeLevel[]}=null;
  if(context.primaryTutorId){assignment=await db.tutorSchoolAssignment.findFirst({where:{schoolId:school.id,tutorId:context.primaryTutorId,status:'ACTIVE',tutor:{status:'ACTIVE',user:{isActive:true}}},select:{grades:true}});if(!assignment)throw new BadRequestException('Choose an active tutor assigned to this school.');}
  return {school,assignment};
 }
 private normalize(raw:Partial<StudentRow>,schoolCode:string,schoolId:string):StudentRow{
  const value=(field:Field)=>String(raw[field]??'').trim();const admissionNumber=value('admissionNumber').toUpperCase();
  const slug=(v:string)=>v.toLowerCase().replace(/[^a-z0-9._-]+/g,'-').replace(/^-+|-+$/g,'');
  const genderText=value('gender').toUpperCase();const gender=({M:'MALE',F:'FEMALE',MALE:'MALE',FEMALE:'FEMALE',OTHER:'OTHER'} as Record<string,string>)[genderText]||genderText;
  const gradeText=value('grade');const match=gradeText.match(/^(?:GRADE[ _-]*)?(\d{1,2})$/i);const grade=match?'GRADE_'+Number(match[1]):gradeText.toUpperCase();
  return {name:value('name'),admissionNumber,username:value('username').toLowerCase()||((slug(schoolCode)||schoolId.slice(0,8))+'-'+slug(admissionNumber)),grade,email:value('email').toLowerCase(),gender,guardianName:value('guardianName'),guardianEmail:value('guardianEmail').toLowerCase(),guardianPhone:value('guardianPhone')};
 }
 private async validate(db:Db,context:Context,rows:ReviewRow[]){
  const {school,assignment}=await this.context(db,context);
  const counts=(values:string[])=>{const map=new Map<string,number>();for(const value of values)if(value)map.set(value,(map.get(value)||0)+1);return map;};
  const admissionCounts=counts(rows.map(r=>r.data.admissionNumber)),usernameCounts=counts(rows.map(r=>r.data.username)),emailCounts=counts(rows.map(r=>r.data.email));
  const existingStudents=await db.student.findMany({where:{OR:[{schoolId:school.id,admissionNumber:{in:[...admissionCounts.keys()]}},{username:{in:[...usernameCounts.keys()]}}]},select:{username:true,admissionNumber:true,schoolId:true}});
  const emails=[...emailCounts.keys()];const existingEmails=emails.length?await db.user.findMany({where:{email:{in:emails,mode:'insensitive'}},select:{email:true}}):[];
  const usedEmails=new Set(existingEmails.map(u=>u.email?.toLowerCase()));const usedUsernames=new Set(existingStudents.map(s=>s.username));const usedAdmissions=new Set(existingStudents.filter(s=>s.schoolId===school.id).map(s=>s.admissionNumber));
  for(const row of rows){const d=row.data,e=row.errors,w=row.warnings;
   if(!d.name||d.name.length>120)e.push('Student name is required (maximum 120 characters).');
   if(!d.admissionNumber||d.admissionNumber.length>50)e.push('Admission number is required (maximum 50 characters).');
   if(!/^[a-z0-9][a-z0-9._-]{2,79}$/.test(d.username))e.push('Username must contain 3–80 letters, numbers, dots, underscores or hyphens.');
   if(!school.gradesOffered.includes(d.grade as GradeLevel))e.push('Grade must be one offered by the selected school.');
   if(assignment&&!assignment.grades.includes(d.grade as GradeLevel))e.push('The selected tutor is not assigned to this grade.');
   if(d.gender&&!Object.values(Gender).includes(d.gender as Gender))e.push('Gender must be Male, Female or Other, or left blank.');
   if(d.email&&!isEmail(d.email))e.push('Student email is invalid.');
   if(d.guardianEmail&&!isEmail(d.guardianEmail))e.push('Guardian email is invalid.');
   if(d.guardianName.length>120||d.guardianPhone.length>40)e.push('Guardian name or phone is too long.');
   if(!d.guardianName||!d.guardianPhone)w.push('Guardian name or phone is missing.');
   if(admissionCounts.get(d.admissionNumber)!>1)e.push('Admission number is repeated in this list.');
   if(usernameCounts.get(d.username)!>1)e.push('Username is repeated in this list.');
   if(d.email&&emailCounts.get(d.email)!>1)e.push('Student email is repeated in this list.');
   if(usedAdmissions.has(d.admissionNumber))e.push('This admission number is already enrolled at this school.');
   if(usedUsernames.has(d.username))e.push('This username already exists.');
   if(d.email&&usedEmails.has(d.email))e.push('This email already belongs to an account.');
   row.errors=[...new Set(e)];row.warnings=[...new Set(w)];
  }
  return school;
 }
 async preview(owner:string,dto:PreviewStudentImportDto){
  this.prune();const upload=this.owned(this.uploads,dto.uploadId,owner);const {school}=await this.context(this.prisma,dto);
  const mapping=dto.mapping;const indices:number[]=[];
  for(const [field,index]of Object.entries(mapping)){
   if(!FIELDS.includes(field as Field)||!Number.isInteger(index)||index<0||index>=upload.headers.length)throw new BadRequestException('Invalid column mapping.');indices.push(index);
  }
  if(new Set(indices).size!==indices.length)throw new BadRequestException('Each column can be mapped to only one student field.');
  if(mapping.name===undefined||mapping.admissionNumber===undefined)throw new BadRequestException('Match the student name and admission number columns.');
  if(mapping.grade===undefined&&!dto.defaultGrade)throw new BadRequestException('Match the grade column or choose a default grade.');
  const rows:ReviewRow[]=upload.rows.map(row=>{
   const raw:Partial<StudentRow>={};for(const field of FIELDS)if(mapping[field]!==undefined)raw[field]=row.values[mapping[field]]||'';
   if(!raw.grade)raw.grade=dto.defaultGrade||'';
   const errors:string[]=[],warnings:string[]=[];
   if(row.formulas.some(c=>indices.includes(c)))errors.push('Replace formulas in mapped cells with their actual values.');
   if(mapping.guardianPhone!==undefined&&row.numeric.includes(mapping.guardianPhone))warnings.push('Phone was stored as a number in Excel. Check that leading zeros are correct.');
   return {rowNumber:row.rowNumber,data:this.normalize(raw,school.code,school.id),errors,warnings};
  });
  await this.validate(this.prisma,dto,rows);
  for(const [id,draft]of this.previews)if(draft.owner===owner&&!draft.processing&&!draft.result)this.previews.delete(id);
  const previewId=randomUUID(),expiresAt=Date.now()+TTL;this.previews.set(previewId,{owner,expiresAt,context:{schoolId:dto.schoolId,primaryTutorId:dto.primaryTutorId},schoolName:school.name,rows,processing:false});
  return {previewId,schoolName:school.name,totalRows:rows.length,validRows:rows.filter(r=>!r.errors.length).length,invalidRows:rows.filter(r=>r.errors.length).length,warningRows:rows.filter(r=>r.warnings.length).length,rows,expiresAt:new Date(expiresAt).toISOString()};
 }
 private async passwords(count:number,provided?:string){
  if(provided&&Buffer.byteLength(provided,'utf8')>72)throw new BadRequestException('Password must be at most 72 bytes.');
  const passwords=Array.from({length:count},()=>provided||randomBytes(12).toString('base64url'));const hashes:string[]=new Array(count);let next=0;
  await Promise.all(Array.from({length:Math.min(4,count)},async()=>{while(next<count){const i=next++;hashes[i]=await bcrypt.hash(passwords[i],10);}}));return {passwords,hashes};
 }
 private async save(context:Context,rows:ReviewRow[],providedPassword?:string):Promise<ImportResult>{
  const current=rows.map(r=>({...r,data:{...r.data},errors:[],warnings:[]}));await this.validate(this.prisma,context,current);
  if(current.some(r=>r.errors.length))throw new ConflictException('Student details conflict with existing records or school settings. Generate a fresh preview and review the errors.');
  const {passwords,hashes}=await this.passwords(rows.length,providedPassword);
  try{return await this.prisma.$transaction(async tx=>{
   const check=rows.map(r=>({...r,data:{...r.data},errors:[],warnings:[]}));const school=await this.validate(tx,context,check);
   if(check.some(r=>r.errors.length))throw new ConflictException('School settings or students changed after the preview. Generate a fresh preview.');
   const credentials:Credential[]=[];
   for(let i=0;i<rows.length;i++){
    const d=rows[i].data;const student=await tx.student.create({data:{name:d.name,admissionNumber:d.admissionNumber,username:d.username,school:{connect:{id:context.schoolId}},grade:d.grade as GradeLevel,gender:(d.gender||null) as Gender|null,guardianName:d.guardianName,guardianEmail:d.guardianEmail,guardianPhone:d.guardianPhone,primaryTutor:context.primaryTutorId?{connect:{id:context.primaryTutorId}}:undefined,performanceRating:'NO_QUIZ_YET',user:{create:{name:d.name,email:d.email||null,password:hashes[i],role:'STUDENT'}}}});
    credentials.push({studentId:student.id,name:d.name,admissionNumber:d.admissionNumber,username:d.username,email:d.email,password:passwords[i]});
   }
   return {count:credentials.length,schoolName:school.name,credentials};
  },{timeout:120000,maxWait:10000,isolationLevel:Prisma.TransactionIsolationLevel.Serializable});}
  catch(error){const code=(error as {code?:string}).code;if(code==='P2002'||code==='P2034')throw new ConflictException('Student records changed while saving. Nothing from this request was added. Review a fresh preview.');throw error;}
 }
 async confirm(owner:string,id:string,schoolId?:string){
  const draft=this.owned(this.previews,id,owner);if(schoolId&&draft.context.schoolId!==schoolId)throw new NotFoundException('Preview not found for this school.');if(draft.result)return draft.result;
  if(draft.processing)throw new ConflictException('This import is already being saved. Wait for it to finish.');
  if(draft.rows.some(r=>r.errors.length))throw new BadRequestException('Fix every row with an error before confirming. No students were added.');
  draft.processing=true;
  try{const result=await this.save(draft.context,draft.rows);draft.result=result;return result;}finally{draft.processing=false;}
 }
 async create(dto:CreateStudentDto){
  const {school}=await this.context(this.prisma,dto);
  const row:ReviewRow={rowNumber:1,data:this.normalize(dto,school.code,school.id),errors:[],warnings:[]};await this.validate(this.prisma,dto,[row]);
  if(row.errors.length)throw new BadRequestException(row.errors.join(' '));return this.save(dto,[row],dto.password);
 }
 async resetCredentials(id:string){
  const student=await this.prisma.student.findUnique({where:{id},include:{user:{select:{id:true}}}});if(!student?.user)throw new NotFoundException('Student login not found.');
  const {passwords,hashes}=await this.passwords(1);await this.prisma.user.update({where:{id:student.user.id},data:{password:hashes[0],sessionVersion:{increment:1},mustChangePassword:true}});
  return {username:student.username,password:passwords[0]};
 }
}
