import subprocess as sp,sys
cmd=['ffmpeg','-loglevel','error','-y','-ss','17.14','-i',sys.argv[1],'-i','../../public/audio/cityDay.ogg','-i','../../public/audio/horn.ogg']
graph="""[0:a]atrim=duration=50.95,asetpts=PTS-STARTPTS,afade=t=in:d=1.45,afade=t=out:st=44.7:d=6.25:curve=hsin,volume=0.72,adelay=1000:all=1[s];
[1:a]asplit=2[a][b];[a]atrim=duration=6,afade=t=in:d=0.18,afade=t=out:st=1.4:d=4.5,volume=0.65[c];
[b]atrim=start=9:duration=15,asetpts=PTS-STARTPTS,afade=t=in:d=5.5,afade=t=out:st=14.93:d=.07,volume=0.52,adelay=45000:all=1[d];
[2:a]asplit=7[e][f][g][a1][a2][a3][a4];[e]atrim=duration=0.57,volume=0.18,adelay=380:all=1[h];
[f]atrim=start=0.64:duration=0.74,asetpts=PTS-STARTPTS,volume=0.09,adelay=1450:all=1[i];
[g]atrim=duration=0.55,lowpass=f=2100,volume=0.128,adelay=56500:all=1[j];
[a1]atrim=start=1.45:duration=1.26,asetpts=PTS-STARTPTS,lowpass=f=1300,volume=0.087,adelay=49300:all=1[k];
[a2]atrim=start=0.65:duration=0.72,asetpts=PTS-STARTPTS,lowpass=f=2500,volume=0.15,adelay=52350:all=1[l];
[a3]atrim=duration=0.57,lowpass=f=1400,volume=0.085,adelay=56040:all=1[m];
[a4]atrim=start=1.45:duration=1.26,asetpts=PTS-STARTPTS,lowpass=f=1200,volume=0.06,adelay=2420:all=1[n];
[s][c][d][h][i][j][k][l][m][n]amix=inputs=10:normalize=0:duration=longest,aresample=48000,apad=whole_dur=60[out]"""
sp.run(cmd+['-filter_complex',graph.replace('d=.07','d=0.07'),'-map','[out]','-t','60','live/crossing.wav'],check=True)
