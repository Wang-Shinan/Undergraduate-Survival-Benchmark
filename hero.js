const c=document.querySelector('canvas').getContext('2d')
function box(x,y,w,h,color='#292246'){c.fillStyle=color;c.fillRect(x,y,w,h)}
function star(x,y,r){box(x-r,y,r*2+1,1);box(x,y-r,1,r*2+1);box(x-1,y-1,3,3)}
for(let [x,y,r] of [[20,64,4],[54,25,6],[172,25,3],[184,59,5],[39,87,2],[144,8,2],[30,38,1]])star(x,y,r)
const ink='#292246',purple='#8964ef',lime='#ceef81'
function book(x,y,w,color){box(x,y,w,12);box(x+2,y+2,w-4,8,color);box(x+9,y+2,w-11,8,'#fffbef');box(x+14,y+5,w-16,1,'#bbb2d3')}
book(41,105,121,purple);book(50,94,117,lime)
box(81,49,63,44);box(77,53,71,36);box(81,54,63,33,'#b499ff');box(85,51,55,39,'#cdbbff')
box(86,57,53,27);box(91,54,43,33);for(let x of [99,122]){box(x,64,5,9,lime);box(x+1,63,3,1,lime)}
box(108,77,9,2,lime);box(106,75,2,2,lime);box(117,75,2,2,lime)
box(83,36,59,16);box(86,40,53,9,'#6446bd')
for(let n=0;n<16;n++){let w=4+n*3;box(112-w,17+n,2*w,2);box(112-w,48-n,2*w,2)}
for(let n=0;n<13;n++){let w=3+n*3;box(112-w,20+n,2*w,1,purple);box(112-w,44-n,2*w,1,purple)}
box(110,31,48,2);box(155,32,3,24);box(152,52,9,12);box(154,54,5,8,'#ffbd58')
for(let x of [69,139]){box(x,83,17,11);box(x+3,85,11,7,'#c2a5ff')}
