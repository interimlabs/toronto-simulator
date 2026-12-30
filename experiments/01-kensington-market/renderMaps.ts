import sharp from 'sharp'
for(const id of ['A','B'])await sharp('map'+id+'.svg',{density:360}).resize(1090).png().toFile('map'+id+'.png')
