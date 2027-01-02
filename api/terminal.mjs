import art from './terminal-art.json' with {type:'json'};
import {scrypt,createDecipheriv} from 'node:crypto';
import {promisify} from 'node:util';
const derive=promisify(scrypt);
const attempts=new Map();

export default async function terminal(req,res) {
  res.setHeader('Cache-Control','no-store');
  const reject=()=>{res.statusCode=404;res.end()};
  if(req.method!=='POST'||req.headers['content-type']!=='application/json')return reject();
  const ip=req.headers['x-vercel-forwarded-for']||req.socket.remoteAddress;
  const now=Date.now();
  for(const [k,v] of attempts)if(v.until<now)attempts.delete(k);
  const bucket=attempts.get(ip)||{until:now+60000,count:0};
  attempts.set(ip,bucket);
  if(++bucket.count>12)return reject();
  try{
    let data=req.body;
    if(!data){
      let raw='';
      for await(const chunk of req){ raw+=chunk;if(raw.length>128)return reject() }
      data=JSON.parse(raw);
    }
    if(typeof data.digest!=='string'||!/^[0-9a-f]{64}$/.test(data.digest))return reject();
    // The authenticated wallpaper doubles as the check. No unlock key in the bundle.
    const key=await derive(data.digest,art.salt,32);
    const decipher=createDecipheriv('aes-256-gcm',key,Buffer.from(art.iv,'base64'));
    decipher.setAuthTag(Buffer.from(art.tag,'base64'));
    const photo=Buffer.concat([decipher.update(Buffer.from(art.body,'base64')),decipher.final()]);
    res.setHeader('Content-Type','image/png');
    res.end(photo);
  }catch{return reject()}
}
