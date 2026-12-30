import subprocess as sp,sys
cmd=['ffmpeg','-loglevel','error','-y','-ss','17.14','-i',sys.argv[1],'-i','../../public/audio/cityDay.ogg','-i','../../public/audio/horn.ogg']
graph="""[0:a]atrim=duration=52.15,asetpts=PTS-STARTPTS,afade=t=in:d=1.45,afade=t=out:st=49:d=3.15,volume=0.72,adelay=1000:all=1[s];
[1:a]asplit=2[a][b];[a]atrim=duration=6,afade=t=in:d=0.18,afade=t=out:st=1.4:d=4.5,volume=0.65[c];
[b]atrim=start=10:duration=10,asetpts=PTS-STARTPTS,afade=t=in:d=4,afade=t=out:st=9.93:d=.07,volume=0.35,adelay=50000:all=1[d];
[2:a]asplit=3[e][f][g];[e]atrim=duration=0.57,volume=0.18,adelay=380:all=1[h];
[f]atrim=start=0.64:duration=0.74,asetpts=PTS-STARTPTS,volume=0.09,adelay=1450:all=1[i];
[g]atrim=duration=0.55,lowpass=f=2100,volume=0.074,adelay=56500:all=1[j];
[s][c][d][h][i][j]amix=inputs=6:normalize=0:duration=longest,aresample=48000,apad=whole_dur=60[out]"""
sp.run(cmd+['-filter_complex',graph.replace('d=.07','d=0.07'),'-map','[out]','-t','60','live/loop.wav'],check=True)
