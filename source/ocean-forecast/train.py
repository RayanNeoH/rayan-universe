from model import train,np
train(np.load('data/train.npy'),np.load('data/val.npy'),5000,'fno')