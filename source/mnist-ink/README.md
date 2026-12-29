# 墨迹 · v2
Python 3.9、NumPy 1.21.5、MKL/OMP 各 2 线程。把 [Keras 官方 MNIST](https://storage.googleapis.com/tensorflow/tf-keras-datasets/mnist.npz) 保存为本目录 mnist.npz。train.py 内置 SHA256 校验。运行 python train.py 后执行 node check.js。将 release/index.html.txt 复制为 release/index.html 后打开。脚本相对输出路径已整理。
 
种子 41627，训练集打乱切分 55000/5000，标准测试集 10000 只作末次评估。像素除 255，Adam 批量 128，交叉熵选最低验证损失。MLP 784→64→10 与两层步长 2 的 CNN 测试正确率 97.43%、98.77%。浏览器与 Python 概率及激活差均小于 4×10⁻⁷。手写自绘分布不同。
 
数据来源、署名与 CC BY-SA 3.0 见 [NOTICE](release/NOTICE.txt)，训练生成的 net.js 包括样本、权重与评估矩阵，不在源码内。代码独立实现。Keras、TFJS examples 为 Apache-2.0，PyTorch examples 为 BSD-3-Clause，具体参考网址见 NOTICE。