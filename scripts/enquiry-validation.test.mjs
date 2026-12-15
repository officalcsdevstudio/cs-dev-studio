import test from 'node:test';
import assert from 'node:assert/strict';
import { validateEnquiry } from '../src/lib/enquiryValidation.js';
const valid = {name:'राकेश कुमार',email:'client@example.com',countryCode:'+91',phone:'9876543210',service:'Flutter App Development',message:'Project details'};
test('valid international-format enquiry',()=>{assert.equal(validateEnquiry(valid).valid,true);assert.equal(validateEnquiry(valid).mobileNumber,'+919876543210')});
test('invalid and missing fields prevent sending',()=>{for(const [key,value] of Object.entries({name:'John123!',email:'john@gmail.con',phone:'1234',countryCode:'+999',service:'',message:'   '})){assert.equal(validateEnquiry({...valid,[key]:value}).valid,false,key)}assert.equal(validateEnquiry({...valid,phone:''}).valid,false)});
test('known typo gets suggestion, custom domain remains accepted',()=>{assert.match(validateEnquiry({...valid,email:'john@gmail.con'}).errors.email,/gmail\.com/);assert.equal(validateEnquiry({...valid,email:'john@company.co.in'}).valid,true)});
test('international numbers use calling code metadata',()=>{assert.equal(validateEnquiry({...valid,countryCode:'+44',phone:'7911123456'}).valid,true);assert.equal(validateEnquiry({...valid,countryCode:'+91',phone:'1234567890'}).valid,false)});
