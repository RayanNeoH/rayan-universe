# 神经园丁 · v2
将 release/index.html.txt 复制为 release/index.html，离线打开即可。运行 node run.js 复算。以本地数学函数生成训练 240 点、测试 120 点，种子 3127、57193，坐标噪声 0.04。网络初始化种子 79，2 层各 8 个 tanh 单元。二元交叉熵，全批 Adam，学习率 0.02，无正则。400 步后圆环、线性、XOR、双螺旋分别正确 120、120、118、120 个。验证脚本改用本目录的 brain.js。
 
[TensorFlow Playground](https://github.com/tensorflow/playground) 为教学灵感，Apache-2.0。程序从头实现，未复制其代码，见 [NOTICE](release/NOTICE.txt)。