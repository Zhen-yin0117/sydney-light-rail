import numpy as np,json,wave,onnxruntime as ort
import scipy.signal as sig,subprocess
vocab=json.load(open("tts/koko.json"))["vocab"]
opts=ort.SessionOptions();opts.intra_op_num_threads=3
sess=ort.InferenceSession('tts/model_quantized.onnx',sess_options=opts,providers=['CPUExecutionProvider'])
voice=np.fromfile('tts/bf_emma.bin',dtype='float32').reshape(-1,256)
for i,n in enumerate(['sˈɛntɹəl ɡɹˈænd kˈɒnkɔːs','kˈæpɪtəl skwˈɛə','pˈædiz mˈɑːkɪts','ˌɛksɪbˈɪʃən sˈɛntə','kənvˈɛnʃən','pˈɜːmɒnt bˈA','ðə stˈɑː','ʤˈɒn stɹˈiːt skwˈɛə','bˈæŋk stɹˈiːt','wˈɛntwɜːθ pˈɑːk','ɡlˈiːb','ʤˈuːbɪliː pˈɑːk','ɹOzˈɛl bˈA','lˈɪlifˌiːld','lˈAkhɑːt nˈɔːθ','hˈɔːθɔːn','mˈæɹiən','tˈævənəz hˈɪl','lˈuːɪʃəm wˈɛst','wˌɒɹətˈɑː mˈɪlz','ˈɑːlɪŋtən','dˈʌlɪʧ ɡɹˈOv','dˈʌlɪʧ hˈɪl'],19):
 p=('ðɪs ɪz ' if i==19 else 'nˈɛkst stˈAʃən, ')+n+'.'
 ids=[0]+[vocab[k] for k in p]+[0]
 style=voice[[len(ids)-2]]
 y=sess.run(None,dict(input_ids=np.asarray([ids],dtype=np.int64),style=style,speed=np.array([.94],np.float32)))[0][0]
 y=sig.sosfilt(sig.butter(2,[170,6700],fs=24000,btype="bandpass",output="sos"),y)
 idx=np.where(abs(y)>.004)[0]
 y=y[max(0,idx[0]-1800):idx[-1]+5400]
 y=np.tanh(y*.115/np.std(y))
 print(i,p,len(y)/24000,flush=True)
 with wave.open('audio/%d.wav'%i,'wb')as w:
  w.setparams((1,2,24000,0,'NONE','not compressed'));w.writeframes((y*32300).astype('int16').tobytes())