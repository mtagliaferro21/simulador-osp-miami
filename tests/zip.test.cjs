const {test}=require('node:test');const assert=require('node:assert/strict');const {zip,crc32}=require('../album-zip.js');
test('export ZIP has correct CRC, headers, offsets and UTF8 content',async()=>{
 assert.equal(crc32(new TextEncoder().encode('123456789')),0xcbf43926);
 const data=new Uint8Array(await zip([{name:'Album.html',data:'<h1>Álbum</h1>'},{name:'Photos/Photo_01.jpg',data:new Uint8Array([0xff,0xd8,0xff])}]).arrayBuffer());
 const v=new DataView(data.buffer);assert.equal(v.getUint32(0,true),0x04034b50);
 const end=data.length-22;assert.equal(v.getUint32(end,true),0x06054b50);assert.equal(v.getUint16(end+10,true),2);
 const central=v.getUint32(end+16,true);assert.equal(v.getUint32(central,true),0x02014b50);assert.equal(v.getUint32(central+42,true),0);
 const len=v.getUint16(26,true),n=v.getUint32(22,true);assert.equal(new TextDecoder().decode(data.slice(30+len,30+len+n)),'<h1>Álbum</h1>');
});
